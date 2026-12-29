import { MOCK_TODAY_ISO } from "@/data/mock-patients";
import type {
  LabSpecimen,
  OrderCollectionSummaryStatus,
} from "@/types/specimen";
import type { LabTestDefinition } from "@/types/test-catalogue";
import type { LabTestOrder } from "@/types/test-order";

export interface CollectionFormValues {
  collectedVolume: string;
  collectionDate: string;
  collectionTime: string;
  collectedBy: string;
  collectionLocation: string;
  collectionNotes: string;
}

export type CollectionFormErrors = Partial<Record<keyof CollectionFormValues, string>>;

export function generateUniqueSpecimenId(existingSpecimens: LabSpecimen[]): string {
  const existingIds = new Set(
    existingSpecimens.map((s) => s.specimenId.trim().toUpperCase())
  );
  const maxNum = existingSpecimens.reduce((max, s) => {
    const match = /^SPC-2026-(\d+)$/i.exec(s.specimenId.trim());
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 7007);

  let next = maxNum + 1;
  while (existingIds.has(`SPC-2026-${next}`)) {
    next += 1;
  }
  return `SPC-2026-${next}`;
}

/**
 * Derives grouped specimen requirements for a Confirmed order based on the
 * specimenType and collectionContainer configured in the Test Catalogue.
 * Compatible tests sharing the exact specimenType + container are grouped into
 * a single specimen; differing specimen types or containers remain separate.
 */
export function buildInitialSpecimensForOrder(
  order: LabTestOrder,
  catalogueTests: LabTestDefinition[],
  existingSpecimens: LabSpecimen[]
): LabSpecimen[] {
  const catalogueById = new Map(catalogueTests.map((t) => [t.id, t]));
  const groups = new Map<
    string,
    {
      specimenType: string;
      collectionContainer: string;
      requiredVolume: string;
      collectionInstructions?: string;
      linkedTestIds: string[];
    }
  >();

  for (const snap of order.orderedTests) {
    const cat = catalogueById.get(snap.testId);
    const specimenType = cat?.specimenType ?? snap.specimenType;
    const collectionContainer =
      cat?.collectionContainer ?? `Standard ${specimenType} Container`;
    const requiredVolume = cat?.minSampleVolume ?? "2.0 mL";
    const collectionInstructions = cat?.collectionInstructions;

    const groupKey = `${specimenType.toLowerCase()}::${collectionContainer.toLowerCase()}`;
    const existingGroup = groups.get(groupKey);
    if (existingGroup) {
      if (!existingGroup.linkedTestIds.includes(snap.testId)) {
        existingGroup.linkedTestIds.push(snap.testId);
      }
    } else {
      groups.set(groupKey, {
        specimenType,
        collectionContainer,
        requiredVolume,
        collectionInstructions,
        linkedTestIds: [snap.testId],
      });
    }
  }

  const runningList = [...existingSpecimens];
  const created: LabSpecimen[] = [];

  for (const group of groups.values()) {
    const specimenId = generateUniqueSpecimenId(runningList);
    const newSpc: LabSpecimen = {
      id: `spc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      specimenId,
      orderId: order.orderId,
      patientId: order.patientId,
      specimenType: group.specimenType,
      collectionContainer: group.collectionContainer,
      requiredVolume: group.requiredVolume,
      collectionInstructions: group.collectionInstructions,
      linkedTestIds: group.linkedTestIds,
      status: "Pending",
      finalized: false,
    };
    runningList.push(newSpc);
    created.push(newSpc);
  }

  return created;
}

/**
 * Computes the order-level collection summary status from its specimens.
 */
export function deriveOrderCollectionStatus(
  specimens: LabSpecimen[]
): OrderCollectionSummaryStatus {
  if (specimens.length === 0) return "Pending";

  if (specimens.some((s) => s.status === "Recollection Required")) {
    return "Recollection Required";
  }
  if (specimens.some((s) => s.status === "Rejected")) {
    return "Rejected";
  }
  if (specimens.every((s) => s.status === "Collected")) {
    return "Collected";
  }
  if (specimens.some((s) => s.status === "Collected")) {
    return "In Progress";
  }
  return "Pending";
}

export function validateCollectionForm(
  values: CollectionFormValues
): CollectionFormErrors {
  const errors: CollectionFormErrors = {};

  if (!values.collectedVolume.trim()) {
    errors.collectedVolume = "Collected volume is required.";
  } else if (!/^\d+(\.\d+)?(\s*[a-zA-Z/]+)?$/.test(values.collectedVolume.trim())) {
    errors.collectedVolume = "Enter a valid volume (e.g. 2.5 mL).";
  }

  if (!values.collectionDate) {
    errors.collectionDate = "Collection date is required.";
  } else if (values.collectionDate > MOCK_TODAY_ISO) {
    errors.collectionDate = "Collection date cannot be in the future.";
  }

  if (!values.collectionTime) {
    errors.collectionTime = "Collection time is required.";
  }

  if (!values.collectedBy.trim()) {
    errors.collectedBy = "Collector name is required.";
  }

  return errors;
}

export function validateStatusReason(reason: string): string | undefined {
  const trimmed = reason.trim();
  if (!trimmed) {
    return "A reason is required before updating specimen status.";
  }
  if (trimmed.length < 5) {
    return "Provide a descriptive reason (at least 5 characters).";
  }
  return undefined;
}
