"use client";

import * as React from "react";
import {
  Check,
  Eye,
  MoreHorizontal,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Input,
  Pagination,
  SortableTableHead,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  useToast,
  type SortDirection,
} from "@/components/ui";
import {
  INITIAL_WORK_QUEUE,
  type WorkQueueItem,
  type WorkQueuePriority,
  type WorkQueueStatus,
} from "@/data/mock-dashboard";

type FilterTab = "All" | WorkQueueStatus;
type SortField = "patientId" | "patientName" | "receivedTime";

const statusBadgeMap: Record<WorkQueueStatus, "warning" | "info" | "success"> = {
  Pending: "warning",
  Processing: "info",
  Completed: "success",
};

const priorityBadgeMap: Record<WorkQueuePriority, "stat" | "warning" | "outline"> = {
  STAT: "stat",
  Urgent: "warning",
  Routine: "outline",
};

export interface PendingWorkQueueProps {
  loading?: boolean;
}

export function PendingWorkQueue({ loading = false }: PendingWorkQueueProps) {
  const { toast } = useToast();
  const [items, setItems] = React.useState<WorkQueueItem[]>(INITIAL_WORK_QUEUE);
  const [statusFilter, setStatusFilter] = React.useState<FilterTab>("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortField, setSortField] = React.useState<SortField>("receivedTime");
  const [sortDir, setSortDir] = React.useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [inspectedItem, setInspectedItem] = React.useState<WorkQueueItem | null>(null);

  const pageSize = 5;

  const counts = React.useMemo(
    () => ({
      All: items.length,
      Pending: items.filter((i) => i.sampleStatus === "Pending").length,
      Processing: items.filter((i) => i.sampleStatus === "Processing").length,
      Completed: items.filter((i) => i.sampleStatus === "Completed").length,
    }),
    [items]
  );

  const handleSort = (field: SortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else {
      setSortDir((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
    }
  };

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.sampleStatus === statusFilter;
      const matchesQuery =
        !q ||
        item.patientId.toLowerCase().includes(q) ||
        item.patientName.toLowerCase().includes(q) ||
        item.testName.toLowerCase().includes(q) ||
        item.accessionId.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    if (!sortDir) return filtered;
    return [...filtered].sort((a, b) => {
      const cmp = a[sortField].localeCompare(b[sortField]);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [items, statusFilter, searchQuery, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedItems = filteredItems.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const updateStatus = (id: string, nextStatus: WorkQueueStatus) => {
    const target = items.find((item) => item.id === id);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, sampleStatus: nextStatus } : item
      )
    );
    if (target) {
      toast({
        tone: nextStatus === "Completed" ? "success" : "info",
        title: `Sample marked ${nextStatus}`,
        description: `${target.accessionId} · ${target.patientName}`,
      });
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Pending Work Queue</CardTitle>
            <CardDescription>
              Active laboratory specimens requiring accessioning, processing, or handoff
            </CardDescription>
          </div>

          <CardAction className="flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
            <Tabs
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v as FilterTab);
                setCurrentPage(1);
              }}
            >
              <TabsList variant="pill">
                {(["All", "Pending", "Processing", "Completed"] as const).map((tab) => (
                  <TabsTrigger key={tab} value={tab} variant="pill" className="tabular-nums">
                    {tab} ({counts[tab]})
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="w-full sm:w-56">
              <Input
                size="sm"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search ID, patient, test..."
                leftAdornment={<Search aria-hidden="true" />}
                aria-label="Search pending work queue"
              />
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <TableSkeleton rows={5} columns={7} />
          ) : pagedItems.length === 0 ? (
            <EmptyState
              icon={<Search aria-hidden="true" />}
              title="No matching work queue items"
              description="No samples matched your active status filter or search query."
              action={
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setStatusFilter("All");
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <Table density="default">
              <TableHeader>
                <TableRow>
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
                  <TableHead>Test Name</TableHead>
                  <TableHead>Sample Status</TableHead>
                  <SortableTableHead
                    sortDirection={sortField === "receivedTime" ? sortDir : null}
                    onSort={() => handleSort("receivedTime")}
                  >
                    Received Time
                  </SortableTableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedItems.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                      {row.patientId}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">{row.patientName}</div>
                      <div className="font-mono text-2xs text-muted-foreground">
                        {row.accessionId}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>{row.testName}</div>
                      <div className="text-xs text-muted-foreground">{row.department}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusBadgeMap[row.sampleStatus]} dot>
                        {row.sampleStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                      {row.receivedTime}
                    </TableCell>
                    <TableCell>
                      <Badge variant={priorityBadgeMap[row.priority]} size="sm">
                        {row.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {row.sampleStatus === "Pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStatus(row.id, "Processing")}
                          >
                            <Play className="size-3.5" aria-hidden="true" />
                            Process
                          </Button>
                        )}
                        {row.sampleStatus === "Processing" && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => updateStatus(row.id, "Completed")}
                          >
                            <Check className="size-3.5" aria-hidden="true" />
                            Complete
                          </Button>
                        )}
                        {row.sampleStatus === "Completed" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setInspectedItem(row)}
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View
                          </Button>
                        )}

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={`More actions for ${row.accessionId}`}
                            >
                              <MoreHorizontal aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{row.accessionId}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setInspectedItem(row)}>
                              <Eye aria-hidden="true" />
                              Inspect Sample Info
                            </DropdownMenuItem>
                            {row.sampleStatus !== "Pending" && (
                              <DropdownMenuItem
                                onClick={() => updateStatus(row.id, "Pending")}
                              >
                                <RotateCcw aria-hidden="true" />
                                Return to Pending
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!loading && filteredItems.length > 0 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredItems.length}
              pageSize={pageSize}
              itemLabel="samples"
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={inspectedItem !== null}
        onOpenChange={(open) => !open && setInspectedItem(null)}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>
              Sample Details · {inspectedItem?.accessionId}
            </DialogTitle>
            <DialogDescription>
              Mock specimen tracking metadata for queue inspection.
            </DialogDescription>
          </DialogHeader>
          {inspectedItem && (
            <DialogBody>
              <dl className="grid grid-cols-2 gap-3 rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 text-xs">
                <div>
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedItem.patientName}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Patient ID</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground">
                    {inspectedItem.patientId}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Test Requested</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedItem.testName}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Department</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedItem.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Received Time</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    {inspectedItem.receivedTime}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <Badge variant={statusBadgeMap[inspectedItem.sampleStatus]} dot size="sm">
                      {inspectedItem.sampleStatus}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </DialogBody>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInspectedItem(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
