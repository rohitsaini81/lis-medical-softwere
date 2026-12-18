import type { Metadata } from "next";

import { DesignSystemShowcase } from "@/components/design-system/showcase";

export const metadata: Metadata = {
  title: "UI Component Showcase — LabFlow",
  description:
    "Interactive preview of LabFlow's reusable UI component library and design system.",
};

export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
