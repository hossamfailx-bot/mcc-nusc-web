import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Null until the environment variables are set, so the site still renders (empty) without a backend. */
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
