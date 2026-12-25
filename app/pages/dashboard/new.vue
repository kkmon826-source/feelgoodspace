<script setup>
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});

useHead({
  title: "New Project — FeelGoodSpace",
});

const { url, name, file, setPhoto } = useUploadedPhoto();
const selectedStyle = useSelectedStyle();
const credits = useAccountCredits();

const fileInput = ref(null);
const notice = ref("");
const generating = ref(false);
const photoSize = ref({ width: 4, height: 3 });

const photoSrc = computed(() => url.value || "");

function openUpload() {
  if (generating.value) return;
  fileInput.value?.click();
}

function readPhotoSize(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      resolve({
        width: image.naturalWidth || 4,
        height: image.naturalHeight || 3,
      });
    };
    image.onerror = () => resolve({ width: 4, height: 3 });
    image.src = src;
  });
}

async function onFileChange(event) {
  const input = event.target;
  const next = input.files && input.files[0];
  if (!next || !["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
    notice.value = "Please choose a JPG, PNG, or WEBP photo.";
    input.value = "";
    return;
  }

  setPhoto(next);
  photoSize.value = await readPhotoSize(url.value);
  selectedStyle.value = "";
  notice.value = "";
  input.value = "";
}

async function chooseStyle(style) {
  selectedStyle.value = style;
  notice.value = "";

  if (!file.value) {
    notice.value = "Upload a room photo before choosing a style.";
    return;
  }

  if (credits.value < 1) {
    notice.value = "You need 1 credit to generate a preview.";
    return;
  }

  if (generating.value) return;

  generating.value = true;

  const body = new FormData();
  body.append("file", file.value);
  body.append("style", style);

  try {
    const response = await $fetch("/api/projects/generate", {
      method: "POST",
      body,
      timeout: 60000,
    });
    credits.value = response.credits ?? credits.value;
    await navigateTo("/dashboard/projects/" + response.project.id);
  } catch (error) {
    notice.value =
      error?.data?.statusMessage ||
      error?.statusMessage ||
      "Could not generate this preview. Your credit was returned if it had been used.";
    try {
      const session = await $fetch("/api/auth/me");
      credits.value = session?.credits ?? credits.value;
    } catch {
      // Keep the current credit count if the refresh fails.
    }
    generating.value = false;
  }
}
</script>

<template>
  <main class="px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
    <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Dashboard</p>
    <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">New Project</h1>
    <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
      Upload a room photo, then choose a style. Generation starts as soon as you pick a look, and each preview uses 1 credit.
    </p>

    <section class="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start">
      <figure class="w-full max-w-[16rem] overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <img
          v-if="photoSrc"
          :src="photoSrc"
          alt="Uploaded space photo"
          class="h-36 w-full object-cover sm:h-40"
        />
        <div v-else class="flex h-36 items-center justify-center bg-secondary px-4 text-center text-base text-muted-foreground sm:h-40">
          No photo yet
        </div>
        <figcaption class="px-3 py-2 text-sm text-muted-foreground">
          {{ photoSrc ? name || "Uploaded photo" : "JPG, PNG, or WEBP" }}
        </figcaption>
      </figure>

      <div>
        <button
          type="button"
          class="inline-flex h-12 items-center justify-center rounded-md border border-border bg-card px-5 text-base font-medium transition hover:bg-secondary disabled:opacity-60"
          :disabled="generating"
          @click="openUpload"
        >
          {{ photoSrc ? "Replace photo" : "Upload photo" }}
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="sr-only"
          @change="onFileChange"
        />
        <p class="mt-3 text-base text-muted-foreground">{{ credits }} credits left</p>
      </div>
    </section>

    <section class="mt-10">
      <div class="max-w-2xl">
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Style</p>
        <h2 class="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">Choose a design style</h2>
        <p class="mt-3 text-lg leading-8 text-muted-foreground">
          Pick the look you want. The project page opens immediately while AI generates the room.
        </p>
      </div>

      <div class="mt-8">
        <DesignStyleCards
          :selected-style="selectedStyle"
          :disabled="generating"
          @select="chooseStyle"
        />
      </div>
    </section>

    <p v-if="generating" class="mt-4 text-base text-muted-foreground">
      Starting the {{ selectedStyle }} preview…
    </p>
    <p v-if="notice" class="mt-4 text-base text-primary">
      {{ notice }}
      <NuxtLink
        v-if="credits < 1"
        to="/dashboard/settings"
        class="ml-2 underline"
      >
        Buy credits
      </NuxtLink>
    </p>
  </main>
</template>
