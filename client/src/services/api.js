import { supabase } from "./supabase";

export const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Calls your Express server with the logged-in user's token
export async function apiFetch(path, { method = "GET", body } = {}) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${data.session?.access_token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Request failed. Try again.");
  return json;
}

export const checkHealth = () => fetch(`${API}/health`).then((r) => r.json());
