import type { Metadata } from "next";

import { TestCatalogueList } from "@/components/laboratory";

export const metadata: Metadata = {
  title: "Test Catalogue — LabFlow",
  description:
    "Configure laboratory tests, specimen requirements, pricing, turnaround times, and reference parameters.",
};

export default function TestCataloguePage() {
  return <TestCatalogueList />;
}
