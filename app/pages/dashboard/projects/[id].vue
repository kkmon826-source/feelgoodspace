<script setup>
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});

const route = useRoute();
const selectedStyle = useSelectedStyle();
const credits = useAccountCredits();

const { data, error, refresh } = await useAsyncData(
  "dashboard-project-" + route.params.id,
  () => useRequestFetch()("/api/projects/" + route.params.id),
);

const project = computed(() => data.value?.project ?? null);
const generating = computed(() => project.value?.status === "processing");
const failed = computed(() => project.value?.status === "failed");
const percent = ref(1);
const downloadNotice = ref("");

let pollTimer = 0;
let percentTimer = 0;

watch(
  project,
  (value) => {
    if (value?.style) selectedStyle.value = value.style;
  },
  { immediate: true },
);

useHead({
  title: computed(() =>
    project.value ? project.value.style + " preview — FeelGoodSpace" : "Project — FeelGoodSpace",
  ),
});

function stopTimers() {
  if (pollTimer) {
    window.clearInterval(pollTimer);
    pollTimer = 0;
  }
  if (percentTimer) {
    window.clearInterval(percentTimer);
    percentTimer = 0;
  }
}

function updatePercent() {
  if (!project.value) return;
  if (project.value.status === "completed") {
    percent.value = 100;
    return;
  }
  percent.value = generationPercent(project.value.createdAt, project.value.id);
}

async function refreshCredits() {
  try {
    const session = await $fetch("/api/auth/me");
    credits.value = session?.credits ?? credits.value;
  } catch {
    // Keep the current credit count if the refresh fails.
  }
}

async function pollProject() {
  await refresh();
  updatePercent();

  if (project.value?.status === "completed" || project.value?.status === "failed") {
    stopTimers();
    await refreshCredits();
  }
}

function startWatching() {
  stopTimers();
  updatePercent();

  if (!generating.value) return;

  percentTimer = window.setInterval(updatePercent, 250);
  pollTimer = window.setInterval(() => {
    pollProject();
  }, 1500);
}

async function downloadOriginal() {
  if (!project.value?.originalUrl) return;
  downloadNotice.value = "";
  await downloadImage(
    project.value.originalUrl,
    "feelgoodspace-original-" + project.value.id + ".jpg",
  );
}

async function downloadResult() {
  if (!project.value?.resultUrl) return;
  downloadNotice.value = "";
  await downloadImage(
    project.value.resultUrl,
    "feelgoodspace-" + project.value.style.toLowerCase() + "-" + project.value.id + ".jpg",
  );
}

onMounted(() => {
  startWatching();
});

onBeforeUnmount(() => {
  stopTimers();
});

watch(
  () => project.value?.status,
  (status, previous) => {
    if (!import.meta.client) return;
    if (status === "processing") {
      startWatching();
      return;
    }
    if (previous === "processing") {
      stopTimers();
      updatePercent();
      refreshCredits();
    }
  },
);
</script>

<template>
  <main class="px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
    <NuxtLink to="/dashboard" class="text-base text-muted-foreground transition hover:text-foreground">
      Back to past projects
    </NuxtLink>

    <p v-if="error || !project" class="mt-6 text-lg text-primary">
      This project could not be loaded.
    </p>

    <template v-else>
      <div class="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0">
          <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Dashboard</p>
          <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">{{ project.style }} preview</h1>
          <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
            {{
              generating
                ? "AI is generating this room. This usually takes about 40 seconds."
                : failed
                  ? "This preview could not be generated. Your credit was returned if it had been used."
                  : "Click either image to download it."
            }}
          </p>
        </div>

        <button
          v-if="project.originalUrl"
          type="button"
          class="w-full max-w-[11rem] overflow-hidden rounded-2xl border border-border bg-card text-left shadow-soft transition hover:border-primary/40 lg:ml-auto"
          @click="downloadOriginal"
        >
          <img
            :src="project.originalUrl"
            alt="Original room photo"
            class="h-28 w-full object-cover"
          />
          <span class="block px-3 py-2 text-sm text-muted-foreground">Original · Download</span>
        </button>
      </div>

      <section
        v-if="generating"
        class="mt-8 overflow-hidden rounded-[1.6rem] border border-border bg-card px-6 py-10 shadow-soft"
      >
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">AI generating</p>
        <p class="mt-3 font-serif text-6xl tracking-tight">{{ percent }}%</p>
        <div class="mt-6 h-3 overflow-hidden rounded-full bg-secondary">
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-300"
            :style="{ width: percent + '%' }"
          />
        </div>
        <p class="mt-4 text-lg text-muted-foreground">
          Creating the {{ project.style }} redesign from your photo.
        </p>
      </section>

      <p v-else-if="failed" class="mt-8 text-lg text-primary">
        Generation failed.
        <NuxtLink to="/dashboard/new" class="ml-2 underline">Try another preview</NuxtLink>
      </p>

      <button
        v-else-if="project.resultUrl"
        type="button"
        class="mt-8 block w-full overflow-hidden rounded-[1.6rem] border border-border bg-card text-left shadow-soft transition hover:border-primary/40"
        @click="downloadResult"
      >
        <img
          :src="project.resultUrl"
          :alt="project.style + ' redesigned room'"
          class="mx-auto max-h-[80vh] w-full object-contain bg-[#f7f1e6]"
        />
        <span class="block px-4 py-3 text-base text-muted-foreground">New image · Click to download</span>
      </button>

      <p v-if="downloadNotice" class="mt-3 text-base text-primary">{{ downloadNotice }}</p>
    </template>
  </main>
</template>
