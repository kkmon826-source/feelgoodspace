<script setup>
useHead({
  title: "Design your space — FeelGoodSpace",
});

const { url, name, setPhoto } = useUploadedPhoto();

const fileInput = ref(null);
const selectedStyle = ref("");
const notice = ref("");
const fallbackImage = "/image/original.jpg";

const styles = [
  { name: "Minimalist", icon: "minimalist", copy: "Clean lines, open space, and quiet color." },
  { name: "Scandinavian", icon: "scandinavian", copy: "Light wood, soft textiles, and daylight." },
  { name: "Japandi", icon: "japandi", copy: "Warm neutrals with a calm, low layout." },
  { name: "Modern", icon: "modern", copy: "Simple forms and a polished, current look." },
  { name: "Coastal", icon: "coastal", copy: "Airy color, linen, and a relaxed finish." },
  { name: "Mid-century", icon: "midcentury", copy: "Warm wood, graphic shapes, and vintage ease." },
  { name: "Bohemian", icon: "bohemian", copy: "Layered texture, plants, and collected pieces." },
  { name: "Luxury", icon: "luxury", copy: "Richer materials and a more finished suite." },
];

const photoSrc = computed(() => url.value || fallbackImage);
const photoAlt = computed(() => (url.value ? "Uploaded space photo" : "Sample space photo"));

function openReplace() {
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

function startDesign() {
  if (!selectedStyle.value) {
    notice.value = "Choose a design style before you start.";
    return;
  }
  notice.value = "This studio is a layout preview. Design generation is not connected yet.";
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Studio</p>
        <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Design your space</h1>
        <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
          Review the photo, choose a style, then start a preview.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex h-12 items-center justify-center rounded-md border border-border bg-card px-5 text-base font-medium transition hover:bg-secondary"
        @click="openReplace"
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
    </div>

    <section class="mt-8 flex justify-center sm:justify-start">
      <figure class="w-full max-w-[16rem] overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <img
          :src="photoSrc"
          :alt="photoAlt"
          class="h-36 w-full object-cover sm:h-40"
        />
        <figcaption class="px-3 py-2 text-sm text-muted-foreground">
          {{ url ? name || "Uploaded photo" : "Sample photo for this layout preview" }}
        </figcaption>
      </figure>
    </section>

    <section class="mt-10">
      <div class="max-w-2xl">
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Style</p>
        <h2 class="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">Choose a design style</h2>
        <p class="mt-3 text-lg leading-8 text-muted-foreground">
          Pick the look you want to preview on this same room.
        </p>
      </div>

      <div class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="style in styles"
          :key="style.name"
          type="button"
          class="flex items-start gap-3 rounded-2xl border bg-card p-4 text-left shadow-sm transition"
          :class="selectedStyle === style.name ? 'border-primary ring-2 ring-primary/25' : 'border-border hover:border-primary/40'"
          :aria-pressed="selectedStyle === style.name ? 'true' : 'false'"
          @click="selectedStyle = style.name; notice = ''"
        >
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
            <svg v-if="style.icon === 'minimalist'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <rect x="5" y="5" width="14" height="14" rx="1.5" stroke-width="1.8" />
              <path stroke-linecap="round" stroke-width="1.8" d="M8 12h8" />
            </svg>
            <svg v-else-if="style.icon === 'scandinavian'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 4v3m0 10v3M4 12h3m10 0h3M6.5 6.5l2 2m7 7l2 2m0-11l-2 2m-7 7l-2 2" />
              <circle cx="12" cy="12" r="3" stroke-width="1.8" />
            </svg>
            <svg v-else-if="style.icon === 'japandi'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="12" cy="12" r="7.5" stroke-width="1.8" />
              <path stroke-linecap="round" stroke-width="1.8" d="M12 7.5v9M8.5 12h7" />
            </svg>
            <svg v-else-if="style.icon === 'modern'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 16l7-9 7 9H5z" />
              <path stroke-linecap="round" stroke-width="1.8" d="M8 16v3h8v-3" />
            </svg>
            <svg v-else-if="style.icon === 'coastal'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-width="1.8" d="M4 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
              <path stroke-linecap="round" stroke-width="1.8" d="M4 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
              <path stroke-linecap="round" stroke-width="1.8" d="M7 9c1.5-2 3.5-3 5-3s3.5 1 5 3" />
            </svg>
            <svg v-else-if="style.icon === 'midcentury'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 10h8l-1.5 8h-5L8 10z" />
              <path stroke-linecap="round" stroke-width="1.8" d="M12 10V6m-3 0h6" />
            </svg>
            <svg v-else-if="style.icon === 'bohemian'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 20V11" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 14c-3-1-5-3.5-5-6 3 0 5 1.5 5 4 0-2.5 2-4 5-4 0 2.5-2 5-5 6z" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 4l2.2 4.6L19 9.3l-3.5 3.4.8 4.8L12 15.8 7.7 17.5l.8-4.8L5 9.3l4.8-.7L12 4z" />
            </svg>
          </span>
          <span>
            <span class="block text-lg font-medium">{{ style.name }}</span>
            <span class="mt-1 block text-base leading-7 text-muted-foreground">{{ style.copy }}</span>
          </span>
        </button>
      </div>
    </section>

    <section class="mx-auto mt-12 max-w-xl text-center">
      <button
        type="button"
        class="inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-primary px-8 text-lg font-medium text-primary-foreground shadow-soft transition hover:opacity-90 sm:w-auto sm:min-w-64"
        @click="startDesign"
      >
        <span class="flex h-8 w-8 items-center justify-center" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" fill="#F5C518" />
            <circle cx="12" cy="12" r="6.2" fill="none" stroke="#E0AE00" stroke-width="1.6" />
            <circle cx="12" cy="12" r="2.2" fill="#E0AE00" />
          </svg>
        </span>
        <span>Start · 1 coin</span>
      </button>
      <p class="mt-4 text-base leading-7 text-muted-foreground">
        A preview is a visual guide, not a construction plan. Use a clear photo of the full room. Results can differ from the real space, and you still choose any furniture or finishes.
      </p>
      <p v-if="notice" class="mt-3 text-base text-primary">{{ notice }}</p>
    </section>
  </main>
</template>
