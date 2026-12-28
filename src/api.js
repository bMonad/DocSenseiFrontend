const API = import.meta.env.VITE_API_URL ?? "";

async function readError(res) {
  try {
    const body = await res.json();
    if (typeof body.detail === "string") return body.detail;
  } catch {
    /* not JSON */
  }
  return `Request failed (${res.status})`
}

async function json(res) {
  if (!res.ok) throw new Error(await readError(res));
  return res.json()
}


export async function getHealthStatus(signal) {
  const response = await fetch(`${API}/api/health`, { signal });
  if (!response.ok) throw new Error(`Health check failed (${response.status})`);
}


export async function uploadDocument(file, signal) {
  const form = new FormData();
  form.append("file", file);
  return json(
    await fetch(`${API}/api/documents`,
      { method: "POST", body: form, signal })
  );
}


export async function getDocument(docId, signal) {
  return json(
    await fetch(`${API}/api/documents/${docId}`, { signal })
  );
}


export async function getSummary(docId, sectionId, signal) {
  return json(await fetch(`${API}/api/documents/${docId}/sections/${sectionId}/summary`, { signal }));
}


export async function getSectionContent(docId, sectionId, signal) {
  return json(await fetch(`${API}/api/documents/${docId}/sections/${sectionId}/content`, { signal }));
}


export const pdfFileUrl = (docId) => `${API}/api/document/${docId}/file`;


/** Streams answer tokens from the server-sent-events endpoint. */
export async function* streamChat(docId, sectionId, question, history, signal) {
  const res = await fetch(`${API}/api/documents/${docId}/sections/${sectionId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
    signal,
  });
  if (!res.ok) throw new Error(await readError(res));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });

    let boundary;
    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
      const frame = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      const data = frame
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart())
        .join("\n");
      if (!data) continue;
      if (data === "[DONE]") return;
      const event = JSON.parse(data);
      if (event.error) throw new Error(event.error);
      if (event.token) yield event.token;
    }
  }
}