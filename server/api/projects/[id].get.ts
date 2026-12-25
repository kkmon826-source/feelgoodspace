export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const projectId = getRouterParam(event, "id");

  if (!projectId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Project id is required",
    });
  }

  const project = await loadOwnedProject(event, projectId, user.id);
  return { project: await toProjectPayload(project) };
});
