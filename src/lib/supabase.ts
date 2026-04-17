import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Anon Key is missing. Check your .env file.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

// Utility to check if authentication is ready
export const checkAuthStatus = () => {
    const isConfigured = !!supabaseUrl && !!supabaseAnonKey;
    if (!isConfigured) {
        console.warn("WandrAI: Supabase credentials missing. Social logins will run in Mock Mode.");
    }
    return isConfigured;
};
