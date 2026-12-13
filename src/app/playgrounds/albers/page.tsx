import type { Metadata } from "next";
import { Albers } from "./_components/Albers";

const description =
  "Colour interaction after Josef Albers. Make one colour look like two, and two colours look like one.";

export const metadata: Metadata = {
  title: "Albers | Playground",
  description,
  openGraph: { title: "Albers", description },
};

export default function AlbersPage() {
  return <Albers />;
}
