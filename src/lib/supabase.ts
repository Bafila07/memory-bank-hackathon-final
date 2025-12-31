import { createClient } from '@supabase/supabase-js';

const supabaseUrl: string = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Test function to verify Supabase connection
export async function testSupabaseConnection() {
  try {
      const { error } = await supabase.from('profiles').select('count').single();
    if (error) {
      console.error('Supabase connection test failed:', error.message);
      return false;
    }
    console.log('Supabase connection successful!');
    return true;
  } catch (error) {
    console.error('Supabase connection test error:', error);
    return false;
  }
}

let supabaseClient: any;

if (supabaseUrl && supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.log('[supabase] creating client with URL', supabaseUrl);
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    },
    db: {
      schema: 'public'
    }
  });
} else {
  // eslint-disable-next-line no-console
  console.warn('VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not set — using stub Supabase client.');
  const stub = {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (_cb: any) => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getUser: async () => ({ data: { user: null } }),
      signInWithPassword: async (creds: any) => {
        // eslint-disable-next-line no-console
        console.log('[supabase stub] signInWithPassword called with', creds);
        return { data: { user: null }, error: null };
      },
      signUp: async (creds: any) => {
        // eslint-disable-next-line no-console
        console.log('[supabase stub] signUp called with', creds);
        return { data: { user: null }, error: null };
      },
      signOut: async () => ({ error: null }),
    },
    from: (_table: string) => ({
      select: function () { return this; },
      eq: function () { return this; },
      order: function () { return this; },
      maybeSingle: async () => ({ data: null, error: null }),
      single: async () => ({ data: null, error: null }),
      insert: async () => ({ data: null, error: null }),
      update: async () => ({ data: null, error: null }),
      delete: async () => ({ data: null, error: null }),
    }),
  };
  supabaseClient = stub;
}

export const supabase = supabaseClient;
