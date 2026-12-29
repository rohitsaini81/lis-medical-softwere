"use client";

import * as React from "react";
import Link from "next/link";
import {
  Ban,
  Check,
  ClipboardList,
  Eye,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  User,
  X,
} from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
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
import { daysSinceMockToday, formatDisplayDate } from "@/data/mock-patients";
import { formatCurrencyINR } from "@/data/mock-patient-profiles";
import { usePatients } from "@/components/patients/patient-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";
import {
  ORDER_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  TestOrderDetailsDialog,
} from "@/components/laboratory/test-order-details-dialog";
import type {
  LabTestOrder,
  OrderPaymentStatus,
  TestOrderStatus,
} from "@/types/test-order";

type DateFilter = "all" | "today" | "7d" | "30d";
type OrderStatusFilter = "all" | TestOrderStatus;
type PaymentStatusFilter = "all" | OrderPaymentStatus;
type OrderSortField =
  | "orderId"
  | "patientId"
  | "patientName"
  | "orderDate"
  | "totalAmount";

export function TestOrdersList() {
  const { toast } = useToast();
  const { getPatientById } = usePatients();
  const { orders, updateOrderStatus } = useTestOrders();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState<DateFilter>("all");
  const [orderStatusFilter, setOrderStatusFilter] =
    React.useState<OrderStatusFilter>("all");
  const [paymentStatusFilter, setPaymentStatusFilter] =
    React.useState<PaymentStatusFilter>("all");
  const [sortField, setSortField] = React.useState<OrderSortField>("orderDate");
  const [sortDir, setSortDir] = React.useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);

  const [viewingOrderId, setViewingOrderId] = React.useState<string | null>(null);
  const [cancellingOrder, setCancellingOrder] =
    React.useState<LabTestOrder | null>(null);

  const pageSize = 6;

  const viewingOrder = React.useMemo(
    () => orders.find((o) => o.id === viewingOrderId) ?? null,
    [orders, viewingOrderId]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    dateFilter !== "all" ||
    orderStatusFilter !== "all" ||
    paymentStatusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setDateFilter("all");
    setOrderStatusFilter("all");
    setPaymentStatusFilter("all");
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

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        tone: "info",
        title: "Test orders refreshed",
        description: `Loaded ${orders.length} mock test requisitions.`,
      });
    }, 500);
  };

  const handleConfirmDraft = (order: LabTestOrder) => {
    updateOrderStatus(order.id, "Confirmed");
    toast({
      tone: "success",
      title: "Order confirmed",
      description: `${order.orderId} status updated from Draft to Confirmed.`,
    });
  };

  const handleConfirmCancel = () => {
    if (!cancellingOrder) return;
    const target = cancellingOrder;
    updateOrderStatus(target.id, "Cancelled");
    setCancellingOrder(null);
    toast({
      tone: "warning",
      title: "Order cancelled",
      description: `${target.orderId} has been marked Cancelled.`,
    });
  };

  const enrichedAndFiltered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const rows = orders
      .map((order) => {
        const patient = getPatientById(order.patientId);
        return {
          order,
          patientName: patient?.fullName ?? "Unknown Patient",
        };
      })
      .filter(({ order, patientName }) => {
        const matchesSearch =
          !q ||
          order.orderId.toLowerCase().includes(q) ||
          order.patientId.toLowerCase().includes(q) ||
          patientName.toLowerCase().includes(q);

        const matchesOrderStatus =
          orderStatusFilter === "all" || order.orderStatus === orderStatusFilter;
        const matchesPaymentStatus =
          paymentStatusFilter === "all" ||
          order.paymentStatus === paymentStatusFilter;

        let matchesDate = true;
        if (dateFilter !== "all") {
          const diff = daysSinceMockToday(order.orderDate);
          if (dateFilter === "today") matchesDate = diff === 0;
          if (dateFilter === "7d") matchesDate = diff >= 0 && diff <= 7;
          if (dateFilter === "30d") matchesDate = diff >= 0 && diff <= 30;
        }

        return (
          matchesSearch &&
          matchesOrderStatus &&
          matchesPaymentStatus &&
          matchesDate
        );
      });

    if (!sortDir) return rows;

    return [...rows].sort((a, b) => {
      let cmp = 0;
      if (sortField === "totalAmount") {
        cmp = a.order.totalAmount - b.order.totalAmount;
      } else if (sortField === "patientName") {
        cmp = a.patientName.localeCompare(b.patientName);
      } else {
        cmp = a.order[sortField].localeCompare(b.order[sortField]);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [
    orders,
    getPatientById,
    searchQuery,
    dateFilter,
    orderStatusFilter,
    paymentStatusFilter,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(enrichedAndFiltered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedRows = enrichedAndFiltered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <PageContainer>
      <PageHeader
        title="Test Orders"
        description="Create, confirm, and track patient diagnostic test requisitions and billing totals."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Laboratory" },
          { label: "Test Orders" },
        ]}
        badge={
          <Badge variant="neutral" size="sm" className="tabular-nums">
            {orders.length} orders
          </Badge>
        }
        actions={
          <>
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
            <Button variant="primary" size="sm" asChild>
              <Link href="/laboratory/test-orders/new">
                <Plus aria-hidden="true" />
                Create New Order
              </Link>
            </Button>
          </>
        }
      />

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
                  aria-label="Search test orders"
                />
              </div>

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
                  aria-label="Filter by order date"
                >
                  <SelectValue placeholder="Order Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={orderStatusFilter}
                onValueChange={(v) => {
                  setOrderStatusFilter(v as OrderStatusFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-40"
                  aria-label="Filter by order status"
                >
                  <SelectValue placeholder="Order Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Order Statuses</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={paymentStatusFilter}
                onValueChange={(v) => {
                  setPaymentStatusFilter(v as PaymentStatusFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-44"
                  aria-label="Filter by payment status"
                >
                  <SelectValue placeholder="Payment Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payment Statuses</SelectItem>
                  <SelectItem value="Unpaid">Unpaid</SelectItem>
                  <SelectItem value="Partially Paid">Partially Paid</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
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
              {enrichedAndFiltered.length} matching{" "}
              {enrichedAndFiltered.length === 1 ? "order" : "orders"}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <TableSkeleton rows={6} columns={9} />
          ) : pagedRows.length === 0 ? (
            <EmptyState
              icon={<ClipboardList aria-hidden="true" />}
              title="No matching test orders found"
              description="No test orders matched your current search or filter selection."
              action={
                hasActiveFilters ? (
                  <Button size="sm" variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                ) : (
                  <Button size="sm" variant="primary" asChild>
                    <Link href="/laboratory/test-orders/new">
                      <Plus aria-hidden="true" />
                      Create New Order
                    </Link>
                  </Button>
                )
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
                  <SortableTableHead
                    sortDirection={sortField === "orderDate" ? sortDir : null}
                    onSort={() => handleSort("orderDate")}
                  >
                    Order Date
                  </SortableTableHead>
                  <SortableTableHead
                    align="right"
                    sortDirection={sortField === "totalAmount" ? sortDir : null}
                    onSort={() => handleSort("totalAmount")}
                  >
                    Total Amount
                  </SortableTableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedRows.map(({ order, patientName }) => {
                  const firstTest = order.orderedTests[0];
                  const extraCount = order.orderedTests.length - 1;
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setViewingOrderId(order.id)}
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
                        <div className="flex items-center gap-1.5 max-w-[240px]">
                          <span className="truncate text-sm text-foreground-secondary">
                            {firstTest?.testName ?? "—"}
                          </span>
                          {extraCount > 0 && (
                            <Badge variant="outline" size="sm" className="shrink-0">
                              +{extraCount}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                        {formatDisplayDate(order.orderDate)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-medium text-foreground whitespace-nowrap tabular-nums">
                        {formatCurrencyINR(order.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={PAYMENT_STATUS_BADGE[order.paymentStatus]}
                          size="sm"
                          dot
                        >
                          {order.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={ORDER_STATUS_BADGE[order.orderStatus]}
                          size="sm"
                          dot
                        >
                          {order.orderStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewingOrderId(order.id)}
                          >
                            <Eye aria-hidden="true" />
                            View
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`Actions for ${order.orderId}`}
                              >
                                <MoreHorizontal aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>{order.orderId}</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setViewingOrderId(order.id)}
                              >
                                <Eye aria-hidden="true" />
                                View Order Details
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/patients/${encodeURIComponent(order.patientId)}`}
                                >
                                  <User aria-hidden="true" />
                                  View Patient
                                </Link>
                              </DropdownMenuItem>
                              {order.orderStatus === "Draft" && (
                                <DropdownMenuItem
                                  onClick={() => handleConfirmDraft(order)}
                                >
                                  <Check aria-hidden="true" />
                                  Confirm Order
                                </DropdownMenuItem>
                              )}
                              {order.orderStatus !== "Cancelled" && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => setCancellingOrder(order)}
                                  >
                                    <Ban aria-hidden="true" />
                                    Cancel Order
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {!isLoading && enrichedAndFiltered.length > 0 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={enrichedAndFiltered.length}
              pageSize={pageSize}
              itemLabel="orders"
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <TestOrderDetailsDialog
        order={viewingOrder}
        onOpenChange={(open) => !open && setViewingOrderId(null)}
        onConfirmDraft={handleConfirmDraft}
        onRequestCancel={(order) => setCancellingOrder(order)}
      />

      <ConfirmDialog
        open={cancellingOrder !== null}
        onOpenChange={(open) => !open && setCancellingOrder(null)}
        tone="destructive"
        title={`Cancel order ${cancellingOrder?.orderId}?`}
        description="This marks the order as Cancelled. It will remain visible in order history for audit clarity."
        confirmLabel="Cancel Order"
        onConfirm={handleConfirmCancel}
      />
    </PageContainer>
  );
}
