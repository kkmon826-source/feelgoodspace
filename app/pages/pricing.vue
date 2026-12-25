<script setup>
useHead({
  title: "Choose a plan — FeelGoodSpace",
});

const selectedStyle = useSelectedStyle();
const selectedPlan = ref("");
const notice = ref("");

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "$6",
    coins: "5 coins",
    copy: "A few room previews for one space.",
    features: ["5 design previews", "Keep the same room photo", "Download the result"],
  },
  {
    id: "room",
    name: "Room pack",
    price: "$12",
    coins: "12 coins",
    copy: "Compare several styles on the same room.",
    features: ["12 design previews", "All 8 design styles", "Before and after comparison"],
    featured: true,
  },
  {
    id: "studio",
    name: "Studio",
    price: "$24",
    coins: "30 coins",
    copy: "More rooms, more looks, and room to revise.",
    features: ["30 design previews", "Multiple rooms", "Priority layout preview"],
  },
];

const styleName = computed(() => selectedStyle.value || "Minimalist");

onMounted(() => {
  if (!selectedStyle.value) {
    selectedStyle.value = "Minimalist";
  }
});

function choosePlan(plan) {
  selectedPlan.value = plan.id;
  notice.value = plan.name + " is a layout preview. Payment is not connected yet.";
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
    <div class="mx-auto max-w-2xl text-center">
      <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Plans</p>
      <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Choose a price</h1>
      <p class="mt-3 text-lg leading-8 text-muted-foreground">
        Unlock the {{ styleName }} preview with one of these three plans.
      </p>
    </div>

    <div class="mt-10 grid gap-4 lg:grid-cols-3">
      <article
        v-for="plan in plans"
        :key="plan.id"
        class="flex flex-col rounded-[1.6rem] border bg-card p-6 shadow-soft"
        :class="plan.featured ? 'border-primary ring-2 ring-primary/20' : 'border-border'"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-base font-medium uppercase tracking-[0.16em] text-muted-foreground">{{ plan.name }}</p>
            <p class="mt-3 font-serif text-4xl tracking-tight">{{ plan.price }}</p>
            <p class="mt-1 text-base text-muted-foreground">{{ plan.coins }}</p>
          </div>
          <span
            v-if="plan.featured"
            class="rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground"
          >
            Most chosen
          </span>
        </div>
        <p class="mt-4 text-lg leading-8 text-muted-foreground">{{ plan.copy }}</p>
        <ul class="mt-5 space-y-2 text-base leading-7">
          <li v-for="feature in plan.features" :key="feature" class="flex gap-2">
            <span class="text-primary" aria-hidden="true">✓</span>
            <span>{{ feature }}</span>
          </li>
        </ul>
        <button
          type="button"
          class="mt-6 inline-flex h-12 items-center justify-center rounded-full px-5 text-base font-medium transition"
          :class="plan.featured ? 'bg-primary text-primary-foreground hover:opacity-90' : 'border border-border bg-background hover:bg-secondary'"
          @click="choosePlan(plan)"
        >
          Choose {{ plan.name }}
        </button>
      </article>
    </div>

    <p v-if="notice" class="mt-6 text-center text-base text-primary">{{ notice }}</p>

    <section class="mx-auto mt-10 max-w-xl text-center">
      <img
        src="/image/credit-cards-stripe.png"
        alt="Pay with Stripe using Visa, Mastercard, American Express, or UnionPay"
        class="mx-auto h-auto w-full max-w-md"
      />
      <p class="mt-4 text-base leading-7 text-muted-foreground">
        Card checkout is a layout preview. Visa, Mastercard, American Express, and UnionPay are shown for this page only.
      </p>
      <NuxtLink
        to="/preview"
        class="mt-5 inline-flex h-12 items-center justify-center rounded-md border border-border bg-card px-5 text-base font-medium transition hover:bg-secondary"
      >
        Back to preview
      </NuxtLink>
    </section>
  </main>
</template>
