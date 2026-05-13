import { createClient } from '@supabase/supabase-js';

// read credentials from .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
//                                                             ↑
//                        the ! tells TypeScript "trust me, this exists"
//                        without it TypeScript complains it might be undefined

// create one reusable client — import this wherever you need DB access
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;