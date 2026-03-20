import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://sezgzdhatsuuvezknmlq.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_v0YEqVjKvmg4JKce-hcj8g_w1H16rjN'

export const supabase = createClient(supabaseUrl, supabaseKey)
