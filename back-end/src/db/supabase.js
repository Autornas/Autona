import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

// Admin client (for auth operations like createUser)
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Anon client (for regular operations)
export const supabaseAnon = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);
