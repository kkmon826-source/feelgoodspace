<script setup>
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});

useHead({
  title: "Past Projects — FeelGoodSpace",
});

const { data, pending, error, refresh } = await useAsyncData("dashboard-projects", () =>
  useRequestFetch()("/api/projects"),
);

const projects = computed(() => data.value?.projects ?? []);

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

onMounted(() => {
  refresh();
});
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

    <p v-if="pending" class="mt-8 text-lg text-muted-foreground">Loading your projects…</p>
    <p v-else-if="error" class="mt-8 text-lg text-primary">Could not load your projects.</p>
    <div
      v-else-if="!projects.length"
      class="mt-8 rounded-[1.4rem] border border-border bg-card px-6 py-10 text-center shadow-soft"
    >
      <p class="text-lg text-muted-foreground">No previews yet. Upload a room photo to start.</p>
      <NuxtLink
        to="/dashboard/new"
        class="mt-5 inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-base font-medium text-primary-foreground"
      >
        New Project
      </NuxtLink>
    </div>

    <div v-else class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <NuxtLink
        v-for="project in projects"
        :key="project.id"
        :to="'/dashboard/projects/' + project.id"
        class="overflow-hidden rounded-[1.4rem] border border-border bg-card text-left shadow-soft transition hover:border-primary/40"
      >
        <img
          :src="project.resultUrl || project.originalUrl"
          :alt="project.style + ' preview'"
          class="h-44 w-full object-cover"
        />
        <div class="px-4 py-4">
          <p class="font-medium">{{ project.style }} room</p>
          <p class="mt-1 text-base text-muted-foreground">
            {{
              project.status === "processing"
                ? "AI generating…"
                : project.style + " · " + formatDate(project.createdAt)
            }}
          </p>
        </div>
      </NuxtLink>
    </div>
  </main>
</template>
