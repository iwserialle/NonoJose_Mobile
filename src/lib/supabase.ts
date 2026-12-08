import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// The connection to the Nono José database (Supabase). The address and the
// publishable key come from the build's environment (Expo "test" or
// "production" environment variables), never from a file in the repo. Without
// them the app runs on sample data only, as it did before the server existed.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: {
          // Web keeps the session in the browser; phones keep it on the device.
          storage: Platform.OS === 'web' ? undefined : AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: Platform.OS === 'web',
        },
      })
    : null;

/** True when this build is connected to a database. */
export const BACKEND_ON = supabase !== null;
