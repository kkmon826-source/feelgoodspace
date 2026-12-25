<script setup>
useHead({
  title: "Forgot password — FeelGoodSpace",
});

const email = ref("");
const notice = ref("");

function onSubmit() {
  notice.value = "This reset form is a layout preview. Reset emails are not sent yet.";
}
</script>

<template>
  <main class="mx-auto flex max-w-6xl justify-center px-4 py-12 sm:px-6 lg:py-16">
    <section class="w-full max-w-md">
      <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Account</p>
      <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Forgot password</h1>
      <p class="mt-4 text-lg leading-8 text-muted-foreground">
        Enter the email on your account. This page is layout only for now.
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
            placeholder="you@example.com"
            class="mt-2 h-12 w-full rounded-md border border-input bg-background px-4 text-base outline-none transition focus:border-ring"
          />
        </label>

        <button
          type="submit"
          class="mt-6 inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
        >
          Send reset link
        </button>
        <p v-if="notice" class="mt-3 text-base text-muted-foreground">{{ notice }}</p>

        <p class="mt-6 text-center text-base text-muted-foreground">
          Remembered it?
          <NuxtLink to="/login" class="font-medium text-primary hover:underline">Back to log in</NuxtLink>
        </p>
      </form>
    </section>
  </main>
</template>
