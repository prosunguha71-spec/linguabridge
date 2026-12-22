import { supabase } from "./supabase";

export async function fetchMessages(me, other) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`and(sender_id.eq.${me},receiver_id.eq.${other}),and(sender_id.eq.${other},receiver_id.eq.${me})`)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return data;
}

export async function sendMessage(me, other, content) {
  const { data, error } = await supabase
    .from("messages")
    .insert({ sender_id: me, receiver_id: other, content })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Calls onMessage for every new message sent to me
export function subscribeToIncoming(me, onMessage) {
  return supabase
    .channel(`messages:${me}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `receiver_id=eq.${me}` },
      (payload) => onMessage(payload.new)
    )
    .subscribe();
}
