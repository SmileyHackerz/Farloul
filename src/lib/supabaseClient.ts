import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://dqzvmigoufjwqdqqyltv.supabase.co"; // ← remplace
const supabaseAnonKey = "sb_publishable_n2NtrOq_fqhudxam0haBBw_hQcQru6B"; // ← remplace

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
