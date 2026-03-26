// Supabase client setup
import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://your-supabase-url';
const supabaseAnonKey = 'your-anon-key';
const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;