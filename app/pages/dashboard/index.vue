<script setup>
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});

useHead({
  title: "Past Projects — FeelGoodSpace",
});

const selectedStyle = useSelectedStyle();

const projects = [
  {
    title: "Living room, morning light",
    style: "Minimalist",
    date: "Dec 18, 2026",
    image: "/image/minimalist.avif",
  },
  {
    title: "Open-plan apartment",
    style: "Scandinavian",
    date: "Dec 12, 2026",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Soft lounge seating",
    style: "Japandi",
    date: "Dec 8, 2026",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Quiet bedroom",
    style: "Coastal",
    date: "Nov 29, 2026",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Walnut living space",
    style: "Mid-century",
    date: "Nov 21, 2026",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Sample room photo",
    style: "Modern",
    date: "Nov 14, 2026",
    image: "/image/original.jpg",
  },
];

async function openProject(project) {
  selectedStyle.value = project.style;
  await navigateTo("/preview");
}
</script>

<template>
  <main class="px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Dashboard</p>
        <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Past Projects</h1>
        <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
          All of your room previews in one place.
        </p>
      </div>
      <NuxtLink
        to="/dashboard/new"
        class="inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-base font-medium text-primary-foreground transition hover:opacity-90"
      >
        New Project
      </NuxtLink>
    </div>

    <div class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <button
        v-for="project in projects"
        :key="project.title"
        type="button"
        class="overflow-hidden rounded-[1.4rem] border border-border bg-card text-left shadow-soft transition hover:border-primary/40"
        @click="openProject(project)"
      >
        <img :src="project.image" :alt="project.title" class="h-44 w-full object-cover" />
        <div class="px-4 py-4">
          <p class="font-medium">{{ project.title }}</p>
          <p class="mt-1 text-base text-muted-foreground">{{ project.style }} · {{ project.date }}</p>
        </div>
      </button>
    </div>
  </main>
</template>
