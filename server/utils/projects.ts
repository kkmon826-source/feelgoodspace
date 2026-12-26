import type { H3Event } from "h3";
import { createAdminSupabaseClient } from "./supabaseAdmin";

export const ROOM_IMAGES_BUCKET = "room-images";
export const SIGNED_URL_TTL_SECONDS = 60 * 60;

export type ProjectRecord = {
  id: string;
  user_id: string;
  style: string;
  status: "processing" | "completed" | "failed";
  original_path: string | null;
  result_path: string | null;
  width: number | null;
  height: number | null;
  aspect_ratio: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectPayload = {
  id: string;
  style: string;
  status: ProjectRecord["status"];
  width: number | null;
  height: number | null;
  aspectRatio: string | null;
  createdAt: string;
  updatedAt: string;
  originalUrl: string | null;
  resultUrl: string | null;
};

export function roomImagePath(
  userId: string,
  projectId: string,
  kind: "original" | "result",
  extension: string,
) {
  return `${userId}/${projectId}/${kind}.${extension}`;
}

export async function createSignedImageUrl(path: string | null) {
  if (!path) return null;

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin.storage
    .from(ROOM_IMAGES_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    console.error("Could not sign image URL", error?.message);
    return null;
  }

  return data.signedUrl;
}

export async function toProjectPayload(project: ProjectRecord): Promise<ProjectPayload> {
  const [originalUrl, resultUrl] = await Promise.all([
    createSignedImageUrl(project.original_path),
    createSignedImageUrl(project.result_path),
  ]);

  return {
    id: project.id,
    style: project.style,
    status: project.status,
    width: project.width,
    height: project.height,
    aspectRatio: project.aspect_ratio,
    createdAt: project.created_at,
    updatedAt: project.updated_at,
    originalUrl,
    resultUrl,
  };
}

export async function downloadRoomImage(path: string) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin.storage.from(ROOM_IMAGES_BUCKET).download(path);

  if (error || !data) {
    console.error("Could not download room image", error?.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not load the current room image",
    });
  }

  return {
    buffer: Buffer.from(await data.arrayBuffer()),
    mime: data.type || "image/jpeg",
  };
}

export async function uploadRoomImage(
  path: string,
  buffer: Buffer,
  mime: string,
) {
  const admin = createAdminSupabaseClient();
  const { error } = await admin.storage.from(ROOM_IMAGES_BUCKET).upload(path, buffer, {
    contentType: mime,
    upsert: true,
  });

  if (error) {
    console.error("Could not upload room image", error.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not save the room image",
    });
  }
}

export async function loadOwnedProject(event: H3Event, projectId: string, userId: string) {
  const supabase = createServerSupabaseClient(event);
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, user_id, style, status, original_path, result_path, width, height, aspect_ratio, created_at, updated_at",
    )
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not load project", error.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not load project",
    });
  }

  if (!data) {
    throw createError({
      statusCode: 404,
      statusMessage: "Project not found",
    });
  }

  return data as ProjectRecord;
}
