<script setup>
useHead({
  title: "Contact — FeelGoodSpace",
});

const name = ref("");
const email = ref("");
const topic = ref("general");
const message = ref("");
const notice = ref("");

const topics = [
  { value: "general", label: "General question" },
  { value: "product", label: "Studio or product" },
  { value: "privacy", label: "Privacy or photos" },
  { value: "other", label: "Something else" },
];

function onSubmit() {
  notice.value = "This contact form is a layout preview. Messages are not sent yet.";
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
    <div class="max-w-2xl">
      <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Support</p>
      <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Contact</h1>
      <p class="mt-4 text-lg leading-8 text-muted-foreground">
        Send a note about the studio, a photo, or a redesign preview. This page is layout only for now.
      </p>
    </div>

    <div class="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <aside class="space-y-4">
        <article class="rounded-[1.4rem] border border-border bg-card p-6 shadow-soft">
          <p class="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">Email</p>
          <p class="mt-2 font-serif text-2xl tracking-tight">hello@feelgoodspace.com</p>
          <p class="mt-2 text-lg leading-8 text-muted-foreground">Placeholder address for the finished contact details.</p>
        </article>
        <article class="rounded-[1.4rem] border border-border bg-card p-6 shadow-soft">
          <p class="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">Studio</p>
          <p class="mt-2 font-serif text-2xl tracking-tight">FeelGoodSpace</p>
          <p class="mt-2 text-lg leading-8 text-muted-foreground">AI interior design from a photo of your own space.</p>
        </article>
      </aside>

      <form
        class="rounded-[1.6rem] border border-border bg-card p-6 shadow-soft sm:p-8"
        @submit.prevent="onSubmit"
      >
        <h2 class="font-serif text-3xl tracking-tight">Write a message</h2>
        <p class="mt-2 text-lg leading-8 text-muted-foreground">
          Fields are ready for layout. Sending is not connected yet.
        </p>

        <div class="mt-8 grid gap-5 sm:grid-cols-2">
          <label class="block">
            <span class="text-base font-medium">Name</span>
            <input
              v-model="name"
              type="text"
              name="name"
              autocomplete="name"
              placeholder="Your name"
              class="mt-2 h-12 w-full rounded-md border border-input bg-background px-4 text-base outline-none transition focus:border-ring"
            />
          </label>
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
        </div>

        <label class="mt-5 block">
          <span class="text-base font-medium">Topic</span>
          <select
            v-model="topic"
            name="topic"
            class="mt-2 h-12 w-full rounded-md border border-input bg-background px-4 text-base outline-none transition focus:border-ring"
          >
            <option v-for="item in topics" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>

        <label class="mt-5 block">
          <span class="text-base font-medium">Message</span>
          <textarea
            v-model="message"
            name="message"
            rows="6"
            placeholder="How can we help?"
            class="mt-2 w-full resize-y rounded-md border border-input bg-background px-4 py-3 text-base outline-none transition focus:border-ring"
          />
        </label>

        <div class="mt-6">
          <button
            type="submit"
            class="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            Send message
          </button>
          <p v-if="notice" class="mt-3 text-base text-muted-foreground">{{ notice }}</p>
        </div>
      </form>
    </div>
  </main>
</template>
