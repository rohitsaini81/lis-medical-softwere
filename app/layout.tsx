import type { Metadata } from "next";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "LabFlow — Laboratory Information System",
  description:
    "Cloud-based Laboratory Information System for independent pathology laboratories and diagnostic centres.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-foreground font-sans antialiased">
        <TooltipProvider>
          <ToastProvider>{children}</ToastProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
