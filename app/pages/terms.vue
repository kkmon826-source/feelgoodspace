<script setup>
useHead({
  title: "Terms — FeelGoodSpace",
});

const sections = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      "This page is a layout preview for the FeelGoodSpace terms. Final wording will be added later.",
      "The studio lets you upload a room photo, choose a style, and preview a redesigned version of that same space.",
    ],
  },
  {
    id: "using-the-studio",
    title: "Using the studio",
    paragraphs: [
      "Placeholder section for how the preview may be used, who it is for, and what a generated room image represents.",
      "A render is meant as a visual guide for ideas, colors, and furniture direction.",
    ],
  },
  {
    id: "your-photos",
    title: "Your photos",
    paragraphs: [
      "Placeholder section for upload rules. Use only photos you have the right to share.",
      "Clear, well-lit photos of the full room work best for a preview.",
    ],
  },
  {
    id: "results",
    title: "Results",
    paragraphs: [
      "Placeholder section for what a generated design is, and is not. You still choose, buy, and install any real furniture or finishes.",
      "The result depends on the photo you upload and the style you select.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    paragraphs: [
      "Placeholder section for updates to these terms. The date at the top of this page will change when the final copy is published.",
    ],
  },
];
</script>

<template>
  <LegalDocument
    title="Terms"
    intro="These sections show the terms page layout. The final legal text will replace this preview copy."
    :sections="sections"
  />
</template>
