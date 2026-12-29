"use client";

import * as React from "react";

import {
  MOCK_LAB_DEPARTMENTS,
  MOCK_TEST_CATALOGUE,
} from "@/data/mock-test-catalogue";
import type {
  LabDepartment,
  LabTestDefinition,
} from "@/types/test-catalogue";

interface TestCatalogueContextValue {
  departments: LabDepartment[];
  tests: LabTestDefinition[];
  addTest: (test: LabTestDefinition) => void;
  updateTest: (id: string, updated: LabTestDefinition) => void;
  deleteTest: (id: string) => void;
  toggleTestStatus: (id: string) => LabTestDefinition | undefined;
  getTestByCode: (code: string) => LabTestDefinition | undefined;
}

const TestCatalogueContext =
  React.createContext<TestCatalogueContextValue | null>(null);

export function TestCatalogueProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [departments] = React.useState<LabDepartment[]>(MOCK_LAB_DEPARTMENTS);
  const [tests, setTests] = React.useState<LabTestDefinition[]>(
    MOCK_TEST_CATALOGUE
  );

  const addTest = React.useCallback((test: LabTestDefinition) => {
    setTests((prev) => [test, ...prev]);
  }, []);

  const updateTest = React.useCallback(
    (id: string, updated: LabTestDefinition) => {
      setTests((prev) => prev.map((t) => (t.id === id ? updated : t)));
    },
    []
  );

  const deleteTest = React.useCallback((id: string) => {
    setTests((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTestStatus = React.useCallback(
    (id: string) => {
      let toggled: LabTestDefinition | undefined;
      setTests((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          toggled = {
            ...t,
            status: t.status === "Active" ? "Inactive" : "Active",
          };
          return toggled;
        })
      );
      return toggled;
    },
    []
  );

  const getTestByCode = React.useCallback(
    (code: string) =>
      tests.find(
        (t) => t.testCode.toLowerCase() === code.trim().toLowerCase()
      ),
    [tests]
  );

  const value = React.useMemo(
    () => ({
      departments,
      tests,
      addTest,
      updateTest,
      deleteTest,
      toggleTestStatus,
      getTestByCode,
    }),
    [
      departments,
      tests,
      addTest,
      updateTest,
      deleteTest,
      toggleTestStatus,
      getTestByCode,
    ]
  );

  return (
    <TestCatalogueContext.Provider value={value}>
      {children}
    </TestCatalogueContext.Provider>
  );
}

export function useTestCatalogue(): TestCatalogueContextValue {
  const ctx = React.useContext(TestCatalogueContext);
  if (!ctx) {
    throw new Error(
      "useTestCatalogue must be used within a TestCatalogueProvider"
    );
  }
  return ctx;
}
