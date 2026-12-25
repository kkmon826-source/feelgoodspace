<script setup>
useHead({
  title: "FeelGoodSpace — AI interior design from a photo",
});

const route = useRoute();
const uploadRequest = useUploadRequest();
const { setPhoto } = useUploadedPhoto();
const { isLoggedIn } = await useAuth();

const fileInput = ref(null);
const slider = ref(null);
const testimonialTrack = ref(null);

const isDragging = ref(false);
const previewUrl = ref("");
const fileName = ref("");
const notice = ref("");
const openFaq = ref(0);
const sliderPos = ref(50);
const headingPhrases = ["Room Photo", "Design Sketch", "Space Photo", "Concept Sketch"];
const headingPhraseIndex = ref(0);
const headingNextIndex = ref(null);
const headingLeaving = ref(false);
const headingEntering = ref(false);
let headingTimer = null;
let headingSwapTimer = null;
const sliding = ref(false);
const testimonialIndex = ref(0);
const visibleTestimonials = ref(4);
let testimonialTimer = null;
const testimonialPaused = ref(false);
const testimonialResetting = ref(false);
const autoPos = ref(0);
const autoResetting = ref(true);
const autoPaused = ref(false);
let autoTimer = null;

const showcaseBefore =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80";
const showcaseAfter =
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80";
const showcaseResult =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80";
const beforeImage = "/image/original.jpg";

const latestDesigns = [
  {
    title: "Living room, morning light",
    style: "Minimalist",
    span: "tile-lg",
    image: "/image/minimalist.avif",
  },
  {
    title: "Open-plan apartment",
    style: "Scandinavian",
    span: "tile-tall",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Soft lounge seating",
    style: "Japandi",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Quiet bedroom",
    style: "Coastal",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Walnut living space",
    style: "Mid-century",
    span: "tile-wide",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Clean kitchen-dining",
    style: "Modern",
    span: "tile-tall",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Layered reading corner",
    style: "Bohemian",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Evening hotel suite",
    style: "Luxury",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Pale sitting room",
    style: "Scandinavian",
    span: "tile-wide",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Gallery living room",
    style: "Modern",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "City bedroom",
    style: "Modern",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Warm bedroom suite",
    style: "Japandi",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Open kitchen island",
    style: "Minimalist",
    span: "tile-sm",
    image: "https://images.unsplash.com/photo-1556912173-46c336c7fd55?auto=format&fit=crop&w=1200&q=80",
  },
];

const steps = [
  {
    number: "1",
    title: "Upload a space photo",
    copy: "Start with a phone photo of the room, a vacant unit, or a simple sketch.",
    image: "/image/howtouse1.avif",
  },
  {
    number: "2",
    title: "Choose a design style",
    copy: "Choose the look you want and preview a redesigned version of that same room.",
    image: "/image/howtouse2.avif",
  },
  {
    number: "3",
    title: "Refine and save",
    copy: "Tweak color, furniture, or details until the room feels right, then keep the result.",
    image: "/image/howtouse3.avif",
  },
];

const comparison = {
  gogo: {
    pros: [
      "See a new room direction from one photo in minutes.",
      "Try several styles without a long briefing.",
      "Costs far less than a full design engagement.",
      "Refine color and furniture before you buy anything.",
    ],
    cons: [
      "A render is a visual guide, not a construction drawing.",
      "The result depends on a clear photo of the room.",
      "You still choose and buy the real furniture.",
    ],
  },
  traditional: {
    pros: [
      "On-site advice for layout, materials, and lighting.",
      "Help with sourcing, contractors, and installation.",
      "Useful for structural changes and complex renovations.",
    ],
    cons: [
      "The first concept often takes days or weeks.",
      "Design fees can be high before any furniture is bought.",
      "A new direction usually means another round of work.",
    ],
  },
};

const features = [
  {
    icon: "upload",
    title: "Start with one photo",
    copy: "Upload a bedroom, vacant unit, or phone sketch and start redesigning your space right away.",
  },
  {
    icon: "styles",
    title: "Many design styles",
    copy: "Choose freely from modern minimal, Japandi, Nordic, industrial, luxury, and more.",
  },
  {
    icon: "ai",
    title: "Leading AI image models",
    copy: "Uses leading AI image models to present the most realistic, detailed interiors.",
  },
  {
    icon: "layout",
    title: "Keep the original layout",
    copy: "Redesigns around the existing room structure and proportions, so the result stays close to your real space.",
  },
  {
    icon: "tune",
    title: "Fine-tune the design",
    copy: "After the AI design is generated, you can still adjust it to taste, such as changing tones or adding furniture.",
  },
  {
    icon: "lock",
    title: "Your design stays yours",
    copy: "Your uploaded photos and generated images stay private, and they are not used to train AI models.",
  },
];

const faqs = [
  {
    q: "What is FeelGoodSpace?",
    a: "FeelGoodSpace is an AI interior design studio. You upload a photo of a room, choose a style, and preview a redesigned version of that same space.",
  },
  {
    q: "How does it work?",
    a: "Upload a photo, choose a room type and style, then preview a redesigned version of the same space.",
  },
  {
    q: "What photos work best?",
    a: "Use a sharp, well-lit photo that shows the full room. Avoid heavy blur, extreme angles, and very dark images.",
  },
  {
    q: "Does it work on phones?",
    a: "Yes. The studio is designed for phones, tablets, and laptops in a modern browser.",
  },
  {
    q: "Is my photo private?",
    a: "Your photos stay on your device in this preview. Nothing is sent to a server from this page.",
  },
];

const testimonials = [
  {
    name: "Emily Chen",
    place: "Chicago, IL",
    initials: "EC",
    rating: 5,
    quote: "I uploaded a phone photo of our living room and finally saw a calmer layout before buying a single chair.",
  },
  {
    name: "Mateo Alvarez",
    place: "Dallas, TX",
    initials: "MA",
    rating: 5,
    quote: "Trying renovation ideas on the actual room made the decision so much easier than moodboards.",
  },
  {
    name: "Hannah Brooks",
    place: "Minneapolis, MN",
    initials: "HB",
    rating: 4,
    quote: "I knew something felt off. The redesign pointed to the lighting and wall color almost immediately.",
  },
  {
    name: "Omar Hassan",
    place: "Berlin, Germany",
    initials: "OH",
    rating: 5,
    quote: "Being able to test a new direction on a real room photo is much faster than starting from scratch.",
  },
  {
    name: "Danielle Brooks",
    place: "New York, NY",
    initials: "DB",
    rating: 5,
    quote: "I use it to share a few interior directions with clients without spending hours putting visuals together.",
  },
  {
    name: "J. Okafor",
    place: "Toronto, ON",
    initials: "JO",
    rating: 4,
    quote: "The rug, couch, and curtains finally felt like one room. Seeing it together made the next step obvious.",
  },
  {
    name: "Priya Shah",
    place: "Austin, TX",
    initials: "PS",
    rating: 5,
    quote: "As a renter I could preview a warmer bedroom without painting or moving furniture first.",
  },
  {
    name: "Luca Moretti",
    place: "Milan, Italy",
    initials: "LM",
    rating: 5,
    quote: "The before and after slider made it easy to show my partner what the space could become.",
  },
];

const loopedTestimonials = computed(() => {
  const clones = testimonials.slice(0, visibleTestimonials.value).map((item, index) => ({
    ...item,
    key: item.name + "-clone-" + index,
  }));
  return testimonials.map((item) => ({ ...item, key: item.name })).concat(clones);
});

const headingSizer = computed(() => {
  const current = headingPhrases[headingPhraseIndex.value];
  if (headingNextIndex.value === null) return current;
  const next = headingPhrases[headingNextIndex.value];
  return next.length > current.length ? next : current;
});

function scrollToTop() {
  const target = document.querySelector("#top");
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState({ ...history.state }, "", "#top");
}

function openUpload() {
  scrollToTop();
  nextTick(() => {
    fileInput.value?.click();
  });
}

function toggleFaq(index) {
  openFaq.value = openFaq.value === index ? -1 : index;
}

function onFileChange(event) {
  const file = event.target.files && event.target.files[0];
  setPreview(file);
}

function onDrop(event) {
  isDragging.value = false;
  const file = event.dataTransfer.files && event.dataTransfer.files[0];
  setPreview(file);
}

async function setPreview(file) {
  if (!file || !file.type.startsWith("image/")) {
    notice.value = "Please choose a JPG, PNG, or WEBP photo.";
    return;
  }
  setPhoto(file);
  notice.value = "";
  await navigateTo(isLoggedIn.value ? "/dashboard/new" : "/studio");
}

function startSlide(event) {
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
  sliderPos.value = Math.min(98, Math.max(2, sliderPos.value + delta));
}

function updateVisibleTestimonials() {
  if (window.innerWidth < 640) {
    visibleTestimonials.value = 1;
  } else if (window.innerWidth < 1024) {
    visibleTestimonials.value = 2;
  } else {
    visibleTestimonials.value = 4;
  }
  if (testimonialIndex.value > testimonials.length) {
    testimonialIndex.value = 0;
  }
}

function startTestimonials() {
  stopTestimonials();
  testimonialTimer = window.setInterval(() => {
    if (!testimonialPaused.value) {
      advanceTestimonials();
    }
  }, 3200);
}

function stopTestimonials() {
  if (testimonialTimer) {
    window.clearInterval(testimonialTimer);
    testimonialTimer = null;
  }
}

function advanceTestimonials() {
  if (testimonialResetting.value) return;
  testimonialIndex.value += 1;
  if (testimonialIndex.value < testimonials.length) return;

  testimonialResetting.value = true;
  window.setTimeout(() => {
    const track = testimonialTrack.value;
    if (track) {
      track.style.transition = "none";
    }
    testimonialIndex.value = 0;
    nextTick(() => {
      if (track) {
        void track.offsetWidth;
        track.style.transition = "";
      }
      testimonialResetting.value = false;
    });
  }, 700);
}

function pauseTestimonials() {
  testimonialPaused.value = true;
}

function resumeTestimonials() {
  testimonialPaused.value = false;
}

function startAutoCompare() {
  stopAutoCompare();
  const wipe = () => {
    if (autoPaused.value) {
      autoTimer = window.setTimeout(wipe, 400);
      return;
    }
    autoResetting.value = false;
    autoPos.value = 100;
    autoTimer = window.setTimeout(() => {
      autoResetting.value = true;
      autoPos.value = 0;
      autoTimer = window.setTimeout(wipe, 800);
    }, 4000);
  };
  autoResetting.value = true;
  autoPos.value = 0;
  autoTimer = window.setTimeout(wipe, 700);
}

function stopAutoCompare() {
  if (autoTimer) {
    window.clearTimeout(autoTimer);
    autoTimer = null;
  }
}

function pauseAutoCompare() {
  autoPaused.value = true;
}

function resumeAutoCompare() {
  autoPaused.value = false;
}

function startHeadingCycle() {
  stopHeadingCycle();
  headingTimer = window.setInterval(() => {
    advanceHeadingPhrase();
  }, 2600);
}

function stopHeadingCycle() {
  if (headingTimer) {
    window.clearInterval(headingTimer);
    headingTimer = null;
  }
  if (headingSwapTimer) {
    window.clearTimeout(headingSwapTimer);
    headingSwapTimer = null;
  }
  headingLeaving.value = false;
  headingEntering.value = false;
  headingNextIndex.value = null;
}

function advanceHeadingPhrase() {
  if (headingLeaving.value || headingNextIndex.value !== null) return;
  const next = (headingPhraseIndex.value + 1) % headingPhrases.length;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    headingPhraseIndex.value = next;
    return;
  }
  headingNextIndex.value = next;
  headingLeaving.value = false;
  headingEntering.value = false;
  nextTick(() => {
    window.requestAnimationFrame(() => {
      headingLeaving.value = true;
      headingEntering.value = true;
      headingSwapTimer = window.setTimeout(() => {
        headingPhraseIndex.value = next;
        headingNextIndex.value = null;
        headingLeaving.value = false;
        headingEntering.value = false;
        headingSwapTimer = null;
      }, 500);
    });
  });
}

watch(uploadRequest, () => {
  openUpload();
});

onMounted(() => {
  updateVisibleTestimonials();
  window.addEventListener("resize", updateVisibleTestimonials);
  startTestimonials();
  startAutoCompare();
  startHeadingCycle();

  if (route.query.upload) {
    openUpload();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateVisibleTestimonials);
  stopTestimonials();
  stopAutoCompare();
  stopHeadingCycle();
});
</script>

<template>
  <main id="top">
    <section class="mx-auto max-w-6xl px-4 pb-16 pt-12 text-center sm:px-6 lg:pt-16">
      <h1 class="hero-heading mx-auto max-w-4xl font-serif text-5xl leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
        <span>Upload a</span>
        <span class="phrase-window" aria-live="polite">
          <span class="phrase-sizer" aria-hidden="true">{{ headingSizer }}</span>
          <span class="phrase-clip">
            <span class="phrase-word" :class="{ 'is-leave': headingLeaving }">{{ headingPhrases[headingPhraseIndex] }}</span>
            <span
              v-if="headingNextIndex !== null"
              class="phrase-word is-incoming"
              :class="{ 'is-enter': headingEntering }"
            >{{ headingPhrases[headingNextIndex] }}</span>
          </span>
        </span>
      </h1>
      <p class="mx-auto mt-5 max-w-2xl text-xl leading-8 text-muted-foreground sm:text-2xl">
        Upload a picture of your space and preview a calmer, more considered interior.
      </p>

      <div class="mt-8 flex flex-col items-center">
        <label
          class="inline-flex h-14 cursor-pointer items-center justify-center rounded-full bg-primary px-8 text-lg font-medium text-primary-foreground shadow-soft transition hover:opacity-90"
          @dragenter.prevent="isDragging = true"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
        >
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="sr-only"
            @change="onFileChange"
          />
          {{ previewUrl ? "Replace space photo" : "Upload your space" }}
        </label>
        <p v-if="fileName" class="mt-3 text-base text-muted-foreground">{{ fileName }}</p>
        <p v-if="notice" class="mt-2 text-base text-primary">{{ notice }}</p>
      </div>

      <p class="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-lg text-foreground sm:text-xl">
        <span>⭐ 4.5 user rating</span>
        <span>🏠 200+ spaces transformed</span>
      </p>

      <div
        ref="slider"
        class="compare relative mx-auto mt-10 aspect-[4/5] w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-soft sm:aspect-[16/10] lg:aspect-[16/9]"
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
        <img
          src="/image/minimalist.avif"
          alt="Minimalist redesigned interior"
          class="absolute inset-0 h-full w-full object-cover"
          draggable="false"
        />
        <img
          :src="previewUrl || beforeImage"
          alt="Original room"
          class="absolute inset-0 h-full w-full object-cover"
          :style="{ clipPath: 'inset(0 ' + (100 - sliderPos) + '% 0 0)' }"
          draggable="false"
        />
        <span class="absolute left-4 top-4 rounded-full bg-card/90 px-3 py-1.5 text-base font-medium">Before</span>
        <span class="absolute right-4 top-4 rounded-full bg-primary px-3 py-1.5 text-base font-medium text-primary-foreground">
          After · Minimalist
        </span>
        <div
          class="compare-handle absolute inset-y-0 z-10 w-1 bg-white shadow-[0_0_0_1px_rgba(42,36,31,0.18)]"
          :style="{ left: sliderPos + '%' }"
        >
          <span class="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-lg shadow-soft">
            ↔
          </span>
        </div>
      </div>
    </section>

    <section class="border-y border-border/70 bg-card/60">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-5 text-lg text-muted-foreground sm:px-6">
        <span class="font-medium text-foreground">Made for</span>
        <span>Homeowners</span>
        <span>Renters</span>
        <span>Real estate</span>
        <span>Interior designers</span>
        <span>Stagers</span>
      </div>
    </section>

    <section id="features" class="scroll-mt-24 bg-[#f4f7fb] py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Features</p>
          <h2 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Everything you need to redesign a real room</h2>
        </div>
        <div class="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="feature in features"
            :key="feature.title"
            class="rounded-2xl bg-white p-6 shadow-[0_16px_40px_-24px_rgba(37,70,120,0.35)]"
          >
            <div class="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e7f0ff] text-[#3b82f6]">
              <svg v-if="feature.icon === 'upload'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 16V5m0 0l-4 4m4-4l4 4M5 19h14" />
              </svg>
              <svg v-else-if="feature.icon === 'styles'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 5h5v5H5V5zm9 0h5v5h-5V5zM5 14h5v5H5v-5zm9 0h5v5h-5v-5z" />
              </svg>
              <svg v-else-if="feature.icon === 'ai'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 3l1.2 3.6L17 8l-3.8 1.4L12 13l-1.2-3.6L7 8l3.8-1.4L12 3zm6 9l.7 2.1L21 15l-2.3.8L18 18l-.7-2.2L15 15l2.3-.9L18 12zM6 14l.6 1.8L8.5 16.5 6.6 17.2 6 19l-.6-1.8L3.5 16.5l1.9-.7L6 14z" />
              </svg>
              <svg v-else-if="feature.icon === 'layout'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 6h16v12H4V6zm5 0v12m6-12v12" />
              </svg>
              <svg v-else-if="feature.icon === 'tune'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 7h14M5 12h14M5 17h14M9 5v4m6 1v4m-4 1v4" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M7 11V8a5 5 0 0110 0v3m-11 0h12v9H6v-9z" />
              </svg>
            </div>
            <h3 class="text-2xl font-semibold tracking-tight text-foreground">{{ feature.title }}</h3>
            <p class="mt-2 text-lg leading-8 text-muted-foreground">{{ feature.copy }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="showcase" class="scroll-mt-24 bg-[#f4f7fb] pb-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="rounded-[1.6rem] bg-white px-4 py-8 shadow-[0_18px_50px_-28px_rgba(37,70,120,0.35)] sm:px-8">
          <div class="mb-4 hidden items-center justify-between px-2 text-lg font-medium md:flex">
            <p class="text-muted-foreground">Original <span aria-hidden="true">↓</span></p>
            <p class="text-[#3b82f6]">Result <span aria-hidden="true">↓</span></p>
          </div>
          <div class="grid items-center gap-4 md:grid-cols-[0.9fr_1.15fr_0.9fr]">
            <figure class="overflow-hidden rounded-2xl bg-[#f7f1e6]">
              <svg viewBox="0 0 420 280" class="aspect-[4/3] h-full w-full" role="img" aria-label="Original room sketch">
                <rect width="420" height="280" fill="#f7f1e6" />
                <g fill="none" stroke="#7d7468" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M28 236 L118 78 L302 78 L392 236 Z" />
                  <path d="M118 78 V236 M302 78 V236" />
                  <path d="M28 236 H392" />
                  <path d="M148 104 H196 V158 H148 Z" />
                  <path d="M156 112 H188 V150 H156 Z" />
                  <path d="M318 96 H372 V188 H318 Z" />
                  <path d="M328 96 V188 M340 96 V188 M352 96 V188 M364 96 V188" />
                  <path d="M328 118 H372 M328 142 H372 M328 166 H372" />
                  <path d="M214 168 H286 V214 H214 Z" />
                  <path d="M222 176 H278 M222 188 H278 M222 200 H278" />
                  <path d="M168 176 C168 160 180 150 196 150 C212 150 224 160 224 176 V206 H168 Z" />
                  <path d="M176 206 V222 M216 206 V222" />
                  <path d="M232 188 H258 V214 H232 Z" />
                  <path d="M86 188 H128 V214 H86 Z" />
                  <circle cx="107" cy="176" r="12" />
                  <path d="M96 214 V230 M118 214 V230" />
                </g>
              </svg>
            </figure>

            <div
              class="relative aspect-[4/3] overflow-hidden rounded-2xl bg-card"
              @mouseenter="pauseAutoCompare"
              @mouseleave="resumeAutoCompare"
            >
              <img
                :src="showcaseAfter"
                alt="Redesigned room"
                class="absolute inset-0 h-full w-full object-cover"
                draggable="false"
              />
              <img
                :src="showcaseBefore"
                alt="Original room photo"
                class="auto-wipe absolute inset-0 h-full w-full object-cover"
                :class="{ 'is-reset': autoResetting }"
                :style="{ clipPath: 'inset(0 0 0 ' + autoPos + '%)' }"
                draggable="false"
              />
              <div
                class="auto-handle absolute inset-y-0 z-10 w-0.5 bg-white"
                :class="{ 'is-reset': autoResetting }"
                :style="{ left: autoPos + '%' }"
              >
                <span class="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#3b82f6] shadow-md">
                  ↔
                </span>
              </div>
            </div>

            <figure class="overflow-hidden rounded-2xl">
              <img
                :src="showcaseResult"
                alt="Finished interior result"
                class="aspect-[4/3] h-full w-full object-cover"
              />
            </figure>
          </div>
        </div>
      </div>
    </section>

    <section id="reviews" class="scroll-mt-24 bg-card/50 py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="mx-auto max-w-3xl text-center">
          <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Testimonials</p>
          <h2 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Loved by people redesigning real rooms</h2>
          <p class="mt-3 text-xl text-muted-foreground">⭐ 4.5 average rating from homeowners, renters, and designers.</p>
        </div>

        <div
          class="relative mt-12 overflow-hidden"
          @mouseenter="pauseTestimonials"
          @mouseleave="resumeTestimonials"
        >
          <div
            ref="testimonialTrack"
            class="flex transition-transform duration-700 ease-out"
            :style="{ transform: 'translateX(-' + (testimonialIndex * (100 / visibleTestimonials)) + '%)' }"
          >
            <article
              v-for="item in loopedTestimonials"
              :key="item.key"
              class="shrink-0 px-2"
              :style="{ width: 100 / visibleTestimonials + '%' }"
            >
              <div class="flex h-full flex-col rounded-lg border border-border bg-card p-6 shadow-sm">
                <p class="text-xl tracking-[0.18em] text-primary" :aria-label="item.rating + ' star rating'">
                  <span v-for="star in 5" :key="star">{{ star <= item.rating ? "★" : "☆" }}</span>
                </p>
                <p class="mt-4 flex-1 text-lg leading-8 text-foreground">“{{ item.quote }}”</p>
                <div class="mt-6 flex items-center gap-3">
                  <span class="flex h-12 w-12 items-center justify-center rounded-full bg-secondary font-medium">{{ item.initials }}</span>
                  <div>
                    <p class="text-lg font-medium">{{ item.name }}</p>
                    <p class="text-base text-muted-foreground">{{ item.place }}</p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section id="how" class="scroll-mt-24 bg-[#f4f7fb] py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">How it works</p>
          <h2 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Redesign your space in three simple steps</h2>
        </div>
        <div class="mt-12 grid gap-5 md:grid-cols-3">
          <article
            v-for="step in steps"
            :key="step.title"
            class="overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_-24px_rgba(37,70,120,0.35)]"
          >
            <img :src="step.image" :alt="step.title" class="h-56 w-full bg-[#f7f8fb] object-contain p-3" />
            <div class="p-6">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#e7f0ff] text-lg font-semibold text-[#3b82f6]">{{ step.number }}</span>
              <h3 class="mt-4 text-2xl font-semibold tracking-tight">{{ step.title }}</h3>
              <p class="mt-2 text-lg leading-8 text-muted-foreground">{{ step.copy }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="compare" class="scroll-mt-24 py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="mx-auto max-w-3xl text-center">
          <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Compare</p>
          <h2 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">FeelGoodSpace vs. traditional interior design</h2>
          <p class="mt-3 text-xl text-muted-foreground">See the pros and cons of a fast AI preview and a full design service.</p>
        </div>
        <div class="mt-12 grid gap-5 lg:grid-cols-2">
          <article class="rounded-2xl border border-[#d7e6ff] bg-white p-6 shadow-[0_16px_40px_-24px_rgba(37,70,120,0.28)] sm:p-8">
            <h3 class="text-3xl font-semibold tracking-tight">FeelGoodSpace</h3>
            <p class="mt-6 text-base font-medium uppercase tracking-[0.16em] text-[#3b82f6]">Pros</p>
            <ul class="mt-3 space-y-3 text-lg leading-8">
              <li v-for="item in comparison.gogo.pros" :key="item" class="flex gap-3">
                <span class="mt-1 text-[#3b82f6]">+</span>
                <span>{{ item }}</span>
              </li>
            </ul>
            <p class="mt-6 text-base font-medium uppercase tracking-[0.16em] text-muted-foreground">Cons</p>
            <ul class="mt-3 space-y-3 text-lg leading-8 text-muted-foreground">
              <li v-for="item in comparison.gogo.cons" :key="item" class="flex gap-3">
                <span class="mt-1">−</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </article>
          <article class="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h3 class="text-3xl font-semibold tracking-tight">Traditional interior design</h3>
            <p class="mt-6 text-base font-medium uppercase tracking-[0.16em] text-accent">Pros</p>
            <ul class="mt-3 space-y-3 text-lg leading-8">
              <li v-for="item in comparison.traditional.pros" :key="item" class="flex gap-3">
                <span class="mt-1 text-accent">+</span>
                <span>{{ item }}</span>
              </li>
            </ul>
            <p class="mt-6 text-base font-medium uppercase tracking-[0.16em] text-muted-foreground">Cons</p>
            <ul class="mt-3 space-y-3 text-lg leading-8 text-muted-foreground">
              <li v-for="item in comparison.traditional.cons" :key="item" class="flex gap-3">
                <span class="mt-1">−</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section id="faq" class="mx-auto max-w-3xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div class="text-center">
        <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">FAQ</p>
        <h2 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Questions, answered simply</h2>
      </div>
      <div class="mt-10 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        <div v-for="(item, index) in faqs" :key="item.q">
          <button
            type="button"
            class="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-xl"
            :aria-expanded="openFaq === index ? 'true' : 'false'"
            @click="toggleFaq(index)"
          >
            <span class="font-medium">{{ item.q }}</span>
            <span class="text-2xl leading-none text-muted-foreground">{{ openFaq === index ? "−" : "+" }}</span>
          </button>
          <p v-if="openFaq === index" class="px-5 pb-5 text-lg leading-8 text-muted-foreground">{{ item.a }}</p>
        </div>
      </div>
    </section>

    <section id="designs" class="scroll-mt-24 border-t border-border/70 bg-card/50 px-4 py-20 sm:px-6">
      <div class="mx-auto max-w-6xl">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-base font-medium uppercase tracking-[0.18em] text-muted-foreground">Showcase</p>
          <h2 class="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Latest designs</h2>
          <p class="mt-4 text-lg leading-8 text-muted-foreground">
            Recent rooms redesigned from a single photo, shown in a mix of larger and smaller frames.
          </p>
        </div>
        <div class="design-mosaic mt-12">
          <figure
            v-for="design in latestDesigns"
            :key="design.title"
            class="group relative overflow-hidden rounded-2xl border border-border bg-muted"
            :class="design.span"
          >
            <img
              :src="design.image"
              :alt="design.title"
              class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-4 pb-3 pt-10 text-left text-white">
              <p class="text-base font-medium sm:text-lg">{{ design.title }}</p>
              <p class="text-sm text-white/80">{{ design.style }}</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="bg-[#2563eb] px-4 py-20 sm:px-6">
      <div class="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 class="font-serif text-4xl tracking-tight text-white sm:text-5xl">Start designing your space</h2>
          <p class="mt-3 max-w-xl text-lg text-white/85">
            Upload a room photo, pick a style, and see a more finished version of the place you already live in.
          </p>
        </div>
        <a
          href="#top"
          class="inline-flex h-12 items-center rounded-md bg-white px-6 text-lg font-medium text-[#2563eb] transition hover:bg-white/90"
          @click.prevent="scrollToTop"
        >
          Design this space
        </a>
      </div>
    </section>
  </main>
</template>
