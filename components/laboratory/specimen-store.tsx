"use client";

import * as React from "react";

import { INITIAL_SPECIMENS } from "@/data/mock-specimens";
import { useTestCatalogue } from "@/components/laboratory/test-catalogue-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";
import {
  buildInitialSpecimensForOrder,
  generateUniqueSpecimenId,
  type CollectionFormValues,
} from "@/lib/specimen-validation";
import type { LabSpecimen } from "@/types/specimen";
import type { LabTestDefinition } from "@/types/test-catalogue";
import type { LabTestOrder } from "@/types/test-order";

interface SpecimenStoreContextValue {
  specimens: LabSpecimen[];
  getSpecimensByOrderId: (orderId: string) => LabSpecimen[];
  recordSpecimenCollection: (
    specimenId: string,
    orderId: string,
    values: CollectionFormValues
  ) => void;
  finalizeSpecimenCollection: (specimenId: string, orderId: string) => void;
  updateSpecimenWithReason: (
    specimenId: string,
    orderId: string,
    status: "Rejected" | "Recollection Required",
    reason: string
  ) => void;
  splitSpecimenTest: (
    specimenId: string,
    orderId: string,
    testIdToSplit: string
  ) => LabSpecimen | null;
  generateBarcode: (specimenId: string) => string | undefined;
  markBarcodesPrinted: (specimenIds: string[]) => void;
}

const SpecimenStoreContext =
  React.createContext<SpecimenStoreContextValue | null>(null);

function formatNowTimestamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `18 Dec 2026 · ${hh}:${mm}`;
}

function deriveMissingSpecimensForOrders(
  orders: LabTestOrder[],
  catalogueTests: LabTestDefinition[],
  persistedSpecimens: LabSpecimen[]
): LabSpecimen[] {
  const ordersWithPersisted = new Set(
    persistedSpecimens.map((s) => s.orderId)
  );
  const derived: LabSpecimen[] = [];

  for (const order of orders) {
    if (order.orderStatus !== "Confirmed") continue;
    if (ordersWithPersisted.has(order.orderId)) continue;

    const batch = buildInitialSpecimensForOrder(order, catalogueTests, [
      ...persistedSpecimens,
      ...derived,
    ]);
    // Give newly derived orders deterministic IDs derived from orderId + index
    const orderSuffix = order.orderId.replace(/^ORD-/i, "");
    batch.forEach((spc, idx) => {
      derived.push({
        ...spc,
        id: `spc-auto-${order.orderId}-${idx + 1}`,
        specimenId: `SPC-${orderSuffix}-${idx + 1}`,
      });
    });
  }

  return derived;
}

export function SpecimenStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { orders } = useTestOrders();
  const { tests: catalogueTests } = useTestCatalogue();
  const [persistedSpecimens, setPersistedSpecimens] =
    React.useState<LabSpecimen[]>(INITIAL_SPECIMENS);

  const specimens = React.useMemo(() => {
    const derived = deriveMissingSpecimensForOrders(
      orders,
      catalogueTests,
      persistedSpecimens
    );
    return [...persistedSpecimens, ...derived];
  }, [orders, catalogueTests, persistedSpecimens]);

  const ensureOrderMaterialized = React.useCallback(
    (prev: LabSpecimen[], orderId: string): LabSpecimen[] => {
      if (prev.some((s) => s.orderId === orderId)) return prev;
      const order = orders.find((o) => o.orderId === orderId);
      if (!order) return prev;
      const derived = deriveMissingSpecimensForOrders(
        [order],
        catalogueTests,
        prev
      );
      return [...prev, ...derived];
    },
    [orders, catalogueTests]
  );

  const getSpecimensByOrderId = React.useCallback(
    (orderId: string) =>
      specimens.filter(
        (s) => s.orderId.toLowerCase() === orderId.trim().toLowerCase()
      ),
    [specimens]
  );

  const recordSpecimenCollection = React.useCallback(
    (specimenId: string, orderId: string, values: CollectionFormValues) => {
      const timestamp = formatNowTimestamp();
      setPersistedSpecimens((prev) => {
        const base = ensureOrderMaterialized(prev, orderId);
        return base.map((s) =>
          s.id === specimenId
            ? {
                ...s,
                status: "Collected",
                collectedVolume: values.collectedVolume.trim(),
                collectionDate: values.collectionDate,
                collectionTime: values.collectionTime,
                collectedBy: values.collectedBy.trim(),
                collectionLocation: values.collectionLocation.trim() || undefined,
                collectionNotes: values.collectionNotes.trim() || undefined,
                reason: undefined,
                finalized: false,
                updatedAt: timestamp,
              }
            : s
        );
      });
    },
    [ensureOrderMaterialized]
  );

  const finalizeSpecimenCollection = React.useCallback(
    (specimenId: string, orderId: string) => {
      const timestamp = formatNowTimestamp();
      setPersistedSpecimens((prev) => {
        const base = ensureOrderMaterialized(prev, orderId);
        return base.map((s) =>
          s.id === specimenId
            ? {
                ...s,
                finalized: true,
                updatedAt: timestamp,
              }
            : s
        );
      });
    },
    [ensureOrderMaterialized]
  );

  const updateSpecimenWithReason = React.useCallback(
    (
      specimenId: string,
      orderId: string,
      status: "Rejected" | "Recollection Required",
      reason: string
    ) => {
      const timestamp = formatNowTimestamp();
      setPersistedSpecimens((prev) => {
        const base = ensureOrderMaterialized(prev, orderId);
        return base.map((s) =>
          s.id === specimenId
            ? {
                ...s,
                status,
                reason: reason.trim(),
                finalized: false,
                updatedAt: timestamp,
              }
            : s
        );
      });
    },
    [ensureOrderMaterialized]
  );

  const splitSpecimenTest = React.useCallback(
    (specimenId: string, orderId: string, testIdToSplit: string) => {
      let createdSpecimen: LabSpecimen | null = null;
      setPersistedSpecimens((prev) => {
        const base = ensureOrderMaterialized(prev, orderId);
        const source = base.find((s) => s.id === specimenId);
        if (
          !source ||
          source.linkedTestIds.length <= 1 ||
          !source.linkedTestIds.includes(testIdToSplit)
        ) {
          return base;
        }

        const cat = catalogueTests.find((t) => t.id === testIdToSplit);
        const newSpc: LabSpecimen = {
          id: `spc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          specimenId: generateUniqueSpecimenId(base),
          orderId: source.orderId,
          patientId: source.patientId,
          specimenType: cat?.specimenType ?? source.specimenType,
          collectionContainer:
            cat?.collectionContainer ?? source.collectionContainer,
          requiredVolume: cat?.minSampleVolume ?? source.requiredVolume,
          collectionInstructions:
            cat?.collectionInstructions ?? source.collectionInstructions,
          linkedTestIds: [testIdToSplit],
          status: "Pending",
          finalized: false,
        };
        createdSpecimen = newSpc;

        return [
          ...base.map((s) =>
            s.id === specimenId
              ? {
                  ...s,
                  linkedTestIds: s.linkedTestIds.filter(
                    (id) => id !== testIdToSplit
                  ),
                }
              : s
          ),
          newSpc,
        ];
      });
      return createdSpecimen;
    },
    [ensureOrderMaterialized, catalogueTests]
  );

  const generateBarcode = React.useCallback((specimenId: string) => {
    const target = specimens.find((s) => s.id === specimenId);
    if (!target) return undefined;
    if (target.barcodeValue) return target.barcodeValue;
    const value = `LF${target.specimenId.replace(/[^A-Z0-9]/gi, "")}`;
    if (specimens.some((s) => s.id !== specimenId && s.barcodeValue === value)) return undefined;
    setPersistedSpecimens((prev) => {
      const base = prev.some((s) => s.id === specimenId) ? prev : [...prev, target];
      return base.map((s) => s.id === specimenId ? { ...s, barcodeValue: value, barcodeGeneratedAt: new Date().toISOString() } : s);
    });
    return value;
  }, [specimens]);

  const markBarcodesPrinted = React.useCallback((specimenIds: string[]) => {
    const ids = new Set(specimenIds);
    setPersistedSpecimens((prev) => prev.map((s) => ids.has(s.id) && s.barcodeValue ? { ...s, barcodePrintedAt: new Date().toISOString() } : s));
  }, []);

  const value = React.useMemo(
    () => ({
      specimens,
      getSpecimensByOrderId,
      recordSpecimenCollection,
      finalizeSpecimenCollection,
      updateSpecimenWithReason,
      splitSpecimenTest,
      generateBarcode,
      markBarcodesPrinted,
    }),
    [
      specimens,
      getSpecimensByOrderId,
      recordSpecimenCollection,
      finalizeSpecimenCollection,
      updateSpecimenWithReason,
      splitSpecimenTest,
      generateBarcode,
      markBarcodesPrinted,
    ]
  );

  return (
    <SpecimenStoreContext.Provider value={value}>
      {children}
    </SpecimenStoreContext.Provider>
  );
}

export function useSpecimens(): SpecimenStoreContextValue {
  const ctx = React.useContext(SpecimenStoreContext);
  if (!ctx) {
    throw new Error("useSpecimens must be used within a SpecimenStoreProvider");
  }
  return ctx;
}
