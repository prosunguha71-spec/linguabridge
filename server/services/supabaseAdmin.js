import { createClient } from "@supabase/supabase-js";

// Uses the secret service_role key: full database access. Server only.
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);
