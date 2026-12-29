"use client";

import type { LabSpecimen } from "@/types/specimen";
import { usePatients } from "@/components/patients/patient-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";

const CODE128B: Record<string, string> = Object.fromEntries(
  ("212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112")
    .split(" ")
    .map((pattern, index) => [String(index), pattern])
);
const CODE128_START_B = 104;
const CODE128_STOP = "2331112";

function encodeCode128B(value: string) {
  const codes = [CODE128_START_B, ...Array.from(value, (char) => char.charCodeAt(0) - 32)];
  const checksum = codes.reduce((sum, code, index) => sum + code * (index || 1), 0) % 103;
  return [...codes, checksum].map((code) => CODE128B[String(code)]).join("") + CODE128_STOP;
}

export function Code128Barcode({ value }: { value: string }) {
  const pattern = encodeCode128B(value);
  let x = 0;
  const bars: React.ReactNode[] = [];
  for (let i = 0; i < pattern.length; i++) {
    const width = Number(pattern[i]);
    if (i % 2 === 0) bars.push(<rect key={i} x={x} y="0" width={width} height="38" fill="currentColor" />);
    x += width;
  }
  return <svg role="img" aria-label={`Code 128 barcode ${value}`} viewBox={`0 0 ${x} 38`} className="h-9 w-full text-black">{bars}</svg>;
}

export type LabelSize = "50x25" | "50x30" | "60x40";
export function SpecimenLabel({ specimen, size }: { specimen: LabSpecimen; size: LabelSize }) {
  const { getPatientById } = usePatients();
  const { getOrderById } = useTestOrders();
  const patient = getPatientById(specimen.patientId);
  const order = getOrderById(specimen.orderId);
  const value = specimen.barcodeValue ?? "Barcode not generated";
  return <article className={`specimen-label label-${size} rounded border border-border bg-white p-2 text-black`}>
    <header className="text-[9px] font-bold">LABFLOW DIAGNOSTICS <span className="font-normal">· Laboratory</span></header>
    {specimen.barcodeValue && <Code128Barcode value={value} />}
    <div className="text-center font-mono text-[9px] font-semibold">{value}</div>
    <div className="grid grid-cols-2 gap-x-1 text-[8px] leading-tight">
      <span className="col-span-2 truncate font-semibold">{patient?.fullName ?? "Patient"}</span>
      <span>Patient: {specimen.patientId}</span><span>Specimen: {specimen.specimenId}</span>
      <span className="col-span-2 truncate">{specimen.specimenType}</span>
      <span className="col-span-2">Collected: {specimen.collectionDate ?? "—"} {specimen.collectionTime ?? ""}</span>
      <span className="col-span-2">Order: {order?.orderId ?? specimen.orderId}</span>
    </div>
  </article>;
}
