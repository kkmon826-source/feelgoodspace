<script setup>
const route = useRoute();
const { mobileOpen, goToSection, goHome } = useSiteNavigation();
const uploadRequest = useUploadRequest();
const { user, isLoggedIn, logout } = await useAuth();

const navItems = [
  { hash: "#features", label: "Features" },
  { hash: "#how", label: "How it works" },
  { hash: "#reviews", label: "Reviews" },
  { hash: "#faq", label: "FAQ" },
];

async function openUpload() {
  mobileOpen.value = false;

  if (route.path !== "/") {
    await navigateTo({ path: "/", query: { upload: "1" } });
    return;
  }

  uploadRequest.value += 1;
}

async function onLogout() {
  mobileOpen.value = false;
  await logout();
  await navigateTo("/login");
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
    <div class="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
      <a href="/" class="flex items-center gap-2.5" @click.prevent="goHome">
        <span
          class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground"
          aria-hidden="true"
        >F</span>
        <span class="font-serif text-2xl tracking-tight">FeelGoodSpace</span>
      </a>

      <nav class="hidden items-center gap-7 text-base text-muted-foreground md:flex">
        <a
          v-for="item in navItems"
          :key="item.hash"
          :href="'/' + item.hash"
          class="transition hover:text-foreground"
          @click.prevent="goToSection(item.hash)"
        >{{ item.label }}</a>
      </nav>

      <div class="hidden items-center gap-2 md:flex">
        <template v-if="isLoggedIn">
          <span class="max-w-[12rem] truncate px-2 text-base text-muted-foreground">{{ user?.email }}</span>
          <NuxtLink
            to="/dashboard"
            class="inline-flex h-11 items-center rounded-md px-4 text-base font-medium text-foreground transition hover:bg-secondary"
          >
            Dashboard
          </NuxtLink>
          <button
            type="button"
            class="inline-flex h-11 items-center rounded-md px-4 text-base font-medium text-foreground transition hover:bg-secondary"
            @click="onLogout"
          >
            Log out
          </button>
        </template>
        <template v-else>
          <NuxtLink
            to="/login"
            class="inline-flex h-11 items-center rounded-md px-4 text-base font-medium text-foreground transition hover:bg-secondary"
          >
            Log in
          </NuxtLink>
          <button
            type="button"
            class="inline-flex h-11 items-center rounded-md bg-primary px-5 text-base font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
            @click="openUpload"
          >
            Upload photo
          </button>
        </template>
      </div>

      <button
        type="button"
        class="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-card md:hidden"
        :aria-expanded="mobileOpen ? 'true' : 'false'"
        :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
        @click="mobileOpen = !mobileOpen"
      >
        <span class="sr-only">Menu</span>
        <svg v-if="!mobileOpen" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <div v-if="mobileOpen" class="border-t border-border bg-card px-4 py-4 md:hidden">
      <nav class="flex flex-col gap-3 text-base">
        <a
          v-for="item in navItems"
          :key="item.hash"
          :href="'/' + item.hash"
          class="rounded-md px-2 py-2 hover:bg-secondary"
          @click.prevent="goToSection(item.hash)"
        >{{ item.label }}</a>
        <template v-if="isLoggedIn">
          <p class="px-2 py-2 text-muted-foreground">{{ user?.email }}</p>
          <NuxtLink to="/dashboard" class="rounded-md px-2 py-2 hover:bg-secondary">Dashboard</NuxtLink>
          <button
            type="button"
            class="rounded-md px-2 py-2 text-left hover:bg-secondary"
            @click="onLogout"
          >
            Log out
          </button>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="rounded-md px-2 py-2 hover:bg-secondary">Log in</NuxtLink>
          <button
            type="button"
            class="inline-flex h-12 items-center justify-center rounded-md bg-primary px-4 text-base font-medium text-primary-foreground"
            @click="openUpload"
          >
            Upload photo
          </button>
        </template>
      </nav>
    </div>
  </header>
</template>
