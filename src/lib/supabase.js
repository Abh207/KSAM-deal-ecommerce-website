import { createClient } from "@supabase/supabase-js";

function cleanEnvVal(val) {
  if (!val) return "";
  let s = String(val).trim();
  // Strip surrounding quotes if present
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

const rawUrl = cleanEnvVal(import.meta.env?.VITE_SUPABASE_URL);
const rawKey = cleanEnvVal(import.meta.env?.VITE_SUPABASE_ANON_KEY);

// Remove trailing slash if present
export const SUPABASE_URL = rawUrl.replace(/\/+$/, "");
export const SUPABASE_ANON_KEY = rawKey;

// Validation helper
const isPlaceholder = (val) => {
  if (!val || typeof val !== "string") return true;
  const lower = val.toLowerCase().trim();
  return (
    lower.length < 10 ||
    lower.includes("your-project") ||
    lower.includes("your_supabase") ||
    lower.includes("placeholder") ||
    lower.includes("your-anon-key") ||
    lower.includes("your-anon-public-key-here") ||
    lower === "..."
  );
};

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !isPlaceholder(SUPABASE_URL) &&
  !isPlaceholder(SUPABASE_ANON_KEY) &&
  (SUPABASE_URL.startsWith("https://") || SUPABASE_URL.startsWith("http://"));

if (!isSupabaseConfigured) {
  const missingMsg =
    "[Supabase] Supabase URL or anon key is missing or still contains placeholder values in .env.";
  console.warn(missingMsg);
}

// Single, shared Supabase client instance with safe fallbacks
const safeUrl = SUPABASE_URL || "https://kavvzolevucqleoewlnf.supabase.co";
const safeKey =
  SUPABASE_ANON_KEY && !isPlaceholder(SUPABASE_ANON_KEY)
    ? SUPABASE_ANON_KEY
    : "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder";

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

/**
 * Dev-only connection diagnostic test.
 * Pings /auth/v1/health using the configured anon key.
 */
export async function testSupabaseConnection() {
  if (!isSupabaseConfigured) {
    console.warn(
      "[Supabase Connection Test] Skipped: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing or invalid in .env."
    );
    return false;
  }

  try {
    const healthUrl = `${SUPABASE_URL}/auth/v1/health`;
    const response = await fetch(healthUrl, {
      method: "GET",
      headers: {
        apikey: SUPABASE_ANON_KEY
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log(
        "%c[Supabase Connection Test] Connected successfully to auth server!",
        "color: #8cff00; font-weight: bold;",
        {
          projectUrl: SUPABASE_URL,
          version: data.version,
          name: data.name
        }
      );
      return true;
    } else {
      const errText = await response.text();
      console.error(
        "%c[Supabase Connection Test] Server responded with error status:",
        "color: #ef4444; font-weight: bold;",
        response.status,
        errText
      );
      return false;
    }
  } catch (netErr) {
    console.error(
      "%c[Supabase Connection Test] Network unreachable:",
      "color: #ef4444; font-weight: bold;",
      netErr
    );
    return false;
  }
}

// Auto-run connection test once strictly in Vite dev mode
if (typeof window !== "undefined" && Boolean(import.meta.env?.DEV)) {
  testSupabaseConnection();
}