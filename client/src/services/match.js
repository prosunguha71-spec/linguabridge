import { apiFetch } from "./api";

export const getMatches = () => apiFetch("/match");
