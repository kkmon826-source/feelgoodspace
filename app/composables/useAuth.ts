export type AuthUser = {
  id: string;
  email: string | null;
};

type AuthMeResponse = {
  user: AuthUser;
  credits: number;
};

export async function useAuth() {
  const user = useState<AuthUser | null>("auth-user", () => null);
  const credits = useAccountCredits();
  const ready = useState("auth-ready", () => false);

  const { data, refresh } = await useAsyncData(
    "auth-me",
    async () => {
      try {
        const session = await useRequestFetch()<AuthMeResponse>("/api/auth/me");
        return session?.user ? session : null;
      } catch {
        return null;
      }
    },
    {
      default: () => null,
    },
  );

  function applySession(session: AuthMeResponse | null) {
    user.value = session?.user ?? null;
    credits.value = session?.credits ?? 0;
    ready.value = true;
  }

  applySession(data.value ?? null);

  async function reload() {
    await refresh();
    applySession(data.value ?? null);
  }

  async function login(email: string, password: string) {
    const session = await $fetch<AuthMeResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });

    data.value = session;
    applySession(session);
    return session;
  }

  async function logout() {
    await $fetch("/api/auth/logout", { method: "POST" });
    data.value = null;
    applySession(null);
  }

  return {
    user,
    credits,
    ready,
    isLoggedIn: computed(() => Boolean(user.value)),
    reload,
    login,
    logout,
  };
}
