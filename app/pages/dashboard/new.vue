<script setup>
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});

useHead({
  title: "New Project — FeelGoodSpace",
});

const { url, name, setPhoto } = useUploadedPhoto();
const selectedStyle = useSelectedStyle();

const fileInput = ref(null);
const notice = ref("");
const fallbackImage = "/image/original.jpg";

const styles = [
  "Minimalist",
  "Scandinavian",
  "Japandi",
  "Modern",
  "Coastal",
  "Mid-century",
  "Bohemian",
  "Luxury",
];

const photoSrc = computed(() => url.value || fallbackImage);

function openUpload() {
  fileInput.value?.click();
}

function onFileChange(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  if (!file || !file.type.startsWith("image/")) {
    notice.value = "Please choose a JPG, PNG, or WEBP photo.";
    return;
  }
  setPhoto(file);
  notice.value = "";
  input.value = "";
}

async function startProject() {
  if (!selectedStyle.value) {
    notice.value = "Choose a design style before you start.";
    return;
  }
  await navigateTo("/preview");
}
</script>

<template>
  <main class="px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
    <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Dashboard</p>
    <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">New Project</h1>
    <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
      Upload a room photo, choose a style, then start a preview. Each preview uses 1 credit.
    </p>

    <section class="mt-8 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
      <figure class="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <img :src="photoSrc" alt="Project photo" class="h-40 w-full object-cover" />
        <figcaption class="px-3 py-2 text-sm text-muted-foreground">
          {{ url ? name || "Uploaded photo" : "Sample photo for this layout preview" }}
        </figcaption>
      </figure>

      <div>
        <button
          type="button"
          class="inline-flex h-12 items-center justify-center rounded-md border border-border bg-card px-5 text-base font-medium transition hover:bg-secondary"
          @click="openUpload"
        >
          {{ url ? "Replace photo" : "Upload photo" }}
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="sr-only"
          @change="onFileChange"
        />

        <div class="mt-6 flex flex-wrap gap-2">
          <button
            v-for="style in styles"
            :key="style"
            type="button"
            class="rounded-full border px-4 py-2 text-base transition"
            :class="selectedStyle === style ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary/40'"
            @click="selectedStyle = style; notice = ''"
          >
            {{ style }}
          </button>
        </div>

        <button
          type="button"
          class="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition hover:opacity-90"
          @click="startProject"
        >
          Start preview
        </button>
        <p v-if="notice" class="mt-3 text-base text-primary">{{ notice }}</p>
      </div>
    </section>
  </main>
</template>
