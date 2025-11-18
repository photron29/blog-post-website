import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from the project root (two levels up from config directory)
dotenv.config({ path: join(__dirname, '..', '..', '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables');
}

// Regular client for database operations
export const supabase = createClient(supabaseUrl, supabaseKey);

// Service role client for storage operations (bypasses RLS)
// Use this for server-side operations that need elevated permissions
export const supabaseStorage = supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    })
    : supabase; // Fallback to anon key if service key not set

// Log which client is being used (for debugging)
if (supabaseServiceKey) {
    console.log('Using service role key for storage operations');
} else {
    console.warn('⚠️  Service role key not set - storage operations may fail with RLS');
    console.warn('   Add SUPABASE_SERVICE_ROLE_KEY to .env or make bucket public');
}

