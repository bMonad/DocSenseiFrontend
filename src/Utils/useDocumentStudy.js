import { useCallback, useEffect, useRef, useState } from "react";
import { getSummary, streamChat } from "../api.js";
import { useToast } from "../Components/ui/ToastProvider.jsx"

const SUMMARY_DEBOUNCE_MS = 350; // skim through the sidebar without spending free-tier requests
const CHAT_STORAGE_KEY = "docsensei:chats";


function restoreChats(docId) {
  try {
    const saved = sessionStorage.getItem(`${CHAT_STORAGE_KEY}:${docId}`);
    if (!saved) return { chats: {}, error: null };

    const parsed = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new Error("Saved chats have an invalid format.");
    }

    const chats = {};
    for (const [sectionId, messages] of Object.entries(parsed)) {
      if (!Array.isArray(messages)) throw new Error("Saved chats have an invalid format.");
      chats[sectionId] = messages.filter(
        (message) =>
          message
          && (message.role === "user" || message.role === "assistant")
          && typeof message.content === "string"
          && message.content
          && !message.error,
      );
    }
    return { chats, error: null };
  } catch (error) {
    return { chats: {}, error };
  }
}


/** Loads the summary of the active section (client cache + debounce + abort on switch). */
export function useSummary(docId, sectionId) {
  const cache = useRef(new Map());
  const [state, setState] = useState({ status: "idle", text: "", error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!docId || !sectionId) return undefined;
    const key = `${docId}:${sectionId}`;

    if (cache.current.has(key)) {
      setState({ status: "ready", text: cache.current.get(key), error: "" });
      return undefined;
    }

    const controller = new AbortController();
    setState({ status: "loading", text: "", error: "" });

    const timer = setTimeout(() => {
      getSummary(docId, sectionId, controller.signal)
        .then(({ summary }) => {
          cache.current.set(key, summary);
          setState({ status: "ready", text: summary, error: "" });
        })
        .catch((err) => {
          if (err.name !== "AbortError") setState({ status: "error", text: "", error: err.message });
        });
    }, SUMMARY_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [docId, sectionId, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}


/** One independent conversation per section, streamed token by token. */
export function useSectionChats(docId) {
  const notify = useToast();
  const [restored] = useState(() => restoreChats(docId));
  const [chats, setChats] = useState(restored.chats); // sectionId -> [{ role, content, error? }]
  const [busyId, setBusyId] = useState(null);
  const chatsRef = useRef(chats);
  const controllerRef = useRef(null);
  const storageWriteFailed = useRef(false);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  useEffect(() => {
    if (restored.error) {
      notify("We couldn’t restore this tab’s saved chat. Start a new conversation for this document.");
    }
  }, [notify, restored.error]);

  useEffect(() => {
    const savedChats = Object.fromEntries(
      Object.entries(chats).map(([sectionId, messages]) => [
        sectionId,
        messages.filter((message) => message.content && !message.error),
      ]),
    );

    try {
      sessionStorage.setItem(`${CHAT_STORAGE_KEY}:${docId}`, JSON.stringify(savedChats));
      storageWriteFailed.current = false;
    } catch (error) {
      if (!storageWriteFailed.current) {
        notify("We couldn’t save this tab’s chat history.");
        storageWriteFailed.current = true;
      }
      else {
        console.error("Failed to save chat history:", error);
      }
    }
  }, [chats, docId, notify]);

  const patchLast = useCallback((sectionId, patch) => {
    setChats((all) => {
      const list = (all[sectionId] ?? []).slice();
      list[list.length - 1] = { ...list[list.length - 1], ...patch(list[list.length - 1]) };
      return { ...all, [sectionId]: list };
    });
  }, []);

  const send = useCallback(
    async (sectionId, question) => {
      const history = (chatsRef.current[sectionId] ?? [])
        .filter((m) => !m.error && m.content)
        .map(({ role, content }) => ({ role, content }));

      setChats((all) => ({
        ...all,
        [sectionId]: [
          ...(all[sectionId] ?? []),
          { role: "user", content: question },
          { role: "assistant", content: "" },
        ],
      }));
      setBusyId(sectionId);

      const controller = new AbortController();
      controllerRef.current = controller;
      try {
        for await (const token of streamChat(docId, sectionId, question, history, controller.signal)) {
          patchLast(sectionId, (last) => ({ content: last.content + token }));
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          patchLast(sectionId, () => ({ error: err.message }));
          notify(err.message || "We couldn’t finish that answer. Please try again.");
        }
      } finally {
        setBusyId(null);
        controllerRef.current = null;
      }
    },
    [docId, notify, patchLast],
  );

  const stop = useCallback(() => controllerRef.current?.abort(), []);

  return { chats, busyId, send, stop };
}