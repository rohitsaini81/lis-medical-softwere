import { MOCK_TODAY_ISO } from "@/data/mock-patients";
import type {
  LabDepartment,
  LabTestDefinition,
  ReferenceRangeRule,
  TestParameter,
  TestPriorityAvailability,
  TestStatus,
} from "@/types/test-catalogue";

export interface TestFormValues {
  testCode: string;
  testName: string;
  departmentId: string;
  category: string;
  description: string;
  status: TestStatus;
  specimenType: string;
  collectionContainer: string;
  minSampleVolume: string;
  collectionInstructions: string;
  storageInstructions: string;
  price: string;
  tatDisplay: string;
  tatHours: string;
  priorityAvailability: TestPriorityAvailability;
  parameters: TestParameter[];
}

export interface TestFormErrors {
  testCode?: string;
  testName?: string;
  departmentId?: string;
  category?: string;
  specimenType?: string;
  collectionContainer?: string;
  minSampleVolume?: string;
  price?: string;
  tatDisplay?: string;
  tatHours?: string;
  parameters?: string;
  parameterErrors?: Record<
    string,
    {
      name?: string;
      code?: string;
      critical?: string;
      ranges?: string;
    }
  >;
}

/**
 * Generates a unique mock test code scoped to the selected department (e.g. HEM-104).
 */
export function generateUniqueTestCode(
  departmentCode: string,
  existingTests: LabTestDefinition[]
): string {
  const prefix = (departmentCode || "TST").trim().toUpperCase();
  const existingCodes = new Set(
    existingTests.map((t) => t.testCode.trim().toUpperCase())
  );

  const maxNum = existingTests.reduce((max, t) => {
    const match = new RegExp(`^${prefix}-(\\d+)$`, "i").exec(t.testCode.trim());
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 100);

  let next = maxNum + 1;
  while (existingCodes.has(`${prefix}-${next}`)) {
    next += 1;
  }
  return `${prefix}-${next}`;
}

/**
 * Formats a single reference range rule into a human-readable string.
 */
export function formatReferenceRule(
  rule: ReferenceRangeRule,
  dataType: TestParameter["dataType"],
  unit: string
): string {
  const ageTag =
    rule.minAgeYears !== undefined && rule.maxAgeYears !== undefined
      ? ` (${rule.minAgeYears}–${rule.maxAgeYears} yrs)`
      : rule.minAgeYears !== undefined
        ? ` (${rule.minAgeYears}+ yrs)`
        : rule.maxAgeYears !== undefined
          ? ` (≤${rule.maxAgeYears} yrs)`
          : "";

  const genderTag = rule.gender !== "All" ? ` · ${rule.gender}` : "";
  const prefix = `${rule.label || "Range"}${genderTag}${ageTag}`;

  if (dataType === "Numeric") {
    const min = rule.minValue?.trim();
    const max = rule.maxValue?.trim();
    if (min && max) {
      return `${prefix}: ${min} – ${max}${unit ? ` ${unit}` : ""}`;
    }
    if (min) return `${prefix}: ≥ ${min}${unit ? ` ${unit}` : ""}`;
    if (max) return `${prefix}: ≤ ${max}${unit ? ` ${unit}` : ""}`;
    return `${prefix}: Not set`;
  }

  return rule.textRange?.trim()
    ? `${prefix}: ${rule.textRange.trim()}`
    : `${prefix}: Qualitative`;
}

/**
 * Validates all sections of the Add/Edit Test form, including duplicate codes and parameters.
 */
export function validateTestForm(
  values: TestFormValues,
  existingTests: LabTestDefinition[],
  ignoreTestId?: string
): TestFormErrors {
  const errors: TestFormErrors = {};

  const code = values.testCode.trim().toUpperCase();
  if (!code) {
    errors.testCode = "Test code is required.";
  } else if (!/^[A-Z0-9-]{3,20}$/.test(code)) {
    errors.testCode = "Use 3–20 uppercase letters, numbers, or hyphens (e.g. HEM-104).";
  } else if (
    existingTests.some(
      (t) =>
        t.id !== ignoreTestId &&
        t.testCode.trim().toUpperCase() === code
    )
  ) {
    errors.testCode = `Test code ${code} already exists in the catalogue.`;
  }

  if (!values.testName.trim()) {
    errors.testName = "Test name is required.";
  } else if (values.testName.trim().length < 2) {
    errors.testName = "Test name must be at least 2 characters.";
  }

  if (!values.departmentId) {
    errors.departmentId = "Please select a department.";
  }

  if (!values.category.trim()) {
    errors.category = "Category is required.";
  }

  if (!values.specimenType.trim()) {
    errors.specimenType = "Specimen type is required.";
  }

  if (!values.collectionContainer.trim()) {
    errors.collectionContainer = "Collection container is required.";
  }

  if (!values.minSampleVolume.trim()) {
    errors.minSampleVolume = "Minimum sample volume is required.";
  }

  const parsedPrice = Number(values.price);
  if (!values.price.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    errors.price = "Enter a valid positive test price.";
  }

  if (!values.tatDisplay.trim()) {
    errors.tatDisplay = "Expected TAT label is required (e.g. 4 hrs).";
  }

  const parsedTatHours = Number(values.tatHours);
  if (!values.tatHours.trim() || Number.isNaN(parsedTatHours) || parsedTatHours <= 0) {
    errors.tatHours = "Enter processing hours (> 0) for sorting.";
  }

  if (values.parameters.length === 0) {
    errors.parameters = "Add at least one test parameter.";
  } else {
    const paramErrors: NonNullable<TestFormErrors["parameterErrors"]> = {};
    const seenCodes = new Set<string>();

    for (const param of values.parameters) {
      const pErr: {
        name?: string;
        code?: string;
        critical?: string;
        ranges?: string;
      } = {};

      if (!param.name.trim()) {
        pErr.name = "Parameter name is required.";
      }

      const pCode = param.code.trim().toUpperCase();
      if (!pCode) {
        pErr.code = "Parameter code is required.";
      } else if (seenCodes.has(pCode)) {
        pErr.code = `Duplicate parameter code "${pCode}" in this test.`;
      } else {
        seenCodes.add(pCode);
      }

      if (param.dataType === "Numeric") {
        const critLow = param.criticalLow?.trim() ? Number(param.criticalLow) : null;
        const critHigh = param.criticalHigh?.trim() ? Number(param.criticalHigh) : null;
        if (
          (param.criticalLow?.trim() && Number.isNaN(critLow)) ||
          (param.criticalHigh?.trim() && Number.isNaN(critHigh))
        ) {
          pErr.critical = "Critical values must be valid numbers.";
        } else if (critLow !== null && critHigh !== null && critLow >= critHigh) {
          pErr.critical = "Critical low must be less than critical high.";
        }

        for (const rule of param.referenceRanges) {
          const hasMin = Boolean(rule.minValue?.trim());
          const hasMax = Boolean(rule.maxValue?.trim());
          const minNum = hasMin ? Number(rule.minValue) : null;
          const maxNum = hasMax ? Number(rule.maxValue) : null;
          if ((hasMin && Number.isNaN(minNum)) || (hasMax && Number.isNaN(maxNum))) {
            pErr.ranges = "Numeric range bounds must be valid numbers.";
            break;
          }
          if (minNum !== null && maxNum !== null && minNum > maxNum) {
            pErr.ranges = `Range "${rule.label || "Rule"}" has min greater than max.`;
            break;
          }
        }
      }

      if (Object.keys(pErr).length > 0) {
        paramErrors[param.id] = pErr;
      }
    }

    if (Object.keys(paramErrors).length > 0) {
      errors.parameterErrors = paramErrors;
    }
  }

  return errors;
}

export function buildLabTestDefinition(
  values: TestFormValues,
  departments: LabDepartment[],
  existingTest?: LabTestDefinition
): LabTestDefinition {
  const dept = departments.find((d) => d.id === values.departmentId);
  const sortedParams = [...values.parameters]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((p, idx) => ({
      ...p,
      name: p.name.trim(),
      code: p.code.trim().toUpperCase(),
      unit: p.unit.trim(),
      criticalLow: p.criticalLow?.trim() || undefined,
      criticalHigh: p.criticalHigh?.trim() || undefined,
      displayOrder: idx + 1,
    }));

  return {
    id:
      existingTest?.id ??
      `test-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    testCode: values.testCode.trim().toUpperCase(),
    testName: values.testName.trim(),
    departmentId: values.departmentId,
    departmentName: dept?.name ?? existingTest?.departmentName ?? "General",
    category: values.category.trim(),
    description: values.description.trim(),
    status: values.status,
    specimenType: values.specimenType.trim(),
    collectionContainer: values.collectionContainer.trim(),
    minSampleVolume: values.minSampleVolume.trim(),
    collectionInstructions: values.collectionInstructions.trim() || "Standard collection protocol.",
    storageInstructions: values.storageInstructions.trim() || "Store at 2–8°C.",
    price: Number(values.price),
    tatDisplay: values.tatDisplay.trim(),
    tatHours: Number(values.tatHours),
    priorityAvailability: values.priorityAvailability,
    parameters: sortedParams,
    updatedAt: MOCK_TODAY_ISO,
  };
}
