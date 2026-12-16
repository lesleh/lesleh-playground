import { createOgImage } from "../_og/createOgImage";

export const runtime = "edge";
export const alt = "Kitty Composer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage(
  "Kitty Composer",
  "A TikTok video of pixel-art cats, drawn live in the browser from its composition.",
);
