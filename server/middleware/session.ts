export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname;
  if (!path.startsWith("/api/") && !path.startsWith("/dashboard") && path !== "/login") {
    return;
  }

  const config = useRuntimeConfig();
  if (!config.public.supabaseUrl || !config.public.supabasePublishableKey) {
    return;
  }

  try {
    const supabase = createServerSupabaseClient(event);
    await supabase.auth.getClaims();
  } catch {
    // Session refresh should not block public pages.
  }
});
