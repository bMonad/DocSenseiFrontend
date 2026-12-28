export const MAX_UPLOAD_MB = 25;

export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const LAST_ID_KEY = "docsensei:lastDocId";

export const LINKS = [
  { id: "features", label: "Features" },
  { id: "how", label: "How it works" },
  { id: "why", label: "Why DocSensei" },
];

export const OUTLINE = [
  { title: "Cell structure", page: 4, depth: 0 },
  { title: "Membranes", page: 6, depth: 1, active: true },
  { title: "Organelles", page: 9, depth: 1 },
  { title: "Energy & metabolism", page: 14, depth: 0 },
  { title: "Genetics", page: 27, depth: 0 },
];

export const KEY_POINTS = [
  "A phospholipid bilayer forms the barrier",
  "Proteins carry larger molecules across",
  "Selective permeability keeps the cell stable",
];

export const FEATURES = [
  {
    icon: "layers",
    title: "A map through the material",
    text: "See your PDF organized into a clear, navigable outline. Jump straight to the topic you need.",
  },
  {
    icon: "image",
    title: "Original pages, always beside",
    text: "Pick a topic and the exact PDF pages it covers open next to the summary, so you can check any claim at the source.",
  },
  {
    icon: "sparkles",
    title: "Clarity, without the reread",
    text: "Get a focused summary for each section, right alongside the original pages for context.",
  },
  {
    icon: "message",
    title: "Ask the document",
    text: "Ask follow-up questions and get answers drawn only from that section. Explore each topic at your own pace.",
  },
  {
    icon: "search",
    title: "Made for long chapters",
    text: "Short sections are read in full. Long ones are searched by meaning, so even big chapters stay accurate and quick.",
  },
  {
    icon: "file",
    title: "Pick up where you left off",
    text: "Refresh the page and your last document is right there. Uploading the same PDF again is instant.",
  },
];

export const ACCEPTED_FILES = ".pdf,.txt,.md,.markdown,.html,.htm,.docx,.pptx";

export const NOTICE_ACCEPTED_KEY = "docsensei:upload-notice-accepted";

export const PROCESSING_MESSAGES = [
  "Your study space is taking shape",
  "We’re finding the structure and key ideas",
  "Gathering the details that matter most",
  "Almost ready to explore your document",
];

export const STARTERS = [
  "Explain this in simpler terms",
  "What are the key terms here?",
  "Quiz me with 3 questions"
];