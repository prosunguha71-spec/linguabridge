import { apiFetch } from "./api";

export const REPORT_REASONS = [
  ["spam", "Spam"],
  ["abuse", "Abuse or harassment"],
  ["fake_teacher", "Not really a teacher of this language"],
  ["other", "Something else"],
];

export const getRating = (userId) => apiFetch(`/ratings/${userId}`);
export const rateUser = (ratedId, stars) =>
  apiFetch("/ratings", { method: "POST", body: { ratedId, stars } });
export const reportUser = (reportedId, reason) =>
  apiFetch("/ratings/report", { method: "POST", body: { reportedId, reason } });
