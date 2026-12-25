import type { H3Event } from "h3";

export type AccountPayload = {
  user: {
    id: string;
    email: string | null;
  };
  credits: number;
};

export async function requireUser(event: H3Event) {
  const supabase = createServerSupabaseClient(event);
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || !userId) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }

  return {
    id: userId,
    email: typeof data.claims.email === "string" ? data.claims.email : null,
  };
}

export async function loadAccount(
  event: H3Event,
  user: { id: string; email: string | null },
  supabase = createServerSupabaseClient(event),
): Promise<AccountPayload> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("credits, email")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Could not load account", error.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not load account",
    });
  }

  if (profile) {
    return {
      user: {
        id: user.id,
        email: profile.email ?? user.email,
      },
      credits: profile.credits ?? 0,
    };
  }

  const admin = createAdminSupabaseClient();
  const { data: created, error: upsertError } = await admin
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email,
        credits: 0,
      },
      { onConflict: "id" },
    )
    .select("credits, email")
    .single();

  if (upsertError || !created) {
    throw createError({
      statusCode: 500,
      statusMessage: "Could not load account",
    });
  }

  return {
    user: {
      id: user.id,
      email: created.email ?? user.email,
    },
    credits: created.credits ?? 0,
  };
}
