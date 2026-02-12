
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase credentials. Application will not function correctly.');
}

// Singleton enforcement to prevent multiple GoTrueClient instances
let client;

if (typeof window !== 'undefined') {
    if (window._supabaseInstance) {
        console.warn('[Supabase] Reusing existing client instance');
        client = window._supabaseInstance;
    } else {
        console.log('[Supabase] Initializing new client instance');
        client = createClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: false,
            },
            realtime: {
                params: {
                    eventsPerSecond: 2,
                },
            },
            db: {
                schema: 'public',
            },
        });
        window._supabaseInstance = client;
    }
} else client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
    }
});

export const supabase = client;
