export default defineEventHandler(async (event) => {
  const supabase = createServerSupabaseClient(event);
  await supabase.auth.signOut();
  return { ok: true };
});
