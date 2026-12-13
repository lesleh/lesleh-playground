import type { Metadata } from "next";
import { Assimilation } from "../_components/Assimilation";

const description =
  "Bezold and Munker–White: when a colour takes on its neighbours instead of pushing away from them.";

export const metadata: Metadata = {
  title: "Bezold & White | Albers | Playground",
  description,
  openGraph: { title: "Bezold & White", description },
};

export default function AssimilationPage() {
  return <Assimilation />;
}
