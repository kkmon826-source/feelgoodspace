<script setup>
definePageMeta({
  middleware: "guest",
});

useHead({
  title: "Log in — FeelGoodSpace",
});

const { login, reload } = await useAuth();

const email = ref("");
const password = ref("");
const remember = ref(false);
const notice = ref("");
const submitting = ref(false);

async function onSubmit() {
  notice.value = "";
  submitting.value = true;

  try {
    await login(email.value, password.value);
    await reload();
    await navigateTo("/dashboard");
  } catch (error) {
    notice.value =
      error?.data?.statusMessage ||
      error?.statusMessage ||
      "Could not log in. Check your email and password.";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <main class="mx-auto flex max-w-6xl justify-center px-4 py-12 sm:px-6 lg:py-16">
    <section class="w-full max-w-md">
      <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Account</p>
      <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Log in</h1>
      <p class="mt-4 text-lg leading-8 text-muted-foreground">
        Sign in to keep your room previews together.
      </p>

      <form
        class="mt-8 rounded-[1.6rem] border border-border bg-card p-6 shadow-soft sm:p-8"
        @submit.prevent="onSubmit"
      >
        <label class="block">
          <span class="text-base font-medium">Email</span>
          <input
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            required
            placeholder="you@example.com"
            class="mt-2 h-12 w-full rounded-md border border-input bg-background px-4 text-base outline-none transition focus:border-ring"
          />
        </label>

        <div class="mt-5">
          <div class="flex items-center justify-between gap-3">
            <label for="login-password" class="text-base font-medium">Password</label>
            <NuxtLink to="/forgot-password" class="text-base text-primary hover:underline">
              Forgot password
            </NuxtLink>
          </div>
          <input
            id="login-password"
            v-model="password"
            type="password"
            name="password"
            autocomplete="current-password"
            required
            placeholder="Your password"
            class="mt-2 h-12 w-full rounded-md border border-input bg-background px-4 text-base outline-none transition focus:border-ring"
          />
        </div>

        <label class="mt-5 flex items-center gap-3 text-base">
          <input
            v-model="remember"
            type="checkbox"
            name="remember"
            class="h-4 w-4 rounded border-input accent-[hsl(var(--primary))]"
          />
          <span>Remember me</span>
        </label>

        <button
          type="submit"
          class="mt-6 inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
          :disabled="submitting"
        >
          {{ submitting ? "Logging in…" : "Log in" }}
        </button>
        <p v-if="notice" class="mt-3 text-base text-muted-foreground">{{ notice }}</p>
      </form>
    </section>
  </main>
</template>
