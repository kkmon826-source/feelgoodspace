import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const TEST_EMAIL = "test@feelgoodspace.com";
const TEST_PASSWORD = "karen123";
const TEST_CREDITS = 100;

function loadEnvFile() {
  const envPath = resolve(process.cwd(), ".env");

  try {
    const contents = readFileSync(envPath, "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const separator = trimmed.indexOf("=");
      if (separator === -1) continue;

      const key = trimmed.slice(0, separator).trim();
      let value = trimmed.slice(separator + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env is optional if the variables are already in the process environment.
  }
}

function requiredEnv(names) {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }

  throw new Error(`Missing ${names.join(" or ")} in .env`);
}

async function findUserByEmail(admin, email) {
  let page = 1;

  while (page <= 20) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 200,
    });

    if (error) throw error;

    const match = data.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (match) return match;
    if (data.users.length < 200) return null;
    page += 1;
  }

  return null;
}

async function main() {
  loadEnvFile();

  const url = requiredEnv([
    "NUXT_PUBLIC_SUPABASE_URL",
    "SUPABASE_URL",
  ]);
  const secretKey = requiredEnv([
    "NUXT_SUPABASE_SECRET_KEY",
    "SUPABASE_SECRET_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  ]);

  const admin = createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { error: profilesError } = await admin
    .from("profiles")
    .select("id")
    .limit(1);

  if (profilesError) {
    throw new Error(
      `profiles table is not ready (${profilesError.message}). Run supabase/migrations/20261225_create_profiles.sql in the SQL Editor first.`,
    );
  }

  let user = await findUserByEmail(admin, TEST_EMAIL);

  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      email_confirm: true,
    });

    if (error) throw error;
    user = data.user;
    console.log(`Created ${TEST_EMAIL}`);
  } else {
    const { data, error } = await admin.auth.admin.updateUserById(user.id, {
      password: TEST_PASSWORD,
      email_confirm: true,
    });

    if (error) throw error;
    user = data.user;
    console.log(`Updated existing ${TEST_EMAIL}`);
  }

  const { error: upsertError } = await admin.from("profiles").upsert(
    {
      id: user.id,
      email: TEST_EMAIL,
      credits: TEST_CREDITS,
    },
    { onConflict: "id" },
  );

  if (upsertError) throw upsertError;

  console.log(`Set credits to ${TEST_CREDITS} for ${TEST_EMAIL}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
