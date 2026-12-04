import { createClient } from '@supabase/supabase-js';

const envUrl: unknown = import.meta.env.VITE_SUPABASE_URL;
const envKey: unknown = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const url = typeof envUrl === 'string' ? URL.parse(envUrl) : null;
const key = typeof envKey === 'string' ? envKey.trim() : '';

// This client runs in both the browser and the Tauri WebView. Access is enforced by Supabase RLS.
export const supabase =
	url &&
	(url.protocol === 'https:' || url.protocol === 'http:') &&
	key.startsWith('sb_publishable_')
		? createClient(url.href, key)
		: null;
