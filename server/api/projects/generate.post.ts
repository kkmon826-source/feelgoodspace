const MAX_FILE_BYTES = 12 * 1024 * 1024;

function readFormValue(
  parts: Array<{ name?: string; data: Buffer; filename?: string; type?: string }> | undefined,
  name: string,
) {
  return parts?.find((part) => part.name === name);
}

async function completeProjectGeneration(options: {
  userId: string;
  projectId: string;
  style: DesignStyle;
  aspectRatio: string;
  imageBuffer: Buffer;
  mime: string;
  originalPath: string;
}) {
  const admin = createAdminSupabaseClient();

  try {
    const generated = await generateStyledRoomImage({
      prompt: stylePrompt(options.style),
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
        original_path: options.originalPath,
        result_path: resultPath,
      })
      .eq("id", options.projectId);

    if (updateError) {
      throw createError({
        statusCode: 500,
        statusMessage: "Could not save the preview",
      });
    }
  } catch (error) {
    try {
      await refundAccountCredit(options.userId);
    } catch (refundError) {
      console.error("Could not refund credit after failed generate", refundError);
    }

    await admin.from("projects").update({ status: "failed" }).eq("id", options.projectId);
    console.error("Project generation failed", error);
  }
}

export default defineEventHandler(async (event) => {
  event.node.req.setTimeout(180_000);
  event.node.res.setTimeout(180_000);

  const user = await requireUser(event);
  const form = await readMultipartFormData(event);
  const filePart = readFormValue(form, "file");
  const stylePart = readFormValue(form, "style");
  const style = stylePart?.data?.toString("utf8").trim() ?? "";

  if (!isDesignStyle(style)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Choose a valid design style",
    });
  }

  if (!filePart?.data?.length) {
    throw createError({
      statusCode: 400,
      statusMessage: "Upload a room photo before choosing a style",
    });
  }

  if (filePart.data.length > MAX_FILE_BYTES) {
    throw createError({
      statusCode: 400,
      statusMessage: "Please choose a photo smaller than 12 MB",
    });
  }

  const mimeHint = filePart.type || "";
  if (mimeHint && !["image/jpeg", "image/png", "image/webp"].includes(mimeHint)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Please choose a JPG, PNG, or WEBP photo.",
    });
  }

  const image = readImageMeta(filePart.data, mimeHint);
  const aspectRatio = closestAspectRatio(image.width, image.height);
  const imageBuffer = Buffer.from(filePart.data);

  const account = await loadAccount(event, user);
  if (account.credits < 1) {
    throw createError({
      statusCode: 402,
      statusMessage: "You need 1 credit to generate a preview",
    });
  }

  const config = useRuntimeConfig();
  if (!config.openrouterApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: "OpenRouter is not configured",
    });
  }

  const admin = createAdminSupabaseClient();
  const { data: created, error: insertError } = await admin
    .from("projects")
    .insert({
      user_id: user.id,
      style,
      status: "processing",
      width: image.width,
      height: image.height,
      aspect_ratio: aspectRatio,
    })
    .select(
      "id, user_id, style, status, original_path, result_path, width, height, aspect_ratio, created_at, updated_at",
    )
    .single();

  if (insertError || !created) {
    console.error("Could not create project", insertError?.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not start the preview",
    });
  }

  let deducted = false;

  try {
    const credits = await deductAccountCredit(user.id);
    deducted = true;

    const originalPath = roomImagePath(user.id, created.id, "original", image.extension);
    await uploadRoomImage(originalPath, imageBuffer, image.mime);

    const { data: started, error: updateError } = await admin
      .from("projects")
      .update({ original_path: originalPath })
      .eq("id", created.id)
      .select(
        "id, user_id, style, status, original_path, result_path, width, height, aspect_ratio, created_at, updated_at",
      )
      .single();

    if (updateError || !started) {
      throw createError({
        statusCode: 500,
        statusMessage: "Could not save the original photo",
      });
    }

    const work = completeProjectGeneration({
      userId: user.id,
      projectId: created.id,
      style,
      aspectRatio,
      imageBuffer,
      mime: image.mime,
      originalPath,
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
  } catch (error) {
    if (deducted) {
      try {
        await refundAccountCredit(user.id);
      } catch (refundError) {
        console.error("Could not refund credit after failed generate", refundError);
      }
    }

    await admin.from("projects").update({ status: "failed" }).eq("id", created.id);
    throw error;
  }
});
