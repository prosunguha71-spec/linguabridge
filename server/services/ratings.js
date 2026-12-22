import { supabaseAdmin } from "./supabaseAdmin.js";

// Returns Map(userId -> { average, count })
export async function ratingStats(userIds) {
  const result = new Map();
  if (!userIds.length) return result;
  const { data, error } = await supabaseAdmin
    .from("ratings").select("rated_id, stars").in("rated_id", userIds);
  if (error) throw error;

  const totals = new Map();
  for (const r of data) {
    const t = totals.get(r.rated_id) ?? { sum: 0, count: 0 };
    t.sum += r.stars;
    t.count += 1;
    totals.set(r.rated_id, t);
  }
  for (const [id, t] of totals) {
    result.set(id, { average: Math.round((t.sum / t.count) * 10) / 10, count: t.count });
  }
  return result;
}

// True only if both people have sent each other at least one message
export async function hasConversation(a, b) {
  const countFrom = async (from, to) => {
    const { count, error } = await supabaseAdmin
      .from("messages").select("id", { count: "exact", head: true })
      .eq("sender_id", from).eq("receiver_id", to);
    if (error) throw error;
    return count;
  };
  const [ab, ba] = await Promise.all([countFrom(a, b), countFrom(b, a)]);
  return ab > 0 && ba > 0;
}
