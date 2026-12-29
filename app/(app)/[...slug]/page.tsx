import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { NAVIGATION_GROUPS, findNavMatch } from "@/config/navigation";

interface ModulePlaceholderRouteProps {
  params: Promise<{ slug: string[] }>;
}

const IMPLEMENTED_MODULE_ROUTES = new Set([
  "/",
  "/patients",
  "/laboratory/test-catalogue",
  "/laboratory/test-orders",
  "/laboratory/sample-collection",
  "/laboratory/barcodes",
]);

export function generateStaticParams() {
  return NAVIGATION_GROUPS.flatMap((group) => group.items)
    .filter((item) => !IMPLEMENTED_MODULE_ROUTES.has(item.href))
    .map((item) => ({
      slug: item.href.replace(/^\//, "").split("/"),
    }));
}

export async function generateMetadata({
  params,
}: ModulePlaceholderRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const pathname = `/${slug.join("/")}`;
  const { item } = findNavMatch(pathname);
  return {
    title: item ? `${item.label} — LabFlow` : "Page Not Found — LabFlow",
  };
}

export default async function ModulePlaceholderRoute({
  params,
}: ModulePlaceholderRouteProps) {
  const { slug } = await params;
  const pathname = `/${slug.join("/")}`;
  const { item } = findNavMatch(pathname);

  if (!item) {
    notFound();
  }

  return <PlaceholderPage pathname={pathname} />;
}
