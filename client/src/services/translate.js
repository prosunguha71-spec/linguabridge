import { apiFetch } from "./api";

export const translateMessage = (text, to) =>
  apiFetch("/translate", { method: "POST", body: { text, to } }).then((d) => d.translation);
