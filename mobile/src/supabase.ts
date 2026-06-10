import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Direct settings corresponding to the project spec
const supabaseUrl = 'https://imjdtnehocuhdvddowpa.supabase.co';
const supabaseAnonKey = 'sb_publishable_YTvhpcYWqxlAlxL-OsVk_w_MdJ89vCF';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
