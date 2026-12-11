import type { Metadata } from "next";
import { Workspace } from "@/components/studio/workspace";

export const metadata: Metadata = { title: "Libraries — Normy Studio" };

export default function StudioHome() {
  return <Workspace />;
}
