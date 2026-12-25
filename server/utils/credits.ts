import { createAdminSupabaseClient } from "./supabaseAdmin";

async function readCredits(userId: string) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("profiles")
    .select("credits")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not read credits", error.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not update credits",
    });
  }

  return data?.credits ?? 0;
}

export async function deductAccountCredit(userId: string) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin.rpc("deduct_account_credit", {
    p_user_id: userId,
  });

  if (!error && typeof data === "number") {
    if (data < 0) {
      throw createError({
        statusCode: 402,
        statusMessage: "You need 1 credit to generate a preview",
      });
    }
    return data;
  }

  const current = await readCredits(userId);
  if (current < 1) {
    throw createError({
      statusCode: 402,
      statusMessage: "You need 1 credit to generate a preview",
    });
  }

  const { data: updated, error: updateError } = await admin
    .from("profiles")
    .update({ credits: current - 1 })
    .eq("id", userId)
    .eq("credits", current)
    .gte("credits", 1)
    .select("credits")
    .maybeSingle();

  if (updateError) {
    console.error("Could not deduct credit", updateError.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not update credits",
    });
  }

  if (!updated) {
    throw createError({
      statusCode: 402,
      statusMessage: "You need 1 credit to generate a preview",
    });
  }

  return updated.credits ?? 0;
}

export async function refundAccountCredit(userId: string) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin.rpc("refund_account_credit", {
    p_user_id: userId,
  });

  if (!error && typeof data === "number") {
    return data;
  }

  const current = await readCredits(userId);
  const { data: updated, error: updateError } = await admin
    .from("profiles")
    .update({ credits: current + 1 })
    .eq("id", userId)
    .select("credits")
    .maybeSingle();

  if (updateError || !updated) {
    console.error("Could not refund credit", updateError?.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Could not refund credit",
    });
  }

  return updated.credits ?? current + 1;
}
