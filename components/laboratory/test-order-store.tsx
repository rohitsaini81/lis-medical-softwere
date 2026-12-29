"use client";

import * as React from "react";

import { INITIAL_TEST_ORDERS } from "@/data/mock-test-orders";
import type { LabTestOrder, TestOrderStatus } from "@/types/test-order";

interface TestOrderStoreContextValue {
  orders: LabTestOrder[];
  addOrder: (order: LabTestOrder) => void;
  updateOrderStatus: (id: string, nextStatus: TestOrderStatus) => void;
  getOrdersByPatientId: (patientId: string) => LabTestOrder[];
  getOrderById: (idOrOrderId: string) => LabTestOrder | undefined;
}

const TestOrderStoreContext =
  React.createContext<TestOrderStoreContextValue | null>(null);

export function TestOrderStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [orders, setOrders] = React.useState<LabTestOrder[]>(INITIAL_TEST_ORDERS);

  const addOrder = React.useCallback((order: LabTestOrder) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const updateOrderStatus = React.useCallback(
    (id: string, nextStatus: TestOrderStatus) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id ? { ...order, orderStatus: nextStatus } : order
        )
      );
    },
    []
  );

  const getOrdersByPatientId = React.useCallback(
    (patientId: string) =>
      orders.filter(
        (order) =>
          order.patientId.toLowerCase() === patientId.trim().toLowerCase()
      ),
    [orders]
  );

  const getOrderById = React.useCallback(
    (idOrOrderId: string) =>
      orders.find(
        (order) =>
          order.id === idOrOrderId ||
          order.orderId.toLowerCase() === idOrOrderId.trim().toLowerCase()
      ),
    [orders]
  );

  const value = React.useMemo(
    () => ({
      orders,
      addOrder,
      updateOrderStatus,
      getOrdersByPatientId,
      getOrderById,
    }),
    [orders, addOrder, updateOrderStatus, getOrdersByPatientId, getOrderById]
  );

  return (
    <TestOrderStoreContext.Provider value={value}>
      {children}
    </TestOrderStoreContext.Provider>
  );
}

export function useTestOrders(): TestOrderStoreContextValue {
  const ctx = React.useContext(TestOrderStoreContext);
  if (!ctx) {
    throw new Error(
      "useTestOrders must be used within a TestOrderStoreProvider"
    );
  }
  return ctx;
}
