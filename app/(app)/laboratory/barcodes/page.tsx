import type { Metadata } from "next";
import { BarcodeManagementView } from "@/components/laboratory";

export const metadata: Metadata = { title: "Barcode Management — LabFlow", description: "Generate and print specimen labels." };
export default function BarcodeManagementPage() { return <BarcodeManagementView />; }
