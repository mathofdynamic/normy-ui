import type { Metadata } from "next";
import { Onboarding } from "@/components/studio/onboarding";

export const metadata: Metadata = { title: "New library — Normy Studio" };

export default function NewLibrary() {
  return <Onboarding />;
}
