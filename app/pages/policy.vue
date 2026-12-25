<script setup>
useHead({
  title: "Privacy Policy — FeelGoodSpace",
});

const sections = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      "This page is a layout preview for the FeelGoodSpace privacy policy. Final wording will be added later.",
      "The studio is built so you can preview a redesign without giving up control of your photos.",
    ],
  },
  {
    id: "photos",
    title: "Photos and designs",
    paragraphs: [
      "Placeholder section for how uploaded photos and generated images are handled.",
      "In this studio preview, photos stay on your device and are not sent to a server from these pages.",
    ],
  },
  {
    id: "use",
    title: "How information is used",
    paragraphs: [
      "Placeholder section for what the product uses photos for: generating a visual preview of the same room.",
      "Your uploaded photos and generated images stay private, and they are not used to train AI models.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing",
    paragraphs: [
      "Placeholder section for whether photos or account details are shared with other services.",
    ],
  },
  {
    id: "choices",
    title: "Your choices",
    paragraphs: [
      "Placeholder section for questions, access, or deletion requests. Use the contact page when that flow is ready.",
    ],
  },
];
</script>

<template>
  <LegalDocument
    title="Privacy Policy"
    intro="These sections show the policy page layout. The final privacy text will replace this preview copy."
    :sections="sections"
  />
</template>
