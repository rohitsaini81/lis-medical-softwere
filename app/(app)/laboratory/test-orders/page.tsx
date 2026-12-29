import type { Metadata } from "next";

import { TestOrdersList } from "@/components/laboratory";

export const metadata: Metadata = {
  title: "Test Orders — LabFlow",
  description:
    "Manage patient diagnostic test requisitions, discounts, payment statuses, and order confirmations.",
};

export default function TestOrdersPage() {
  return <TestOrdersList />;
}
