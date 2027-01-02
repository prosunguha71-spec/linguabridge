import { apiFetch } from "./api";

export const translateMessage = (text, to, from) =>
  apiFetch("/translate", { method: "POST", body: { text, to, from } }).then((d) => d.translation);
