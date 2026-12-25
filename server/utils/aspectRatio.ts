export const GROK_ASPECT_RATIOS = [
  "1:1",
  "4:3",
  "3:4",
  "3:2",
  "2:3",
  "16:9",
  "9:16",
  "2:1",
  "1:2",
  "21:9",
  "5:2",
  "19.5:9",
  "9:19.5",
  "20:9",
  "9:20",
] as const;

export type GrokAspectRatio = (typeof GROK_ASPECT_RATIOS)[number];

function ratioValue(label: GrokAspectRatio) {
  const [width, height] = label.split(":").map(Number);
  return width / height;
}

export function closestAspectRatio(width: number, height: number): GrokAspectRatio {
  const target = Math.log(width / height);
  let best: GrokAspectRatio = "1:1";
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const label of GROK_ASPECT_RATIOS) {
    const distance = Math.abs(target - Math.log(ratioValue(label)));
    if (distance < bestDistance) {
      best = label;
      bestDistance = distance;
    }
  }

  return best;
}
