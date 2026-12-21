import type { Metadata } from "next";
import TourRoot from "@/components/tour/TourRoot";

export const metadata: Metadata = {
  title: "Redshift Tour — Farrukh's Portfolio",
  description: "Scroll to fly across Farrukh's portfolio spaceport.",
};

export default function TourPage() {
  return <TourRoot />;
}
