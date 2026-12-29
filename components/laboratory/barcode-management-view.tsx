"use client";

import * as React from "react";
import { Printer, Search, ScanBarcode, CheckSquare, Square } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, EmptyState, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout";
import { useSpecimens } from "@/components/laboratory/specimen-store";
import { usePatients } from "@/components/patients/patient-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";
import { SpecimenLabel, type LabelSize } from "@/components/laboratory/barcode-label";
import type { LabSpecimen } from "@/types/specimen";

const today = new Date().toISOString().slice(0, 10);
type Status = "Not Generated" | "Generated" | "Printed";
function statusOf(s: LabSpecimen): Status { return !s.barcodeValue ? "Not Generated" : s.barcodePrintedAt ? "Printed" : "Generated"; }

export function BarcodeManagementView() {
  const { specimens, generateBarcode, markBarcodesPrinted } = useSpecimens();
  const { getPatientById } = usePatients();
  const { getOrderById } = useTestOrders();
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [sort, setSort] = React.useState<"specimen" | "order" | "date">("date");
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [preview, setPreview] = React.useState<LabSpecimen | null>(null);
  const [previewIds, setPreviewIds] = React.useState<string[]>([]);
  const [printIds, setPrintIds] = React.useState<string[]>([]);
  const [printReturned, setPrintReturned] = React.useState(false);
  const [size, setSize] = React.useState<LabelSize>("50x30");
  const pageSize = 8;
  const rows = React.useMemo(() => specimens.map((s) => ({ ...s, patient: getPatientById(s.patientId) })).filter((s) => {
    const q = query.toLowerCase().trim();
    return (!q || [s.specimenId, s.orderId, s.patientId, s.patient?.fullName ?? ""].some((v) => v.toLowerCase().includes(q))) && (typeFilter === "all" || s.specimenType === typeFilter) && (statusFilter === "all" || statusOf(s) === statusFilter);
  }).sort((a,b) => sort === "specimen" ? a.specimenId.localeCompare(b.specimenId) : sort === "order" ? a.orderId.localeCompare(b.orderId) : (b.collectionDate ?? "").localeCompare(a.collectionDate ?? "")), [specimens, getPatientById, query, typeFilter, statusFilter, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  const statusBadge = (s: LabSpecimen) => <Badge size="sm" dot variant={statusOf(s) === "Printed" ? "success" : statusOf(s) === "Generated" ? "info" : "warning"}>{statusOf(s)}</Badge>;
  const make = (ids: string[]) => ids.forEach((id) => generateBarcode(id));
  const previewLabels = (specs: LabSpecimen[]) => {
    make(specs.map((s) => s.id));
    setPreviewIds(specs.map((s) => s.id));
    setPreview(specs[0] ?? null);
  };
  const printLabels = (specs: LabSpecimen[]) => {
    if (!specs.length) return;
    const ids = specs.map((s) => s.id);
    make(ids);
    setPreviewIds(ids);
    setPrintIds(ids);
    setPrintReturned(false);
  };
  React.useEffect(() => {
    if (!printIds.length || printReturned) return;
    const onAfterPrint = () => setPrintReturned(true);
    window.addEventListener("afterprint", onAfterPrint, { once: true });
    const frame = window.requestAnimationFrame(() => window.print());
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, [printIds, printReturned]);
  const closePreview = () => { setPreview(null); setPreviewIds([]); };
  const cancelPrint = () => { setPrintIds([]); setPrintReturned(false); };
  const awaiting = specimens.filter((s) => !s.barcodeValue).length;
  const generatedToday = specimens.filter((s) => s.barcodeGeneratedAt?.slice(0,10) === today).length;
  const pendingPrint = specimens.filter((s) => s.barcodeValue && !s.barcodePrintedAt).length;
  const printed = specimens.filter((s) => s.barcodePrintedAt).length;
  return <PageContainer>
    <PageHeader title="Barcode Management" description="Generate stable specimen barcodes and prepare labels for printing." breadcrumbs={[{label:"Dashboard",href:"/"},{label:"Laboratory"},{label:"Barcode Management"}]} />
    <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[["Awaiting Barcode",awaiting],["Generated Today",generatedToday],["Labels Awaiting Printing",pendingPrint],["Printed Labels",printed]].map(([label,value])=><Card key={String(label)}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></CardContent></Card>)}</div>
    <Card><CardHeader className="flex flex-wrap gap-2"><CardTitle className="mr-auto">Specimens</CardTitle><Input className="w-full sm:w-64" size="sm" value={query} onChange={(e)=>{setQuery(e.target.value);setPage(1)}} placeholder="Search specimen, patient, order" leftAdornment={<Search/>}/><Select value={typeFilter} onValueChange={(v)=>{setTypeFilter(v);setPage(1)}}><SelectTrigger size="sm" className="w-44"><SelectValue placeholder="Specimen type"/></SelectTrigger><SelectContent><SelectItem value="all">All specimen types</SelectItem>{[...new Set(specimens.map(s=>s.specimenType))].map(t=><SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select><Select value={statusFilter} onValueChange={(v)=>{setStatusFilter(v);setPage(1)}}><SelectTrigger size="sm" className="w-44"><SelectValue placeholder="Barcode status"/></SelectTrigger><SelectContent>{["all","Not Generated","Generated","Printed"].map(v=><SelectItem key={v} value={v}>{v === "all" ? "All statuses" : v}</SelectItem>)}</SelectContent></Select><Select value={sort} onValueChange={(v)=>setSort(v as typeof sort)}><SelectTrigger size="sm" className="w-36"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="date">Sort by date</SelectItem><SelectItem value="specimen">Sort by specimen</SelectItem><SelectItem value="order">Sort by order</SelectItem></SelectContent></Select></CardHeader>
    <CardContent className="space-y-3"><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!selected.length} onClick={()=>make(selected)}><ScanBarcode/>Generate selected ({selected.length})</Button><Button size="sm" disabled={!selected.length} onClick={()=>previewLabels(specimens.filter(s=>selected.includes(s.id)))}><Printer/>Preview selected ({selected.length})</Button><Button size="sm" variant="ghost" onClick={()=>setSelected(visible.map(s=>s.id))}><CheckSquare/>Select page</Button><Button size="sm" variant="ghost" onClick={()=>setSelected([])}><Square/>Clear</Button></div>
      {visible.length ? <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Select</TableHead><TableHead>Specimen ID</TableHead><TableHead>Order ID</TableHead><TableHead>Patient ID</TableHead><TableHead>Patient Name</TableHead><TableHead>Specimen Type</TableHead><TableHead>Collection Date</TableHead><TableHead>Barcode Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{visible.map(s=><TableRow key={s.id}><TableCell><input type="checkbox" aria-label={`Select ${s.specimenId}`} checked={selected.includes(s.id)} onChange={e=>setSelected(prev=>e.target.checked?[...prev,s.id]:prev.filter(id=>id!==s.id))}/></TableCell><TableCell className="font-mono">{s.specimenId}</TableCell><TableCell>{getOrderById(s.orderId)?.orderId ?? s.orderId}</TableCell><TableCell>{s.patientId}</TableCell><TableCell>{s.patient?.fullName ?? "Unknown patient"}</TableCell><TableCell>{s.specimenType}</TableCell><TableCell>{s.collectionDate ?? "—"}</TableCell><TableCell>{statusBadge(s)}</TableCell><TableCell><div className="flex gap-1"><Button size="sm" variant="outline" onClick={()=>previewLabels([s])}>{s.barcodeValue ? "Preview / Reprint" : "Generate & Preview"}</Button>{s.barcodeValue&&<Button size="sm" onClick={()=>previewLabels([s])}><Printer/></Button>}</div></TableCell></TableRow>)}</TableBody></Table></div> : <EmptyState icon={<ScanBarcode/>} title="No specimens found" description="Adjust the search or filters to see specimen labels."/>}
      <div className="flex items-center justify-between text-sm"><span>{rows.length} specimens · Page {page} of {pages}</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</Button><Button size="sm" variant="outline" disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</Button></div></div>
    </CardContent></Card>
    {preview&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Specimen label preview"><div className="w-full max-w-lg space-y-3 rounded-lg bg-background p-5"><div className="flex items-center justify-between"><h2 className="font-semibold">Label preview · {previewIds.length} {previewIds.length === 1 ? "label" : "labels"}</h2><Button size="sm" variant="ghost" onClick={closePreview}>Close</Button></div><Select value={size} onValueChange={v=>setSize(v as LabelSize)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="50x25">50 × 25 mm</SelectItem><SelectItem value="50x30">50 × 30 mm</SelectItem><SelectItem value="60x40">60 × 40 mm</SelectItem></SelectContent></Select><div className="max-h-[55vh] space-y-3 overflow-auto rounded border bg-muted/30 p-3">{specimens.filter(s=>previewIds.includes(s.id)).map(s=><SpecimenLabel key={s.id} specimen={s} size={size}/>)}</div><p className="text-xs text-muted-foreground">After the browser print dialog closes, confirm whether the labels printed successfully. Browser printing cannot guarantee physical output.</p><div className="flex justify-end gap-2"><Button variant="outline" onClick={closePreview}>Cancel</Button><Button onClick={()=>printLabels(specimens.filter(s=>previewIds.includes(s.id)))}><Printer/>Print / Reprint</Button></div></div></div>}
    {printReturned&&<div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="print-confirm-title"><div className="w-full max-w-md space-y-4 rounded-lg bg-background p-5"><h2 id="print-confirm-title" className="font-semibold">Did the labels print successfully?</h2><p className="text-sm text-muted-foreground">Confirm only if the selected {printIds.length === 1 ? "label printed" : `${printIds.length} labels printed`}. Otherwise, status stays Generated and you can retry.</p><div className="flex justify-end gap-2"><Button variant="outline" onClick={cancelPrint}>No, cancel</Button><Button onClick={()=>{markBarcodesPrinted(printIds);cancelPrint();closePreview()}}>Yes, mark as printed</Button></div></div></div>}
    {printIds.length > 0 && <style>{`@media print { @page { size: ${size.replace("x", "mm ")}mm; margin: 0; } }`}</style>}
    <div className="print-only-labels">{specimens.filter(s=>printIds.includes(s.id)).map(s=><SpecimenLabel key={s.id} specimen={s} size={size}/>)}</div>
  </PageContainer>;
}
