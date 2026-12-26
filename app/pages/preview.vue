<script setup>
useHead({
  title: "Preview — FeelGoodSpace",
});

const { url } = useUploadedPhoto();
const selectedStyle = useSelectedStyle();

const slider = ref(null);
const sliderPos = ref(50);
const sliding = ref(false);
const scanProgress = ref(0);
const scanning = ref(true);
const potential = ref(0);
const outlineUrls = ref({
  original: "",
  result: "",
});

const fallbackOriginal = "/image/original.jpg";
const styleResults = {
  Minimalist: "/image/minimalist.avif",
  Scandinavian: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
  Japandi: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
  Modern: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
  Coastal: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80",
  "Mid-century": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
  Bohemian: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80",
  Luxury: "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1200&q=80",
};

const originalSrc = computed(() => url.value || fallbackOriginal);
const styleName = computed(() => selectedStyle.value || "Minimalist");
const resultSrc = computed(() => styleResults[styleName.value] || styleResults.Minimalist);

let scanFrame = 0;
let potentialFrame = 0;
let potentialHold = 0;
let pricingTimer = 0;

function clearPricingTimer() {
  if (pricingTimer) {
    window.clearTimeout(pricingTimer);
    pricingTimer = 0;
  }
}

function openPricing() {
  clearPricingTimer();
  navigateTo("/pricing");
}

function schedulePricing() {
  clearPricingTimer();
  pricingTimer = window.setTimeout(() => {
    navigateTo("/pricing");
  }, 1600);
}

function startSlide(event) {
  clearPricingTimer();
  sliding.value = true;
  event.currentTarget.setPointerCapture(event.pointerId);
  updateSlider(event);
}

function moveSlide(event) {
  if (!sliding.value) return;
  updateSlider(event);
}

function endSlide() {
  sliding.value = false;
}

function updateSlider(event) {
  if (!slider.value) return;
  const rect = slider.value.getBoundingClientRect();
  const next = ((event.clientX - rect.left) / rect.width) * 100;
  sliderPos.value = Math.min(98, Math.max(2, next));
}

function nudgeSlider(delta) {
  clearPricingTimer();
  sliderPos.value = Math.min(98, Math.max(2, sliderPos.value + delta));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function makeOutline(image) {
  const maxWidth = 640;
  const scale = Math.min(1, maxWidth / image.width);
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return "";

  context.drawImage(image, 0, 0, width, height);
  const source = context.getImageData(0, 0, width, height);
  const output = context.createImageData(width, height);
  const gray = new Float32Array(width * height);

  for (let i = 0; i < gray.length; i += 1) {
    const offset = i * 4;
    gray[i] = source.data[offset] * 0.299 + source.data[offset + 1] * 0.587 + source.data[offset + 2] * 0.114;
  }

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const gx =
        -gray[i - width - 1] + gray[i - width + 1] +
        -2 * gray[i - 1] + 2 * gray[i + 1] +
        -gray[i + width - 1] + gray[i + width + 1];
      const gy =
        -gray[i - width - 1] - 2 * gray[i - width] - gray[i - width + 1] +
        gray[i + width - 1] + 2 * gray[i + width] + gray[i + width + 1];
      const magnitude = Math.min(255, Math.hypot(gx, gy) * 1.35);
      const offset = i * 4;
      output.data[offset] = 59;
      output.data[offset + 1] = 130;
      output.data[offset + 2] = 246;
      output.data[offset + 3] = magnitude > 28 ? Math.min(230, magnitude) : 0;
    }
  }

  context.putImageData(output, 0, 0);
  return canvas.toDataURL("image/png");
}

async function buildOutlines() {
  try {
    const [originalImage, resultImage] = await Promise.all([
      loadImage(originalSrc.value),
      loadImage(resultSrc.value),
    ]);
    outlineUrls.value = {
      original: makeOutline(originalImage),
      result: makeOutline(resultImage),
    };
  } catch {
    outlineUrls.value = { original: "", result: "" };
  }
}

function stopPotential() {
  if (potentialHold) {
    window.clearTimeout(potentialHold);
    potentialHold = 0;
  }
  if (potentialFrame) {
    window.cancelAnimationFrame(potentialFrame);
    potentialFrame = 0;
  }
}

function animatePotential(target) {
  stopPotential();
  potential.value = 0;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    potential.value = target;
    return;
  }

  const duration = 900;
  potentialHold = window.setTimeout(() => {
    potentialHold = 0;
    const started = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      potential.value = Math.round(progress * target);
      if (progress < 1) {
        potentialFrame = window.requestAnimationFrame(tick);
        return;
      }
      potential.value = target;
      potentialFrame = 0;
    };

    potentialFrame = window.requestAnimationFrame(tick);
  }, 350);
}

function runScan() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    scanProgress.value = 100;
    scanning.value = false;
    schedulePricing();
    return;
  }

  const started = performance.now();
  const duration = 3200;

  const tick = (now) => {
    const next = Math.min(100, ((now - started) / duration) * 100);
    scanProgress.value = next;
    if (next < 100) {
      scanFrame = window.requestAnimationFrame(tick);
      return;
    }
    scanning.value = false;
    schedulePricing();
  };

  scanProgress.value = 0;
  scanning.value = true;
  scanFrame = window.requestAnimationFrame(tick);
}

onMounted(async () => {
  if (!selectedStyle.value) {
    selectedStyle.value = "Minimalist";
  }
  potential.value = 0;
  animatePotential(90 + Math.floor(Math.random() * 11));
  runScan();
  await buildOutlines();
});

onBeforeUnmount(() => {
  if (scanFrame) window.cancelAnimationFrame(scanFrame);
  stopPotential();
  clearPricingTimer();
});
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Preview</p>
        <h1 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">{{ styleName }} preview</h1>
        <p class="mt-3 max-w-2xl text-lg leading-8 text-muted-foreground">
          {{ scanning ? "Scanning the room outline from top to bottom." : "Compare the original photo with the styled result." }}
        </p>
        <p class="mt-3 text-lg font-medium text-foreground">
          Potential {{ potential }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <NuxtLink
          to="/studio"
          class="inline-flex h-12 items-center justify-center rounded-md border border-border bg-card px-5 text-base font-medium transition hover:bg-secondary"
        >
          Change style
        </NuxtLink>
        <button
          v-if="!scanning"
          type="button"
          class="inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-base font-medium text-primary-foreground transition hover:opacity-90"
          @click="openPricing"
        >
          Choose a plan
        </button>
      </div>
    </div>

    <section class="preview-board mx-auto mt-8 max-w-4xl rounded-[1.6rem] bg-white px-4 py-5 shadow-[0_18px_50px_-28px_rgba(37,70,120,0.28)] sm:px-5 sm:py-6">
      <div class="mb-4 hidden items-center justify-between px-2 text-lg font-medium md:flex">
        <p class="text-muted-foreground">Original <span aria-hidden="true">↓</span></p>
        <p class="text-[#3b82f6]">Result <span aria-hidden="true">↓</span></p>
      </div>

      <div class="grid items-center gap-4 md:grid-cols-[0.9fr_1.15fr_0.9fr]">
        <figure class="scan-frame overflow-hidden rounded-2xl bg-[#f7f1e6]" :class="{ 'is-scanning': scanning }">
          <img :src="originalSrc" alt="Original space photo" class="aspect-[4/3] h-36 w-full object-cover sm:h-40 md:h-44" />
          <img
            v-if="scanning && outlineUrls.original"
            :src="outlineUrls.original"
            alt=""
            class="scan-outline absolute inset-0 h-full w-full object-cover"
            :style="{ clipPath: 'inset(0 0 ' + (100 - scanProgress) + '% 0)' }"
          />
          <span
            v-if="scanning"
            class="scan-line"
            :style="{ top: scanProgress + '%' }"
          />
        </figure>

        <div
          ref="slider"
          class="compare scan-frame relative h-36 overflow-hidden rounded-2xl bg-card sm:h-40 md:h-44"
          :class="{ 'is-scanning': scanning }"
          role="slider"
          tabindex="0"
          aria-label="Before and after comparison"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="Math.round(sliderPos)"
          @pointerdown="startSlide"
          @pointermove="moveSlide"
          @pointerup="endSlide"
          @pointercancel="endSlide"
          @keydown.left.prevent="nudgeSlider(-4)"
          @keydown.right.prevent="nudgeSlider(4)"
        >
          <img :src="resultSrc" alt="Styled room result" class="absolute inset-0 h-full w-full object-cover" draggable="false" />
          <img
            :src="originalSrc"
            alt="Original room photo"
            class="absolute inset-0 h-full w-full object-cover"
            :style="{ clipPath: 'inset(0 ' + (100 - sliderPos) + '% 0 0)' }"
            draggable="false"
          />
          <img
            v-if="scanning && outlineUrls.result"
            :src="outlineUrls.result"
            alt=""
            class="scan-outline absolute inset-0 h-full w-full object-cover"
            :style="{ clipPath: 'inset(0 0 ' + (100 - scanProgress) + '% 0)' }"
          />
          <span
            v-if="scanning"
            class="scan-line"
            :style="{ top: scanProgress + '%' }"
          />
          <div
            v-if="!scanning"
            class="compare-handle absolute inset-y-0 z-10 w-1 bg-white shadow-[0_0_0_1px_rgba(42,36,31,0.18)]"
            :style="{ left: sliderPos + '%' }"
          >
            <span class="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#3b82f6] shadow-md">
              ↔
            </span>
          </div>
        </div>

        <figure class="scan-frame overflow-hidden rounded-2xl" :class="{ 'is-scanning': scanning }">
          <img :src="resultSrc" :alt="styleName + ' result'" class="aspect-[4/3] h-36 w-full object-cover sm:h-40 md:h-44" />
          <img
            v-if="scanning && outlineUrls.result"
            :src="outlineUrls.result"
            alt=""
            class="scan-outline absolute inset-0 h-full w-full object-cover"
            :style="{ clipPath: 'inset(0 0 ' + (100 - scanProgress) + '% 0)' }"
          />
          <span
            v-if="scanning"
            class="scan-line"
            :style="{ top: scanProgress + '%' }"
          />
        </figure>
      </div>
    </section>
  </main>
</template>
