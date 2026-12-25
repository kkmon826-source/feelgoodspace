import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
  type CookieOptions,
} from "@supabase/ssr";
import type { H3Event } from "h3";

function requirePublicSupabaseConfig() {
  const config = useRuntimeConfig();
  const url = config.public.supabaseUrl;
  const key = config.public.supabasePublishableKey;

  if (!url || !key) {
    throw createError({
      statusCode: 500,
      statusMessage: "Supabase is not configured",
    });
  }

  return { url, key };
}

export function createServerSupabaseClient(event: H3Event) {
  const { url, key } = requirePublicSupabaseConfig();

  return createServerClient(url, key, {
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll() {
        return parseCookieHeader(getHeader(event, "Cookie") ?? "").map(
          ({ name, value }) => ({
            name,
            value: value ?? "",
          }),
        );
      },
      setAll(cookiesToSet, cacheHeaders) {
        cookiesToSet.forEach(({ name, value, options }) => {
          const cookieOptions: CookieOptions = {
            ...options,
            path: options.path ?? "/",
            sameSite: options.sameSite ?? "lax",
            httpOnly: true,
            secure: options.secure ?? process.env.NODE_ENV === "production",
          };

          appendHeader(
            event,
            "Set-Cookie",
            serializeCookieHeader(name, value, cookieOptions),
          );
        });

        Object.entries(cacheHeaders).forEach(([header, value]) => {
          setHeader(event, header, value);
        });
      },
    },
  });
}
