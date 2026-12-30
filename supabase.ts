import { createClient } from '@supabase/supabase-js'
// Both values are public by design; database rules protect the data. Never put a secret key here.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://dkxxfxmzsrcibkhejbhn.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_f2E5ETKGm7HKZVB39XKT0A_CS58Jswv',
)
