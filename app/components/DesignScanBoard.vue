<script setup>
const props = defineProps({
  originalSrc: {
    type: String,
    required: true,
  },
  resultSrc: {
    type: String,
    default: "",
  },
  styleName: {
    type: String,
    default: "",
  },
  scanning: {
    type: Boolean,
    default: false,
  },
  aspectRatio: {
    type: String,
    default: "4 / 3",
  },
});

const slider = ref(null);
const sliderPos = ref(50);
const sliding = ref(false);
const scanProgress = ref(0);
const outlineUrls = ref({
  original: "",
  result: "",
});

const displayResult = computed(() => props.resultSrc || props.originalSrc);

let scanFrame = 0;
let scanStarted = 0;
const scanDuration = 2400;

function startSlide(event) {
  if (props.scanning) return;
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
  if (props.scanning) return;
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
    gray[i] =
      source.data[offset] * 0.299 +
      source.data[offset + 1] * 0.587 +
      source.data[offset + 2] * 0.114;
  }

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const gx =
        -gray[i - width - 1] +
        gray[i - width + 1] +
        -2 * gray[i - 1] +
        2 * gray[i + 1] +
        -gray[i + width - 1] +
        gray[i + width + 1];
      const gy =
        -gray[i - width - 1] -
        2 * gray[i - width] -
        gray[i - width + 1] +
        gray[i + width - 1] +
        2 * gray[i + width] +
        gray[i + width + 1];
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
      loadImage(props.originalSrc),
      loadImage(displayResult.value),
    ]);
    outlineUrls.value = {
      original: makeOutline(originalImage),
      result: makeOutline(resultImage),
    };
  } catch {
    outlineUrls.value = { original: "", result: "" };
  }
}

function stopScan() {
  if (scanFrame) {
    window.cancelAnimationFrame(scanFrame);
    scanFrame = 0;
  }
}

function tick(now) {
  if (!props.scanning) {
    scanProgress.value = 100;
    scanFrame = 0;
    return;
  }

  const elapsed = now - scanStarted;
  const cycle = elapsed % scanDuration;
  scanProgress.value = (cycle / scanDuration) * 100;
  scanFrame = window.requestAnimationFrame(tick);
}

function startScan() {
  stopScan();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    scanProgress.value = 100;
    return;
  }
  scanStarted = performance.now();
  scanProgress.value = 0;
  scanFrame = window.requestAnimationFrame(tick);
}

watch(
  () => [props.originalSrc, displayResult.value],
  () => {
    buildOutlines();
  },
);

watch(
  () => props.scanning,
  (value) => {
    if (value) {
      startScan();
      return;
    }
    stopScan();
    scanProgress.value = 100;
  },
);

onMounted(async () => {
  await buildOutlines();
  if (props.scanning) startScan();
});

onBeforeUnmount(() => {
  stopScan();
});
</script>

<template>
  <section class="preview-board mx-auto mt-8 max-w-4xl rounded-[1.6rem] bg-white px-4 py-5 shadow-[0_18px_50px_-28px_rgba(37,70,120,0.28)] sm:px-5 sm:py-6">
    <div class="mb-4 hidden items-center justify-between px-2 text-lg font-medium md:flex">
      <p class="text-muted-foreground">Original <span aria-hidden="true">↓</span></p>
      <p class="text-[#3b82f6]">Result <span aria-hidden="true">↓</span></p>
    </div>

    <div class="grid items-center gap-4 md:grid-cols-[0.9fr_1.15fr_0.9fr]">
      <figure
        class="scan-frame overflow-hidden rounded-2xl bg-[#f7f1e6]"
        :class="{ 'is-scanning': scanning }"
        :style="{ aspectRatio }"
      >
        <img :src="originalSrc" alt="Original space photo" class="h-full w-full object-cover" />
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
        class="compare scan-frame relative overflow-hidden rounded-2xl bg-card"
        :class="{ 'is-scanning': scanning }"
        :style="{ aspectRatio }"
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
        <img :src="displayResult" alt="Styled room result" class="absolute inset-0 h-full w-full object-cover" draggable="false" />
        <img
          :src="originalSrc"
          alt="Original room photo"
          class="absolute inset-0 h-full w-full object-cover"
          :style="{ clipPath: scanning ? 'inset(0 0 0 0)' : 'inset(0 ' + (100 - sliderPos) + '% 0 0)' }"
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
          v-if="!scanning && resultSrc"
          class="compare-handle absolute inset-y-0 z-10 w-1 bg-white shadow-[0_0_0_1px_rgba(42,36,31,0.18)]"
          :style="{ left: sliderPos + '%' }"
        >
          <span class="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#3b82f6] shadow-md">
            ↔
          </span>
        </div>
      </div>

      <figure
        class="scan-frame overflow-hidden rounded-2xl"
        :class="{ 'is-scanning': scanning }"
        :style="{ aspectRatio }"
      >
        <img :src="displayResult" :alt="(styleName || 'Styled') + ' result'" class="h-full w-full object-cover" />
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
</template>
