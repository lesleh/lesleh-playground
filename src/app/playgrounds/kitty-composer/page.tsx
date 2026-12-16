import { KittyComposer } from "./_components/KittyComposer";
import type { Metadata } from "next";

const description =
  "A TikTok video for Kitty, my Mac app with cats in the Dock, drawn live in the browser from its composition. Scrub it, turn layers off and move the camera.";

export const metadata: Metadata = {
  title: "Kitty Composer | Playground",
  description,
  openGraph: { title: "Kitty Composer", description },
};

export default function KittyComposerPage() {
  return <KittyComposer video="coats" />;
}
