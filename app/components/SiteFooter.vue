<script setup>
const { goToSection, goHome } = useSiteNavigation();

const sectionLinks = [
  { hash: "#features", label: "Features" },
  { hash: "#how", label: "How it works" },
  { hash: "#compare", label: "Compare" },
  { hash: "#reviews", label: "Reviews" },
  { hash: "#designs", label: "Latest designs" },
  { hash: "#faq", label: "FAQ" },
];
</script>

<template>
  <footer class="border-t border-border bg-foreground text-background">
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
      <div>
        <a href="/" class="font-serif text-2xl" @click.prevent="goHome">FeelGoodSpace</a>
        <p class="mt-2 max-w-sm text-lg text-background/70">
          AI interior design from a photo of your own space.
        </p>
      </div>
      <div class="flex flex-wrap gap-x-8 gap-y-3 text-lg text-background/80">
        <a
          v-for="item in sectionLinks"
          :key="item.hash"
          :href="'/' + item.hash"
          class="hover:text-background"
          @click.prevent="goToSection(item.hash)"
        >{{ item.label }}</a>
        <NuxtLink to="/policy" class="hover:text-background">Policy</NuxtLink>
        <NuxtLink to="/terms" class="hover:text-background">Terms</NuxtLink>
        <NuxtLink to="/contact" class="hover:text-background">Contact</NuxtLink>
      </div>
    </div>
    <div class="border-t border-background/10">
      <p class="mx-auto max-w-6xl px-4 py-4 text-base text-background/60 sm:px-6">© 2026 FeelGoodSpace</p>
    </div>
  </footer>
</template>
