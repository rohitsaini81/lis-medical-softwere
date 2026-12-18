"use client";

import * as React from "react";
import { CalendarX, Eye, FlaskConical, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
  type SortDirection,
} from "@/components/ui";
import {
  MOCK_TODAY_ISO,
  daysSinceMockToday,
  formatDisplayDate,
} from "@/data/mock-patients";
import {
  REPORT_STATUS_BADGE,
  RESULT_STATUS_BADGE,
  SAMPLE_STATUS_BADGE,
} from "@/components/patients/patient-order-badges";
import { OrderDetailsDialog } from "@/components/patients/order-details-dialog";
import type {
  OrderReportStatus,
  OrderResultStatus,
  OrderSampleStatus,
  PatientRecord,
  PatientTestOrder,
} from "@/types/patient";

type DateRangePreset = "all" | "today" | "7d" | "30d" | "90d" | "custom";
type SampleStatusFilter = "all" | OrderSampleStatus;
type ResultStatusFilter = "all" | OrderResultStatus;
type ReportStatusFilter = "all" | OrderReportStatus;
type OrderSortField =
  | "orderId"
  | "testName"
  | "orderDate"
  | "sampleCollectionDate";

export interface PatientTestHistoryProps {
  patient: Pick<
    PatientRecord,
    "patientId" | "fullName" | "age" | "gender" | "phone"
  >;
  orders: PatientTestOrder[];
  loading?: boolean;
  title?: string;
  description?: string;
}

export function PatientTestHistory({
  patient,
  orders,
  loading = false,
  title = "Test History",
  description,
}: PatientTestHistoryProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [datePreset, setDatePreset] = React.useState<DateRangePreset>("all");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [sampleFilter, setSampleFilter] = React.useState<SampleStatusFilter>("all");
  const [resultFilter, setResultFilter] = React.useState<ResultStatusFilter>("all");
  const [reportFilter, setReportFilter] = React.useState<ReportStatusFilter>("all");
  const [sortField, setSortField] = React.useState<OrderSortField>("orderDate");
  const [sortDir, setSortDir] = React.useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [selectedOrder, setSelectedOrder] = React.useState<PatientTestOrder | null>(
    null
  );

  const pageSize = 5;

  // Reset filters when switching patients
  const [prevPatientId, setPrevPatientId] = React.useState(patient.patientId);
  if (patient.patientId !== prevPatientId) {
    setPrevPatientId(patient.patientId);
    setSearchQuery("");
    setDatePreset("all");
    setFromDate("");
    setToDate("");
    setSampleFilter("all");
    setResultFilter("all");
    setReportFilter("all");
    setCurrentPage(1);
    setSelectedOrder(null);
  }

  const hasDateFilter =
    datePreset !== "all" &&
    (datePreset !== "custom" || Boolean(fromDate) || Boolean(toDate));

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    hasDateFilter ||
    sampleFilter !== "all" ||
    resultFilter !== "all" ||
    reportFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setDatePreset("all");
    setFromDate("");
    setToDate("");
    setSampleFilter("all");
    setResultFilter("all");
    setReportFilter("all");
    setCurrentPage(1);
  };

  const handleSort = (field: OrderSortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else {
      setSortDir((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
    }
    setCurrentPage(1);
  };

  const filteredOrders = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matchesDateRange = (orderDate: string) => {
      if (datePreset === "all") return true;
      if (datePreset === "custom") {
        if (fromDate && orderDate < fromDate) return false;
        if (toDate && orderDate > toDate) return false;
        return true;
      }
      const diff = daysSinceMockToday(orderDate);
      if (datePreset === "today") return diff === 0;
      if (datePreset === "7d") return diff >= 0 && diff <= 7;
      if (datePreset === "30d") return diff >= 0 && diff <= 30;
      if (datePreset === "90d") return diff >= 0 && diff <= 90;
      return true;
    };

    const list = orders.filter((order) => {
      const matchesSearch =
        !q ||
        order.orderId.toLowerCase().includes(q) ||
        order.testName.toLowerCase().includes(q) ||
        order.department.toLowerCase().includes(q);
      const matchesSample =
        sampleFilter === "all" || order.sampleStatus === sampleFilter;
      const matchesResult =
        resultFilter === "all" || order.resultStatus === resultFilter;
      const matchesReport =
        reportFilter === "all" || order.reportStatus === reportFilter;

      return (
        matchesSearch &&
        matchesDateRange(order.orderDate) &&
        matchesSample &&
        matchesResult &&
        matchesReport
      );
    });

    if (!sortDir) return list;
    return [...list].sort((a, b) => {
      const aVal = a[sortField] ?? "";
      const bVal = b[sortField] ?? "";
      const cmp = aVal.localeCompare(bVal);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [
    orders,
    searchQuery,
    datePreset,
    fromDate,
    toDate,
    sampleFilter,
    resultFilter,
    reportFilter,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedOrders = filteredOrders.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <>
      <Card>
        <CardHeader className="flex-col items-stretch gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>{title}</CardTitle>
              <CardDescription>
                {description ??
                  `Historical test requisitions and specimen lifecycle for ${patient.fullName} (${patient.patientId})`}
              </CardDescription>
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {filteredOrders.length} of {orders.length}{" "}
              {orders.length === 1 ? "order" : "orders"}
            </span>
          </div>

          {/* Search & Multi-Filter Toolbar */}
          {orders.length > 0 && (
            <div className="space-y-2.5 border-t border-border-subtle pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="w-full sm:w-64">
                  <Input
                    size="sm"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search test name or order ID..."
                    leftAdornment={<Search aria-hidden="true" />}
                    aria-label="Search test history by test name or order ID"
                  />
                </div>

                <Select
                  value={datePreset}
                  onValueChange={(v) => {
                    setDatePreset(v as DateRangePreset);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-40"
                    aria-label="Filter by date range"
                  >
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dates</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                    <SelectItem value="30d">Last 30 Days</SelectItem>
                    <SelectItem value="90d">Last 90 Days</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={sampleFilter}
                  onValueChange={(v) => {
                    setSampleFilter(v as SampleStatusFilter);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-44"
                    aria-label="Filter by sample status"
                  >
                    <SelectValue placeholder="Sample Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sample Statuses</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Collected">Collected</SelectItem>
                    <SelectItem value="Processing">Processing</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                    <SelectItem value="Recollection Required">
                      Recollection Required
                    </SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={resultFilter}
                  onValueChange={(v) => {
                    setResultFilter(v as ResultStatusFilter);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-40"
                    aria-label="Filter by result status"
                  >
                    <SelectValue placeholder="Result Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Result Statuses</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Entered">Entered</SelectItem>
                    <SelectItem value="Verified">Verified</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={reportFilter}
                  onValueChange={(v) => {
                    setReportFilter(v as ReportStatusFilter);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-44"
                    aria-label="Filter by report status"
                  >
                    <SelectValue placeholder="Report Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Report Statuses</SelectItem>
                    <SelectItem value="Not Generated">Not Generated</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Ready">Ready</SelectItem>
                    <SelectItem value="Dispatched">Dispatched</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                {hasActiveFilters && (
                  <Button size="sm" variant="ghost" onClick={clearFilters}>
                    <X aria-hidden="true" />
                    Clear Filters
                  </Button>
                )}
              </div>

              {datePreset === "custom" && (
                <div className="flex flex-wrap items-center gap-2 rounded-sm border border-border-subtle bg-surface-subtle/50 px-3 py-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Order Date Range:
                  </span>
                  <div className="flex items-center gap-2">
                    <Input
                      size="sm"
                      type="date"
                      max={toDate || MOCK_TODAY_ISO}
                      value={fromDate}
                      onChange={(e) => {
                        setFromDate(e.target.value);
                        setCurrentPage(1);
                      }}
                      aria-label="Order date from"
                      className="w-36 tabular-nums"
                    />
                    <span className="text-xs text-muted-foreground">to</span>
                    <Input
                      size="sm"
                      type="date"
                      min={fromDate || undefined}
                      max={MOCK_TODAY_ISO}
                      value={toDate}
                      onChange={(e) => {
                        setToDate(e.target.value);
                        setCurrentPage(1);
                      }}
                      aria-label="Order date to"
                      className="w-36 tabular-nums"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <TableSkeleton rows={5} columns={8} />
          ) : orders.length === 0 ? (
            <EmptyState
              icon={<FlaskConical aria-hidden="true" />}
              title="No test history recorded"
              description="This patient does not have any historical laboratory test orders yet."
            />
          ) : pagedOrders.length === 0 ? (
            <EmptyState
              icon={
                hasDateFilter && !searchQuery.trim() ? (
                  <CalendarX aria-hidden="true" />
                ) : (
                  <Search aria-hidden="true" />
                )
              }
              title={
                hasDateFilter && !searchQuery.trim()
                  ? "No orders within selected date range"
                  : "No matching test orders found"
              }
              description={
                hasDateFilter && !searchQuery.trim()
                  ? "No test requisitions were placed within the selected dates. Expand the range or clear filters."
                  : "Try adjusting your search term or status filters to view matching orders."
              }
              action={
                <Button size="sm" variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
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
                    sortDirection={sortField === "testName" ? sortDir : null}
                    onSort={() => handleSort("testName")}
                  >
                    Test Name
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "orderDate" ? sortDir : null}
                    onSort={() => handleSort("orderDate")}
                  >
                    Order Date
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "sampleCollectionDate" ? sortDir : null}
                    onSort={() => handleSort("sampleCollectionDate")}
                  >
                    Sample Collection Date
                  </SortableTableHead>
                  <TableHead>Sample Status</TableHead>
                  <TableHead>Result Status</TableHead>
                  <TableHead>Report Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedOrders.map((order) => {
                  const isCancelled = order.sampleStatus === "Cancelled";
                  return (
                    <TableRow
                      key={order.id}
                      className={cn(isCancelled && "opacity-75")}
                    >
                      <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-xs hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                        >
                          {order.orderId}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {order.testName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {order.department} · {order.orderedTests.length}{" "}
                          {order.orderedTests.length === 1 ? "test" : "tests"}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                        {formatDisplayDate(order.orderDate)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                        {order.sampleCollectionDate
                          ? formatDisplayDate(order.sampleCollectionDate)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={SAMPLE_STATUS_BADGE[order.sampleStatus]}
                          size="sm"
                          dot
                        >
                          {order.sampleStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={RESULT_STATUS_BADGE[order.resultStatus]}
                          size="sm"
                          dot
                        >
                          {order.resultStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={REPORT_STATUS_BADGE[order.reportStatus]}
                          size="sm"
                          dot
                        >
                          {order.reportStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye aria-hidden="true" />
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {!loading && filteredOrders.length > 0 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredOrders.length}
              pageSize={pageSize}
              itemLabel="orders"
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <OrderDetailsDialog
        order={selectedOrder}
        patient={patient}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      />
    </>
  );
}
