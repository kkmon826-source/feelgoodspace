<script setup>
const route = useRoute();
const credits = useAccountCredits();
const { logout } = await useAuth();
const menuOpen = ref(false);

const menuItems = [
  { to: "/dashboard", label: "Past Projects" },
  { to: "/dashboard/new", label: "New Project" },
  { to: "/dashboard/settings", label: "Payments & Settings" },
];

function isActive(path) {
  if (path === "/dashboard") {
    return route.path === "/dashboard" || route.path.startsWith("/dashboard/projects/");
  }
  return route.path === path;
}

async function signOut() {
  menuOpen.value = false;
  await logout();
  await navigateTo("/login");
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  },
);
</script>

<template>
  <div class="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]">
    <div class="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:hidden">
      <NuxtLink to="/dashboard" class="flex items-center gap-2.5">
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">F</span>
        <span class="font-serif text-2xl tracking-tight">FeelGoodSpace</span>
      </NuxtLink>
      <button
        type="button"
        class="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-background"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        :aria-label="menuOpen ? 'Close dashboard menu' : 'Open dashboard menu'"
        @click="menuOpen = !menuOpen"
      >
        <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <aside
      class="border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-r"
      :class="menuOpen ? 'block border-b' : 'hidden lg:flex'"
    >
      <div class="flex h-full flex-col px-5 py-6">
        <NuxtLink to="/dashboard" class="hidden items-center gap-2.5 lg:flex">
          <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">F</span>
          <span class="font-serif text-2xl tracking-tight">FeelGoodSpace</span>
        </NuxtLink>

        <div class="mt-0 rounded-[1.2rem] border border-border bg-background px-4 py-4 lg:mt-8">
          <p class="text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">Credits left</p>
          <p class="mt-2 flex items-center gap-2 font-serif text-3xl tracking-tight">
            <span class="flex h-8 w-8 items-center justify-center" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" fill="#F5C518" />
                <circle cx="12" cy="12" r="6.2" fill="none" stroke="#E0AE00" stroke-width="1.6" />
                <circle cx="12" cy="12" r="2.2" fill="#E0AE00" />
              </svg>
            </span>
            {{ credits }}
          </p>
        </div>

        <nav class="mt-6 flex flex-1 flex-col gap-1" aria-label="Dashboard">
          <NuxtLink
            v-for="item in menuItems"
            :key="item.to"
            :to="item.to"
            class="rounded-xl px-4 py-3 text-base font-medium transition"
            :class="isActive(item.to) ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary'"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <button
          type="button"
          class="mt-6 inline-flex h-12 items-center justify-center rounded-md border border-border bg-background px-4 text-base font-medium transition hover:bg-secondary"
          @click="signOut"
        >
          Sign out
        </button>
      </div>
    </aside>

    <div class="min-w-0">
      <slot />
    </div>
  </div>
</template>
