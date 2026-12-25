<script setup>
defineProps({
  eyebrow: {
    type: String,
    default: "Legal",
  },
  title: {
    type: String,
    required: true,
  },
  updated: {
    type: String,
    default: "December 2026",
  },
  intro: {
    type: String,
    required: true,
  },
  sections: {
    type: Array,
    required: true,
  },
});
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
    <div class="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
      <aside class="lg:sticky lg:top-28">
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">{{ eyebrow }}</p>
        <p class="mt-3 text-base text-muted-foreground">Last updated {{ updated }}</p>
        <nav class="mt-6 hidden lg:block" aria-label="On this page">
          <p class="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">On this page</p>
          <ul class="mt-3 space-y-2 text-base">
            <li v-for="section in sections" :key="section.id">
              <a :href="'#' + section.id" class="text-muted-foreground transition hover:text-foreground">
                {{ section.title }}
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      <article class="rounded-[1.6rem] border border-border bg-card p-6 shadow-soft sm:p-10">
        <h1 class="font-serif text-4xl tracking-tight sm:text-5xl">{{ title }}</h1>
        <p class="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{{ intro }}</p>

        <div class="mt-10 space-y-10">
          <section
            v-for="section in sections"
            :id="section.id"
            :key="section.id"
            class="scroll-mt-32 border-t border-border/80 pt-8"
          >
            <h2 class="font-serif text-2xl tracking-tight sm:text-3xl">{{ section.title }}</h2>
            <div class="mt-4 space-y-4 text-lg leading-8 text-muted-foreground">
              <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
            </div>
          </section>
        </div>
      </article>
    </div>
  </main>
</template>
