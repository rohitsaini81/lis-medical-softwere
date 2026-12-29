"use client";

import * as React from "react";
import {
  Edit3,
  Eye,
  FlaskConical,
  MoreHorizontal,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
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
import { formatCurrencyINR } from "@/data/mock-patient-profiles";
import { useTestCatalogue } from "@/components/laboratory/test-catalogue-store";
import { TestDetailsDialog } from "@/components/laboratory/test-details-dialog";
import { TestFormDialog } from "@/components/laboratory/test-form-dialog";
import type { LabTestDefinition, TestStatus } from "@/types/test-catalogue";

type StatusFilter = "all" | TestStatus;
type CatalogueSortField =
  | "testCode"
  | "testName"
  | "departmentName"
  | "parametersCount"
  | "price"
  | "tatHours";

export function TestCatalogueList() {
  const { toast } = useToast();
  const {
    departments,
    tests,
    deleteTest,
    toggleTestStatus,
  } = useTestCatalogue();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [departmentFilter, setDepartmentFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [sortField, setSortField] = React.useState<CatalogueSortField>("testCode");
  const [sortDir, setSortDir] = React.useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTest, setEditingTest] = React.useState<LabTestDefinition | undefined>(
    undefined
  );
  const [viewingTestId, setViewingTestId] = React.useState<string | null>(null);
  const [deletingTest, setDeletingTest] = React.useState<LabTestDefinition | null>(
    null
  );

  const pageSize = 6;

  const viewingTest = React.useMemo(
    () => tests.find((t) => t.id === viewingTestId) ?? null,
    [tests, viewingTestId]
  );

  const activeCount = React.useMemo(
    () => tests.filter((t) => t.status === "Active").length,
    [tests]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    departmentFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setDepartmentFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const handleSort = (field: CatalogueSortField) => {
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
        title: "Test catalogue refreshed",
        description: `Loaded ${tests.length} configured laboratory tests.`,
      });
    }, 500);
  };

  const handleToggleStatus = (test: LabTestDefinition) => {
    const nextStatus = test.status === "Active" ? "Inactive" : "Active";
    toggleTestStatus(test.id);
    toast({
      tone: nextStatus === "Active" ? "success" : "warning",
      title: `Test ${nextStatus === "Active" ? "activated" : "deactivated"}`,
      description: `${test.testName} (${test.testCode}) is now ${nextStatus}.`,
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingTest) return;
    const target = deletingTest;
    deleteTest(target.id);
    if (viewingTestId === target.id) {
      setViewingTestId(null);
    }
    setDeletingTest(null);
    toast({
      tone: "warning",
      title: "Test removed from catalogue",
      description: `${target.testName} (${target.testCode}) deleted from mock catalogue.`,
    });
  };

  const filteredTests = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tests.filter((test) => {
      const matchesSearch =
        !q ||
        test.testName.toLowerCase().includes(q) ||
        test.testCode.toLowerCase().includes(q) ||
        test.departmentName.toLowerCase().includes(q) ||
        test.category.toLowerCase().includes(q);
      const matchesDept =
        departmentFilter === "all" || test.departmentId === departmentFilter;
      const matchesStatus =
        statusFilter === "all" || test.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });

    if (!sortDir) return list;

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "parametersCount") {
        cmp = a.parameters.length - b.parameters.length;
      } else if (sortField === "price") {
        cmp = a.price - b.price;
      } else if (sortField === "tatHours") {
        cmp = a.tatHours - b.tatHours;
      } else {
        cmp = a[sortField].localeCompare(b[sortField]);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [tests, searchQuery, departmentFilter, statusFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredTests.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedTests = filteredTests.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <PageContainer>
      <PageHeader
        title="Test Catalogue"
        description="Configure laboratory tests, specimen requirements, turnaround times, pricing, and reference parameters."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Laboratory" },
          { label: "Test Catalogue" },
        ]}
        badge={
          <Badge variant="primary" size="sm" className="tabular-nums">
            {activeCount} active · {tests.length} total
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
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingTest(undefined);
                setFormOpen(true);
              }}
            >
              <Plus aria-hidden="true" />
              Add New Test
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader className="flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="w-full sm:max-w-xs">
              <Input
                size="sm"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search test name, code, or department..."
                leftAdornment={<Search aria-hidden="true" />}
                aria-label="Search test catalogue"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={departmentFilter}
                onValueChange={(v) => {
                  setDepartmentFilter(v);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-48"
                  aria-label="Filter by department"
                >
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v as StatusFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-36"
                  aria-label="Filter by test status"
                >
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button size="sm" variant="ghost" onClick={clearFilters}>
                  <X aria-hidden="true" />
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          <div className="text-xs text-muted-foreground tabular-nums">
            {filteredTests.length} matching{" "}
            {filteredTests.length === 1 ? "test" : "tests"}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <TableSkeleton rows={6} columns={9} />
          ) : pagedTests.length === 0 ? (
            <EmptyState
              icon={<FlaskConical aria-hidden="true" />}
              title={
                tests.length === 0
                  ? "No tests in catalogue"
                  : "No matching laboratory tests found"
              }
              description={
                tests.length === 0
                  ? "Add your first laboratory test definition to build the catalogue."
                  : "No tests matched your search term, department, or status filter."
              }
              action={
                hasActiveFilters ? (
                  <Button size="sm" variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setEditingTest(undefined);
                      setFormOpen(true);
                    }}
                  >
                    <Plus aria-hidden="true" />
                    Add New Test
                  </Button>
                )
              }
            />
          ) : (
            <Table density="default">
              <TableHeader>
                <TableRow>
                  <SortableTableHead
                    sortDirection={sortField === "testCode" ? sortDir : null}
                    onSort={() => handleSort("testCode")}
                  >
                    Test Code
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "testName" ? sortDir : null}
                    onSort={() => handleSort("testName")}
                  >
                    Test Name
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "departmentName" ? sortDir : null}
                    onSort={() => handleSort("departmentName")}
                  >
                    Department
                  </SortableTableHead>
                  <TableHead>Specimen Type</TableHead>
                  <SortableTableHead
                    align="center"
                    sortDirection={sortField === "parametersCount" ? sortDir : null}
                    onSort={() => handleSort("parametersCount")}
                  >
                    Parameters
                  </SortableTableHead>
                  <SortableTableHead
                    align="right"
                    sortDirection={sortField === "price" ? sortDir : null}
                    onSort={() => handleSort("price")}
                  >
                    Price
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "tatHours" ? sortDir : null}
                    onSort={() => handleSort("tatHours")}
                  >
                    Processing Time
                  </SortableTableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedTests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewingTestId(test.id)}
                        className="rounded-xs hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                      >
                        {test.testCode}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0 max-w-[240px]">
                        <button
                          type="button"
                          onClick={() => setViewingTestId(test.id)}
                          className="block truncate text-left font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs cursor-pointer"
                        >
                          {test.testName}
                        </button>
                        <p className="truncate text-xs text-muted-foreground">
                          {test.category}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {test.departmentName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-foreground-secondary">
                      {test.specimenType}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" size="sm" className="tabular-nums">
                        {test.parameters.length}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-medium text-foreground whitespace-nowrap tabular-nums">
                      {formatCurrencyINR(test.price)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                      {test.tatDisplay}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={test.status === "Active" ? "success" : "neutral"}
                        size="sm"
                        dot
                      >
                        {test.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewingTestId(test.id)}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={`Actions for ${test.testName}`}
                            >
                              <MoreHorizontal aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{test.testCode}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setViewingTestId(test.id)}
                            >
                              <Eye aria-hidden="true" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingTest(test);
                                setFormOpen(true);
                              }}
                            >
                              <Edit3 aria-hidden="true" />
                              Edit Test
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleStatus(test)}
                            >
                              <Power aria-hidden="true" />
                              {test.status === "Active"
                                ? "Deactivate Test"
                                : "Activate Test"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeletingTest(test)}
                            >
                              <Trash2 aria-hidden="true" />
                              Delete Test
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!isLoading && filteredTests.length > 0 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredTests.length}
              pageSize={pageSize}
              itemLabel="tests"
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <TestFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialTest={editingTest}
        onSaved={() => {
          if (!editingTest) {
            clearFilters();
          }
        }}
      />

      <TestDetailsDialog
        test={viewingTest}
        onOpenChange={(open) => !open && setViewingTestId(null)}
        onEdit={(test) => {
          setEditingTest(test);
          setFormOpen(true);
        }}
        onToggleStatus={handleToggleStatus}
      />

      <ConfirmDialog
        open={deletingTest !== null}
        onOpenChange={(open) => !open && setDeletingTest(null)}
        tone="destructive"
        title={`Delete ${deletingTest?.testCode}?`}
        description={`This removes "${deletingTest?.testName}" from the mock test catalogue. Existing patient order histories are not affected.`}
        confirmLabel="Delete Test"
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  );
}
