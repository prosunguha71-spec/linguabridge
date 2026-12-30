import { supabaseAdmin } from "./supabaseAdmin.js";
import { ratingStats } from "./ratings.js";

// A match = a verified teacher of the language I want, who wants the language I teach.
// Same city first, then higher rating.
export async function findMatches(userId) {
  const { data: me, error } = await supabaseAdmin
    .from("profiles").select("teach_language, learn_language, city, is_adult, common_languages").eq("id", userId).single();
  if (error) throw error;
  if (!me.is_adult || !me.teach_language || !me.learn_language || !me.common_languages?.length) return [];

  const { data, error: listError } = await supabaseAdmin
    .from("profiles")
    .select("id, full_name, city, teach_language, learn_language, common_languages")
    .eq("teach_language", me.learn_language)
    .eq("learn_language", me.teach_language)
    .eq("teach_verified", true).eq("is_adult", true)
    .overlaps("common_languages", me.common_languages)
    .neq("id", userId)
    .limit(50);
  if (listError) throw listError;

  const stats = await ratingStats(data.map((p) => p.id));
  const myCity = me.city?.trim().toLowerCase();
  return data
    .map((p) => ({
      ...p,
      sameCity: !!myCity && p.city?.trim().toLowerCase() === myCity,
      ratingAvg: stats.get(p.id)?.average ?? null,
      ratingCount: stats.get(p.id)?.count ?? 0,
    }))
    .sort((a, b) => Number(b.sameCity) - Number(a.sameCity) || (b.ratingAvg ?? 0) - (a.ratingAvg ?? 0));
}

