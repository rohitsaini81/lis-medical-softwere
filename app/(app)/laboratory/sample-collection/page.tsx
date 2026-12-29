import type { Metadata } from "next";

import { SampleCollectionView } from "@/components/laboratory";

export const metadata: Metadata = {
  title: "Sample Collection — LabFlow",
  description:
    "Manage specimen collection, container requirements, and phlebotomy workflows for confirmed orders.",
};

export default function SampleCollectionPage() {
  return <SampleCollectionView />;
}
