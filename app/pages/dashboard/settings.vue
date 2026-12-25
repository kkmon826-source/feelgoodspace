<script setup>
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});

useHead({
  title: "Payments & Settings — FeelGoodSpace",
});

const credits = useAccountCredits();
const { user } = await useAuth();
const email = ref(user.value?.email ?? "");
const notice = ref("");

watch(
  () => user.value?.email,
  (value) => {
    if (value) email.value = value;
  },
);

function saveSettings() {
  notice.value = "This settings page is a layout preview. Changes are not saved yet.";
}
</script>

<template>
  <main class="px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
    <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Dashboard</p>
    <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Payments & Settings</h1>
    <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
      Review credits, payment methods, and account details.
    </p>

    <div class="mt-8 grid gap-4 lg:grid-cols-2">
      <section class="rounded-[1.4rem] border border-border bg-card p-6 shadow-soft">
        <p class="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">Credits</p>
        <p class="mt-2 font-serif text-4xl tracking-tight">{{ credits }} left</p>
        <p class="mt-2 text-lg leading-8 text-muted-foreground">Each room preview uses 1 credit.</p>
        <NuxtLink
          to="/pricing"
          class="mt-5 inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-base font-medium text-primary-foreground transition hover:opacity-90"
        >
          Buy credits
        </NuxtLink>
      </section>

      <section class="rounded-[1.4rem] border border-border bg-card p-6 shadow-soft">
        <p class="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">Payment methods</p>
        <img
          src="/image/credit-cards-stripe.png"
          alt="Pay with Stripe using Visa, Mastercard, American Express, or UnionPay"
          class="mt-4 h-auto w-full max-w-sm"
        />
        <p class="mt-3 text-base leading-7 text-muted-foreground">
          Card checkout is a layout preview.
        </p>
      </section>
    </div>

    <form
      class="mt-4 max-w-xl rounded-[1.4rem] border border-border bg-card p-6 shadow-soft"
      @submit.prevent="saveSettings"
    >
      <label class="block">
        <span class="text-base font-medium">Email</span>
        <input
          v-model="email"
          type="email"
          name="email"
          class="mt-2 h-12 w-full rounded-md border border-input bg-background px-4 text-base outline-none transition focus:border-ring"
        />
      </label>
      <button
        type="submit"
        class="mt-5 inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-base font-medium text-primary-foreground transition hover:opacity-90"
      >
        Save settings
      </button>
      <p v-if="notice" class="mt-3 text-base text-muted-foreground">{{ notice }}</p>
    </form>
  </main>
</template>
