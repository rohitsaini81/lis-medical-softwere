import type { Metadata } from "next";

import { CreateTestOrderView } from "@/components/laboratory";

export const metadata: Metadata = {
  title: "Create Test Order — LabFlow",
  description:
    "Create a new laboratory test order for an existing or newly registered patient.",
};

export default function CreateTestOrderPage() {
  return <CreateTestOrderView />;
}
