import { createOgImage } from "../_og/createOgImage";

export const runtime = "edge";
export const alt = "Albers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default createOgImage(
  "Albers",
  "Colour interaction after Josef Albers. Make one colour look like two, and two look like one.",
);
