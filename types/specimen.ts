export type SpecimenCollectionStatus =
  | "Pending"
  | "Collected"
  | "Rejected"
  | "Recollection Required";

export type OrderCollectionSummaryStatus =
  | "Pending"
  | "In Progress"
  | "Collected"
  | "Recollection Required"
  | "Rejected";

export interface LabSpecimen {
  id: string;
  specimenId: string;
  orderId: string;
  patientId: string;
  specimenType: string;
  collectionContainer: string;
  requiredVolume: string;
  collectionInstructions?: string;
  linkedTestIds: string[];
  status: SpecimenCollectionStatus;
  collectedVolume?: string;
  collectionDate?: string; // ISO YYYY-MM-DD
  collectionTime?: string; // HH:MM
  collectedBy?: string;
  collectionLocation?: string;
  collectionNotes?: string;
  reason?: string;
  finalized?: boolean;
  updatedAt?: string;
  barcodeValue?: string;
  barcodeGeneratedAt?: string;
  barcodePrintedAt?: string;
}
