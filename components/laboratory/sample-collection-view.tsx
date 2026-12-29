"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  RotateCcw,
  Search,
  ScanBarcode,
  TestTube2,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardSkeleton,
  EmptyState,
  Input,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SortableTableHead,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  useToast,
  type SortDirection,
} from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout";
import {
  MOCK_TODAY_ISO,
  daysSinceMockToday,
  formatDisplayDate,
} from "@/data/mock-patients";
import { usePatients } from "@/components/patients/patient-store";
import { useSpecimens } from "@/components/laboratory/specimen-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";
import { OrderCollectionDialog } from "@/components/laboratory/order-collection-dialog";
import { ORDER_COLLECTION_SUMMARY_BADGE } from "@/components/laboratory/specimen-details-dialog";
import { deriveOrderCollectionStatus } from "@/lib/specimen-validation";
import type { OrderCollectionSummaryStatus } from "@/types/specimen";
import type { LabSpecimen } from "@/types/specimen";
import { SpecimenLabel, type LabelSize } from "@/components/laboratory/barcode-label";

type DateFilter = "all" | "today" | "7d" | "30d";
type CollectionStatusFilter = "all" | OrderCollectionSummaryStatus;
type CollectionSortField = "orderId" | "patientId" | "patientName" | "orderDate";

export function SampleCollectionView() {
  const { toast } = useToast();
  const { getPatientById } = usePatients();
  const { orders } = useTestOrders();
  const { specimens, getSpecimensByOrderId, generateBarcode } = useSpecimens();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] =
    React.useState<CollectionStatusFilter>("all");
  const [specimenFilter, setSpecimenFilter] = React.useState("all");
  const [dateFilter, setDateFilter] = React.useState<DateFilter>("all");
  const [sortField, setSortField] =
    React.useState<CollectionSortField>("orderDate");
  const [sortDir, setSortDir] = React.useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);
  const [barcodePreview, setBarcodePreview] = React.useState<LabSpecimen | null>(null);
  const [barcodeSize, setBarcodeSize] = React.useState<LabelSize>("50x30");

  const [activeOrderId, setActiveOrderId] = React.useState<string | null>(null);
  const pageSize = 6;

  // Only Confirmed orders require specimen collection
  const confirmedRows = React.useMemo(() => {
    return orders
      .filter((order) => order.orderStatus === "Confirmed")
      .map((order) => {
        const patient = getPatientById(order.patientId);
        const orderSpecimens = getSpecimensByOrderId(order.orderId);
        const collectionStatus = deriveOrderCollectionStatus(orderSpecimens);
        return {
          order,
          patientName: patient?.fullName ?? "Unknown Patient",
          orderSpecimens,
          collectionStatus,
        };
      });
  }, [orders, getPatientById, getSpecimensByOrderId]);

  const activeOrder = React.useMemo(
    () =>
      confirmedRows.find((r) => r.order.orderId === activeOrderId)?.order ?? null,
    [confirmedRows, activeOrderId]
  );

  // Summary card counts
  const summaryCounts = React.useMemo(() => {
    const awaiting = confirmedRows.filter(
      (r) => r.collectionStatus === "Pending"
    ).length;
    const inProgress = confirmedRows.filter(
      (r) => r.collectionStatus === "In Progress"
    ).length;
    const collectedToday = specimens.filter(
      (s) => s.status === "Collected" && s.collectionDate === MOCK_TODAY_ISO
    ).length;
    const recollectionRequired = specimens.filter(
      (s) => s.status === "Recollection Required" || s.status === "Rejected"
    ).length;

    return { awaiting, inProgress, collectedToday, recollectionRequired };
  }, [confirmedRows, specimens]);

  const availableSpecimenTypes = React.useMemo(() => {
    const set = new Set<string>();
    for (const row of confirmedRows) {
      for (const spc of row.orderSpecimens) {
        set.add(spc.specimenType);
      }
    }
    return Array.from(set).sort();
  }, [confirmedRows]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    specimenFilter !== "all" ||
    dateFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSpecimenFilter("all");
    setDateFilter("all");
    setCurrentPage(1);
  };

  const handleSort = (field: CollectionSortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else {
      setSortDir((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
    }
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        tone: "info",
        title: "Sample collection queue refreshed",
        description: `Synchronized ${confirmedRows.length} confirmed orders.`,
      });
    }, 500);
  };

  const filteredRows = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = confirmedRows.filter(
      ({ order, patientName, orderSpecimens, collectionStatus }) => {
        const matchesSearch =
          !q ||
          order.orderId.toLowerCase().includes(q) ||
          order.patientId.toLowerCase().includes(q) ||
          patientName.toLowerCase().includes(q);

        const matchesStatus =
          statusFilter === "all" || collectionStatus === statusFilter;

        const matchesSpecimen =
          specimenFilter === "all" ||
          orderSpecimens.some((s) => s.specimenType === specimenFilter);

        let matchesDate = true;
        if (dateFilter !== "all") {
          const diff = daysSinceMockToday(order.orderDate);
          if (dateFilter === "today") matchesDate = diff === 0;
          if (dateFilter === "7d") matchesDate = diff >= 0 && diff <= 7;
          if (dateFilter === "30d") matchesDate = diff >= 0 && diff <= 30;
        }

        return matchesSearch && matchesStatus && matchesSpecimen && matchesDate;
      }
    );

    if (!sortDir) return list;

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "patientName") {
        cmp = a.patientName.localeCompare(b.patientName);
      } else {
        cmp = a.order[sortField].localeCompare(b.order[sortField]);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [
    confirmedRows,
    searchQuery,
    statusFilter,
    specimenFilter,
    dateFilter,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <PageContainer>
      <PageHeader
        title="Sample Collection"
        description="Manage phlebotomy and specimen collection for confirmed laboratory test orders."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Laboratory" },
          { label: "Sample Collection" },
        ]}
        badge={
          <Badge variant="primary" size="sm" className="tabular-nums">
            {confirmedRows.length} confirmed orders
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            loading={isLoading}
            loadingText="Refreshing..."
            onClick={handleRefresh}
          >
            {!isLoading && <RefreshCw aria-hidden="true" />}
            Refresh
          </Button>
        }
      />

      {/* Summary Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Awaiting Collection",
              value: summaryCounts.awaiting,
              sub: "Confirmed orders with pending draws",
              icon: Clock,
              tone: "bg-warning-bg text-warning-text border-warning-border",
            },
            {
              label: "Collection In Progress",
              value: summaryCounts.inProgress,
              sub: "Partially collected multi-tube orders",
              icon: TestTube2,
              tone: "bg-info-bg text-info-text border-info-border",
            },
            {
              label: "Collected Today",
              value: summaryCounts.collectedToday,
              sub: "Specimens drawn on 18 Dec 2026",
              icon: CheckCircle2,
              tone: "bg-success-bg text-success-text border-success-border",
            },
            {
              label: "Recollection Required",
              value: summaryCounts.recollectionRequired,
              sub: "Rejected or flagged specimens",
              icon: RotateCcw,
              tone: "bg-danger-bg text-danger-text border-danger-border",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      {stat.label}
                    </p>
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-sm border",
                        stat.tone
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-foreground tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-2xs text-subtle-foreground">{stat.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Orders Queue Table */}
      <Card>
        <CardHeader className="flex-col items-stretch gap-3">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="w-full sm:w-64">
                <Input
                  size="sm"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search Order ID, Patient ID, or Name..."
                  leftAdornment={<Search aria-hidden="true" />}
                  aria-label="Search sample collection queue"
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v as CollectionStatusFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-44"
                  aria-label="Filter by collection status"
                >
                  <SelectValue placeholder="Collection Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Collection Statuses</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Collected">Collected</SelectItem>
                  <SelectItem value="Recollection Required">
                    Recollection Required
                  </SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={specimenFilter}
                onValueChange={(v) => {
                  setSpecimenFilter(v);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-44"
                  aria-label="Filter by specimen type"
                >
                  <SelectValue placeholder="Specimen Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specimen Types</SelectItem>
                  {availableSpecimenTypes.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={dateFilter}
                onValueChange={(v) => {
                  setDateFilter(v as DateFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-36"
                  aria-label="Filter by order date range"
                >
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button size="sm" variant="ghost" onClick={clearFilters}>
                  <X aria-hidden="true" />
                  Clear
                </Button>
              )}
            </div>

            <span className="text-xs text-muted-foreground tabular-nums">
              {filteredRows.length} matching{" "}
              {filteredRows.length === 1 ? "order" : "orders"}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <TableSkeleton rows={6} columns={8} />
          ) : pagedRows.length === 0 ? (
            <EmptyState
              icon={<TestTube2 aria-hidden="true" />}
              title="No sample collection orders found"
              description="No confirmed orders matched your current search or filter criteria."
              action={
                hasActiveFilters ? (
                  <Button size="sm" variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <Table density="default">
              <TableHeader>
                <TableRow>
                  <SortableTableHead
                    sortDirection={sortField === "orderId" ? sortDir : null}
                    onSort={() => handleSort("orderId")}
                  >
                    Order ID
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "patientId" ? sortDir : null}
                    onSort={() => handleSort("patientId")}
                  >
                    Patient ID
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "patientName" ? sortDir : null}
                    onSort={() => handleSort("patientName")}
                  >
                    Patient Name
                  </SortableTableHead>
                  <TableHead>Ordered Tests</TableHead>
                  <TableHead>Required Specimen</TableHead>
                  <TableHead>Collection Status</TableHead>
                  <SortableTableHead
                    sortDirection={sortField === "orderDate" ? sortDir : null}
                    onSort={() => handleSort("orderDate")}
                  >
                    Order Date
                  </SortableTableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedRows.map(
                  ({ order, patientName, orderSpecimens, collectionStatus }) => {
                    const firstTest = order.orderedTests[0];
                    const extraTests = order.orderedTests.length - 1;
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setActiveOrderId(order.orderId)}
                            className="rounded-xs hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                          >
                            {order.orderId}
                          </button>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-foreground-secondary whitespace-nowrap">
                          <Link
                            href={`/patients/${encodeURIComponent(order.patientId)}`}
                            className="hover:text-primary hover:underline rounded-xs"
                          >
                            {order.patientId}
                          </Link>
                        </TableCell>
                        <TableCell className="font-medium text-foreground whitespace-nowrap">
                          {patientName}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 max-w-[220px]">
                            <span className="truncate text-sm text-foreground-secondary">
                              {firstTest?.testName ?? "—"}
                            </span>
                            {extraTests > 0 && (
                              <Badge variant="outline" size="sm" className="shrink-0">
                                +{extraTests}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex max-w-[300px] flex-col gap-2">
                            {orderSpecimens.map((spc) => (
                              <div key={spc.id} className="rounded border p-2 text-left">
                                <Badge variant="outline" size="sm" className="whitespace-nowrap">
                                  {spc.specimenType}{spc.linkedTestIds.length > 1 ? ` (${spc.linkedTestIds.length} tests)` : ""}
                                </Badge>
                                <div className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
                                  Barcode: {spc.barcodeValue ?? "—"}
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                  <Badge size="sm" dot variant={spc.barcodePrintedAt ? "success" : spc.barcodeValue ? "info" : "warning"}>
                                    {spc.barcodePrintedAt ? "Printed" : spc.barcodeValue ? "Generated" : "Not Generated"}
                                  </Badge>
                                  <Button size="sm" variant="ghost" onClick={() => {
                                    if (!spc.barcodeValue) generateBarcode(spc.id);
                                    setBarcodePreview({ ...spc, barcodeValue: spc.barcodeValue ?? `LF${spc.specimenId.replace(/[^A-Z0-9]/gi, "")}` });
                                  }}>
                                    <ScanBarcode aria-hidden="true" />{spc.barcodeValue ? "Preview label" : "Generate & preview"}
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={ORDER_COLLECTION_SUMMARY_BADGE[collectionStatus]}
                            size="sm"
                            dot
                          >
                            {collectionStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                          {formatDisplayDate(order.orderDate)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={
                              collectionStatus === "Collected"
                                ? "outline"
                                : "primary"
                            }
                            onClick={() => setActiveOrderId(order.orderId)}
                          >
                            <TestTube2 aria-hidden="true" />
                            {collectionStatus === "Collected"
                              ? "View Specimens"
                              : "Collect"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  }
                )}
              </TableBody>
            </Table>
          )}

          {!isLoading && filteredRows.length > 0 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredRows.length}
              pageSize={pageSize}
              itemLabel="orders"
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <OrderCollectionDialog
        order={activeOrder}
        onOpenChange={(open) => !open && setActiveOrderId(null)}
      />
      {barcodePreview && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Specimen barcode preview">
          <div className="w-full max-w-lg space-y-3 rounded-lg bg-background p-5">
            <div className="flex items-center justify-between"><h2 className="font-semibold">Barcode preview · {barcodePreview.specimenId}</h2><Button size="sm" variant="ghost" onClick={() => setBarcodePreview(null)}>Close</Button></div>
            <Select value={barcodeSize} onValueChange={(value) => setBarcodeSize(value as LabelSize)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="50x25">50 × 25 mm</SelectItem><SelectItem value="50x30">50 × 30 mm</SelectItem><SelectItem value="60x40">60 × 40 mm</SelectItem></SelectContent></Select>
            <SpecimenLabel specimen={barcodePreview} size={barcodeSize} />
            <p className="text-xs text-muted-foreground">Open Barcode Management to print or reprint this label.</p>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
