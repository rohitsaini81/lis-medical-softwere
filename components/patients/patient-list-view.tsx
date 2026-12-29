"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Eye,
  MoreHorizontal,
  RefreshCw,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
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
import {
  daysSinceMockToday,
  formatDisplayDate,
} from "@/data/mock-patients";
import { PatientRegistrationDialog } from "@/components/patients/patient-registration-dialog";
import { usePatients } from "@/components/patients/patient-store";
import { getPatientInitials } from "@/lib/patient-validation";
import type {
  PatientGender,
  RegistrationDateFilter,
} from "@/types/patient";

type GenderFilter = "all" | PatientGender;
type PatientSortField =
  | "patientId"
  | "fullName"
  | "age"
  | "registrationDate"
  | "lastVisit";

function normalizePhone(value: string): string {
  return value.replace(/[\s\-()+]/g, "").toLowerCase();
}

export function PatientListView() {
  const { toast } = useToast();
  const { patients } = usePatients();

  const [registerOpen, setRegisterOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [genderFilter, setGenderFilter] = React.useState<GenderFilter>("all");
  const [dateFilter, setDateFilter] = React.useState<RegistrationDateFilter>("all");
  const [sortField, setSortField] = React.useState<PatientSortField>("registrationDate");
  const [sortDir, setSortDir] = React.useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);

  const pageSize = 6;

  const hasActiveFilters =
    searchQuery.trim() !== "" || genderFilter !== "all" || dateFilter !== "all";

  const handleSort = (field: PatientSortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else {
      setSortDir((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
    }
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setGenderFilter("all");
    setDateFilter("all");
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        tone: "info",
        title: "Patient directory refreshed",
        description: `Loaded ${patients.length} mock patient records.`,
      });
    }, 550);
  };

  const filteredPatients = React.useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    const phoneQuery = normalizePhone(searchQuery);

    const filtered = patients.filter((patient) => {
      const matchesSearch =
        !rawQuery ||
        patient.fullName.toLowerCase().includes(rawQuery) ||
        patient.patientId.toLowerCase().includes(rawQuery) ||
        patient.phone.toLowerCase().includes(rawQuery) ||
        (phoneQuery.length > 0 && normalizePhone(patient.phone).includes(phoneQuery));

      const matchesGender =
        genderFilter === "all" || patient.gender === genderFilter;

      let matchesDate = true;
      if (dateFilter !== "all") {
        const diffDays = daysSinceMockToday(patient.registrationDate);
        if (dateFilter === "today") matchesDate = diffDays === 0;
        if (dateFilter === "7d") matchesDate = diffDays >= 0 && diffDays <= 7;
        if (dateFilter === "30d") matchesDate = diffDays >= 0 && diffDays <= 30;
      }

      return matchesSearch && matchesGender && matchesDate;
    });

    if (!sortDir) return filtered;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "age") {
        cmp = a.age - b.age;
      } else {
        const aVal = a[sortField] ?? "";
        const bVal = b[sortField] ?? "";
        cmp = aVal.localeCompare(bVal);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [patients, searchQuery, genderFilter, dateFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedPatients = filteredPatients.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <PageContainer>
      <PageHeader
        title="Patients"
        description="Search, filter, and manage registered diagnostic centre patients."
        breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "People" }, { label: "Patients" }]}
        badge={
          <Badge variant="neutral" size="sm" className="tabular-nums">
            {patients.length} registered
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
              onClick={() => setRegisterOpen(true)}
            >
              <UserPlus aria-hidden="true" />
              Add Patient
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
                placeholder="Search name, patient ID, or phone..."
                leftAdornment={<Search aria-hidden="true" />}
                aria-label="Search patients by name, patient ID, or phone number"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={genderFilter}
                onValueChange={(value) => {
                  setGenderFilter(value as GenderFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-36"
                  aria-label="Filter by gender"
                >
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Genders</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={dateFilter}
                onValueChange={(value) => {
                  setDateFilter(value as RegistrationDateFilter);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-44"
                  aria-label="Filter by registration date"
                >
                  <SelectValue placeholder="Registration Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Registration Dates</SelectItem>
                  <SelectItem value="today">Registered Today</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button size="sm" variant="ghost" onClick={handleResetFilters}>
                  <X aria-hidden="true" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          <div className="text-xs text-muted-foreground tabular-nums">
            {filteredPatients.length} matching{" "}
            {filteredPatients.length === 1 ? "patient" : "patients"}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <TableSkeleton rows={6} columns={8} />
          ) : pagedPatients.length === 0 ? (
            <EmptyState
              icon={<Users aria-hidden="true" />}
              title="No matching patients found"
              description="No patient records matched your current search or filter criteria."
              action={
                hasActiveFilters ? (
                  <Button size="sm" variant="outline" onClick={handleResetFilters}>
                    Reset Search &amp; Filters
                  </Button>
                ) : undefined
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
                    sortDirection={sortField === "fullName" ? sortDir : null}
                    onSort={() => handleSort("fullName")}
                  >
                    Patient Name
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "age" ? sortDir : null}
                    onSort={() => handleSort("age")}
                  >
                    Age
                  </SortableTableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Phone</TableHead>
                  <SortableTableHead
                    sortDirection={sortField === "registrationDate" ? sortDir : null}
                    onSort={() => handleSort("registrationDate")}
                  >
                    Registration Date
                  </SortableTableHead>
                  <SortableTableHead
                    sortDirection={sortField === "lastVisit" ? sortDir : null}
                    onSort={() => handleSort("lastVisit")}
                  >
                    Last Visit
                  </SortableTableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedPatients.map((patient) => {
                  const profileHref = `/patients/${encodeURIComponent(patient.patientId)}`;
                  return (
                  <TableRow key={patient.id}>
                    <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                      <Link
                        href={profileHref}
                        className="hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                      >
                        {patient.patientId}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={profileHref}
                        className="group flex items-center gap-2.5 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <Avatar size="sm">
                          <AvatarFallback>
                            {getPatientInitials(patient.fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 max-w-[180px] sm:max-w-[230px]">
                          <p className="truncate font-medium text-foreground group-hover:text-primary">
                            {patient.fullName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {patient.city && patient.city !== "—"
                              ? `${patient.city} · ${patient.totalVisits} ${patient.totalVisits === 1 ? "visit" : "visits"}`
                              : `${patient.totalVisits} ${patient.totalVisits === 1 ? "visit" : "visits"}`}
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap">
                      {patient.age} yrs
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" size="sm">
                        {patient.gender}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-foreground-secondary whitespace-nowrap tabular-nums">
                      {patient.phone}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                      {formatDisplayDate(patient.registrationDate)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                      {formatDisplayDate(patient.lastVisit)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" asChild>
                          <Link href={profileHref}>
                            <Eye aria-hidden="true" />
                            View
                          </Link>
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={`Actions for ${patient.fullName}`}
                            >
                              <MoreHorizontal aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{patient.patientId}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link href={profileHref}>
                                <Eye aria-hidden="true" />
                                View Patient Profile
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                toast({
                                  tone: "success",
                                  title: "Patient ID copied",
                                  description: `${patient.patientId} (${patient.fullName}) copied.`,
                                })
                              }
                            >
                              <Copy aria-hidden="true" />
                              Copy Patient ID
                            </DropdownMenuItem>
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

          {!isLoading && filteredPatients.length > 0 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredPatients.length}
              pageSize={pageSize}
              itemLabel="patients"
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      <PatientRegistrationDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        onRegistered={() => {
          handleResetFilters();
          setSortField("registrationDate");
          setSortDir("desc");
        }}
      />
    </PageContainer>
  );
}
