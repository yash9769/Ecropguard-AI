import { createClient } from '@supabase/supabase-js'

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Anon Key is missing. Ensure your .env variables are set.')
}

export const supabase = createClient(
  supabaseUrl || 'https://vkfrsdahvlfehflcuihc.supabase.co',
  supabaseAnonKey || 'sb_publishable_xJfnI2C114SXkJ3fkBzHUQ_S0Lp6iRV'
)
