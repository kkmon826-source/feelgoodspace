export const DESIGN_STYLES = [
  "Minimalist",
  "Scandinavian",
  "Japandi",
  "Modern",
  "Coastal",
  "Mid-century",
  "Bohemian",
  "Luxury",
] as const;

export type DesignStyle = (typeof DESIGN_STYLES)[number];

export function isDesignStyle(value: string): value is DesignStyle {
  return (DESIGN_STYLES as readonly string[]).includes(value);
}

export function stylePrompt(style: DesignStyle) {
  return [
    `Photorealistic interior photograph of this same room redesigned in a ${style} style.`,
    "Keep the exact camera angle, framing, architecture, windows, doors, and room layout.",
    "Replace furniture, finishes, lighting, and decor so the space feels calm, cohesive, and realistic.",
    "Do not change the walls, ceiling height, or window positions. Do not add people or text.",
  ].join(" ");
}

export function refinePrompt(style: string, instruction: string) {
  return [
    `Photorealistic interior photograph of this same ${style} room.`,
    "Keep the exact camera angle, framing, architecture, windows, doors, and room layout.",
    `Apply this fine-tune instruction: ${instruction}`,
    "Keep everything else as close as possible to the current image.",
    "Do not add people or text.",
  ].join(" ");
}
