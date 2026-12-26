export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const supabase = createServerSupabaseClient(event);

  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, user_id, style, status, original_path, result_path, width, height, aspect_ratio, created_at, updated_at",
    )
    .eq("user_id", user.id)
    .in("status", ["completed", "processing"])
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not list projects", error.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not load projects",
    });
  }

  const projects = await Promise.all(
    ((data ?? []) as ProjectRecord[]).map((project) => toProjectPayload(project)),
  );

  return { projects };
});
