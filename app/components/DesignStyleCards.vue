<script setup>
defineProps({
  selectedStyle: {
    type: String,
    default: "",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["select"]);
</script>

<template>
  <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <button
      v-for="style in DESIGN_STYLES"
      :key="style.name"
      type="button"
      class="flex items-start gap-3 rounded-2xl border bg-card p-4 text-left shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
      :class="selectedStyle === style.name ? 'border-primary ring-2 ring-primary/25' : 'border-border hover:border-primary/40'"
      :aria-pressed="selectedStyle === style.name ? 'true' : 'false'"
      :disabled="disabled"
      @click="emit('select', style.name)"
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
</template>
