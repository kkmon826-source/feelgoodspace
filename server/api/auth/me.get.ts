export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  if (!config.public.supabaseUrl || !config.public.supabasePublishableKey) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }

  const user = await requireUser(event);
  return loadAccount(event, user);
});
