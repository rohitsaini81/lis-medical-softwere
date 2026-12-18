import Link from "next/link";
import { Layers, Palette } from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
} from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout/page-container";
import { buildBreadcrumbsForPath, findNavMatch } from "@/config/navigation";

export interface PlaceholderPageProps {
  pathname: string;
  title?: string;
  description?: string;
}

export function PlaceholderPage({
  pathname,
  title,
  description,
}: PlaceholderPageProps) {
  const { group, item } = findNavMatch(pathname);
  const resolvedTitle = title ?? item?.label ?? "Module Placeholder";
  const resolvedDescription =
    description ??
    item?.description ??
    "This module route is registered in the LabFlow application shell.";
  const phaseLabel = item?.phaseLabel ?? "Upcoming Phase";
  const breadcrumbs = buildBreadcrumbsForPath(pathname);

  return (
    <PageContainer>
      <PageHeader
        title={resolvedTitle}
        description={resolvedDescription}
        breadcrumbs={breadcrumbs}
        badge={
          <Badge variant="primary" size="sm">
            {phaseLabel}
          </Badge>
        }
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/design-system">
              <Palette aria-hidden="true" />
              Design System
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{resolvedTitle} Workspace</CardTitle>
            <CardDescription>
              {group ? `${group.label} module` : "Application module"} · Route{" "}
              <code className="font-mono text-2xs text-foreground">{pathname}</code>
            </CardDescription>
          </div>
          <Badge variant="neutral" dot>
            Shell Ready
          </Badge>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<Layers aria-hidden="true" />}
            title={`${resolvedTitle} will be implemented in ${phaseLabel}`}
            description="Phase 2 provides the verified navigation, breadcrumbs, responsive container, and page header structure for this route."
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
