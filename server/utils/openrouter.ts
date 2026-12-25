type OpenRouterImage = {
  url?: string;
  b64_json?: string;
  media_type?: string;
};

type OpenRouterResponse = {
  data?: OpenRouterImage[];
  error?: { message?: string };
};

function requireOpenRouterKey() {
  const config = useRuntimeConfig();
  const key = config.openrouterApiKey;

  if (!key) {
    throw createError({
      statusCode: 500,
      statusMessage: "OpenRouter is not configured",
    });
  }

  return key;
}

function decodeBase64Image(value: string) {
  const cleaned = value.includes(",") ? value.slice(value.indexOf(",") + 1) : value;
  return Buffer.from(cleaned, "base64");
}

export async function generateStyledRoomImage(options: {
  prompt: string;
  aspectRatio: string;
  imageBuffer: Buffer;
  mime: string;
}) {
  const apiKey = requireOpenRouterKey();
  const dataUrl = `data:${options.mime};base64,${options.imageBuffer.toString("base64")}`;

  const response = await fetch("https://openrouter.ai/api/v1/images", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "x-ai/grok-imagine-image-2.0",
      prompt: options.prompt,
      aspect_ratio: options.aspectRatio,
      resolution: "1K",
      n: 1,
      input_references: [
        {
          type: "image_url",
          image_url: { url: dataUrl },
        },
      ],
    }),
  });

  const payload = (await response.json().catch(() => null)) as OpenRouterResponse | null;

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      (response.status === 413
        ? "The photo is too large for the image model"
        : "Could not generate the styled room");
    console.error("OpenRouter image error", response.status, message);
    throw createError({
      statusCode: response.status === 402 ? 502 : 502,
      statusMessage: message,
    });
  }

  const image = payload?.data?.[0];
  if (!image) {
    throw createError({
      statusCode: 502,
      statusMessage: "The image model did not return a result",
    });
  }

  if (image.b64_json) {
    return {
      buffer: decodeBase64Image(image.b64_json),
      mime: image.media_type || "image/png",
    };
  }

  if (image.url) {
    const download = await fetch(image.url);
    if (!download.ok) {
      throw createError({
        statusCode: 502,
        statusMessage: "Could not download the generated image",
      });
    }

    return {
      buffer: Buffer.from(await download.arrayBuffer()),
      mime: image.media_type || download.headers.get("content-type") || "image/png",
    };
  }

  throw createError({
    statusCode: 502,
    statusMessage: "The image model did not return a result",
  });
}
