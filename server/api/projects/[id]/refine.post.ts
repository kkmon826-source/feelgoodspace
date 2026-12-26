const MAX_INSTRUCTION_LENGTH = 500;

async function completeProjectRefine(options: {
  userId: string;
  projectId: string;
  style: string;
  aspectRatio: string;
  instruction: string;
  imageBuffer: Buffer;
  mime: string;
  previousResultPath: string;
}) {
  const admin = createAdminSupabaseClient();

  try {
    const generated = await generateStyledRoomImage({
      prompt: refinePrompt(options.style, options.instruction),
      aspectRatio: options.aspectRatio,
      imageBuffer: options.imageBuffer,
      mime: options.mime,
    });

    const resultExtension = extensionForMime(generated.mime);
    const resultPath = roomImagePath(options.userId, options.projectId, "result", resultExtension);
    await uploadRoomImage(resultPath, generated.buffer, generated.mime);

    const { error: updateError } = await admin
      .from("projects")
      .update({
        status: "completed",
        result_path: resultPath,
      })
      .eq("id", options.projectId);

    if (updateError) {
      throw createError({
        statusCode: 500,
        statusMessage: "Could not save the fine-tuned preview",
      });
    }
  } catch (error) {
    try {
      await refundAccountCredit(options.userId);
    } catch (refundError) {
      console.error("Could not refund credit after failed refine", refundError);
    }

    await admin
      .from("projects")
      .update({
        status: "completed",
        result_path: options.previousResultPath,
      })
      .eq("id", options.projectId);

    console.error("Project refine failed", error);
  }
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const projectId = getRouterParam(event, "id");
  const body = await readBody<{ instruction?: string }>(event);
  const instruction = body?.instruction?.trim().replace(/\s+/g, " ") ?? "";

  if (!projectId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Project id is required",
    });
  }

  if (!instruction) {
    throw createError({
      statusCode: 400,
      statusMessage: "Describe how you want to fine-tune this picture",
    });
  }

  if (instruction.length > MAX_INSTRUCTION_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: "Keep the fine-tune instruction under 500 characters",
    });
  }

  const project = await loadOwnedProject(event, projectId, user.id);

  if (project.status === "processing") {
    throw createError({
      statusCode: 409,
      statusMessage: "This preview is already generating",
    });
  }

  if (project.status !== "completed" || !project.result_path) {
    throw createError({
      statusCode: 400,
      statusMessage: "Fine-tune is available after the preview is ready",
    });
  }

  const account = await loadAccount(event, user);
  if (account.credits < 1) {
    throw createError({
      statusCode: 402,
      statusMessage: "You need 1 credit to fine-tune this picture",
    });
  }

  const config = useRuntimeConfig();
  if (!config.openrouterApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: "OpenRouter is not configured",
    });
  }

  const currentImage = await downloadRoomImage(project.result_path);
  const mime = ["image/jpeg", "image/png", "image/webp"].includes(currentImage.mime)
    ? currentImage.mime
    : "image/jpeg";
  const aspectRatio =
    project.aspect_ratio ||
    closestAspectRatio(project.width || 4, project.height || 3);

  const credits = await deductAccountCredit(user.id);
  const admin = createAdminSupabaseClient();
  const { data: started, error: updateError } = await admin
    .from("projects")
    .update({ status: "processing" })
    .eq("id", project.id)
    .eq("user_id", user.id)
    .select(
      "id, user_id, style, status, original_path, result_path, width, height, aspect_ratio, created_at, updated_at",
    )
    .single();

  if (updateError || !started) {
    try {
      await refundAccountCredit(user.id);
    } catch (refundError) {
      console.error("Could not refund credit after failed refine start", refundError);
    }
    throw createError({
      statusCode: 500,
      statusMessage: "Could not start the fine-tune",
    });
  }

  const work = completeProjectRefine({
    userId: user.id,
    projectId: project.id,
    style: project.style,
    aspectRatio,
    instruction,
    imageBuffer: currentImage.buffer,
    mime,
    previousResultPath: project.result_path,
  });

  if (typeof event.waitUntil === "function") {
    event.waitUntil(work);
  } else {
    void work;
  }

  return {
    project: await toProjectPayload(started as ProjectRecord),
    credits,
  };
});
