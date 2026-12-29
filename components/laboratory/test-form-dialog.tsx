"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Textarea,
  useToast,
} from "@/components/ui";
import { SPECIMEN_TYPE_OPTIONS } from "@/data/mock-test-catalogue";
import {
  buildLabTestDefinition,
  generateUniqueTestCode,
  validateTestForm,
  type TestFormErrors,
  type TestFormValues,
} from "@/lib/test-catalogue-validation";
import { useTestCatalogue } from "@/components/laboratory/test-catalogue-store";
import type {
  LabDepartment,
  LabTestDefinition,
  ParameterDataType,
  ReferenceGender,
  ReferenceRangeRule,
  TestParameter,
  TestPriorityAvailability,
  TestStatus,
} from "@/types/test-catalogue";

function createBlankRange(dataType: ParameterDataType): ReferenceRangeRule {
  return {
    id: `rr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: dataType === "Numeric" ? "General" : "Expected",
    gender: "All",
    minValue: dataType === "Numeric" ? "" : undefined,
    maxValue: dataType === "Numeric" ? "" : undefined,
    textRange: dataType === "Numeric" ? undefined : "",
  };
}

function createBlankParameter(order: number): TestParameter {
  return {
    id: `prm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: "",
    code: "",
    dataType: "Numeric",
    unit: "",
    criticalLow: "",
    criticalHigh: "",
    displayOrder: order,
    referenceRanges: [createBlankRange("Numeric")],
  };
}

function createInitialValues(
  departments: LabDepartment[],
  tests: LabTestDefinition[],
  initialTest?: LabTestDefinition
): TestFormValues {
  if (initialTest) {
    return {
      testCode: initialTest.testCode,
      testName: initialTest.testName,
      departmentId: initialTest.departmentId,
      category: initialTest.category,
      description: initialTest.description,
      status: initialTest.status,
      specimenType: initialTest.specimenType,
      collectionContainer: initialTest.collectionContainer,
      minSampleVolume: initialTest.minSampleVolume,
      collectionInstructions: initialTest.collectionInstructions,
      storageInstructions: initialTest.storageInstructions,
      price: String(initialTest.price),
      tatDisplay: initialTest.tatDisplay,
      tatHours: String(initialTest.tatHours),
      priorityAvailability: initialTest.priorityAvailability,
      parameters: initialTest.parameters.map((p) => ({
        ...p,
        criticalLow: p.criticalLow ?? "",
        criticalHigh: p.criticalHigh ?? "",
        referenceRanges: p.referenceRanges.map((r) => ({ ...r })),
      })),
    };
  }

  const defaultDept = departments[0];
  return {
    testCode: generateUniqueTestCode(defaultDept?.code ?? "LAB", tests),
    testName: "",
    departmentId: defaultDept?.id ?? "",
    category: "",
    description: "",
    status: "Active",
    specimenType: "Serum",
    collectionContainer: "",
    minSampleVolume: "",
    collectionInstructions: "",
    storageInstructions: "",
    price: "",
    tatDisplay: "4 hrs",
    tatHours: "4",
    priorityAvailability: "Normal & Urgent",
    parameters: [createBlankParameter(1)],
  };
}

export interface TestFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTest?: LabTestDefinition;
  onSaved?: (test: LabTestDefinition) => void;
}

export function TestFormDialog({
  open,
  onOpenChange,
  initialTest,
  onSaved,
}: TestFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>
            {initialTest
              ? `Edit Test · ${initialTest.testCode}`
              : "Add New Laboratory Test"}
          </DialogTitle>
          <DialogDescription>
            Configure test metadata, specimen requirements, turnaround pricing, and result parameters (demonstration configuration).
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {open && (
            <TestFormInner
              initialTest={initialTest}
              onCancel={() => onOpenChange(false)}
              onSaved={(saved) => {
                onOpenChange(false);
                onSaved?.(saved);
              }}
            />
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

const FIELD_INPUT_IDS: Partial<Record<keyof TestFormErrors, string>> = {
  testCode: "test-form-code",
  testName: "test-form-name",
  departmentId: "test-form-dept",
  category: "test-form-category",
  specimenType: "test-form-specimen",
  collectionContainer: "test-form-container",
  minSampleVolume: "test-form-volume",
  price: "test-form-price",
  tatDisplay: "test-form-tat-label",
  tatHours: "test-form-tat-hours",
};

function TestFormInner({
  initialTest,
  onCancel,
  onSaved,
}: {
  initialTest?: LabTestDefinition;
  onCancel: () => void;
  onSaved: (test: LabTestDefinition) => void;
}) {
  const isEditMode = Boolean(initialTest);
  const { departments, tests, addTest, updateTest } = useTestCatalogue();
  const { toast } = useToast();

  const [values, setValues] = React.useState<TestFormValues>(() =>
    createInitialValues(departments, tests, initialTest)
  );
  const [errors, setErrors] = React.useState<TestFormErrors>({});
  const [codeManuallyEdited, setCodeManuallyEdited] = React.useState(false);

  const updateField = <K extends keyof TestFormValues>(
    field: K,
    value: TestFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field as keyof TestFormErrors];
      return next;
    });
  };

  const handleDepartmentChange = (deptId: string) => {
    const dept = departments.find((d) => d.id === deptId);
    setValues((prev) => ({
      ...prev,
      departmentId: deptId,
      testCode:
        !isEditMode && !codeManuallyEdited && dept
          ? generateUniqueTestCode(dept.code, tests)
          : prev.testCode,
    }));
    setErrors((prev) => ({ ...prev, departmentId: undefined, testCode: undefined }));
  };

  const handleRegenerateCode = () => {
    const dept = departments.find((d) => d.id === values.departmentId);
    setCodeManuallyEdited(false);
    updateField("testCode", generateUniqueTestCode(dept?.code ?? "LAB", tests));
  };

  const updateParameter = (
    paramId: string,
    updater: (param: TestParameter) => TestParameter
  ) => {
    setValues((prev) => ({
      ...prev,
      parameters: prev.parameters.map((p) => (p.id === paramId ? updater(p) : p)),
    }));
    setErrors((prev) => {
      if (!prev.parameterErrors?.[paramId] && !prev.parameters) return prev;
      const nextParamErrors = { ...prev.parameterErrors };
      delete nextParamErrors[paramId];
      return {
        ...prev,
        parameters: undefined,
        parameterErrors:
          Object.keys(nextParamErrors).length > 0 ? nextParamErrors : undefined,
      };
    });
  };

  const addParameter = () => {
    setValues((prev) => ({
      ...prev,
      parameters: [
        ...prev.parameters,
        createBlankParameter(prev.parameters.length + 1),
      ],
    }));
  };

  const removeParameter = (paramId: string) => {
    setValues((prev) => {
      const remaining = prev.parameters
        .filter((p) => p.id !== paramId)
        .map((p, idx) => ({ ...p, displayOrder: idx + 1 }));
      return { ...prev, parameters: remaining };
    });
  };

  const moveParameter = (index: number, direction: -1 | 1) => {
    setValues((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.parameters.length) return prev;
      const next = [...prev.parameters];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return {
        ...prev,
        parameters: next.map((p, idx) => ({ ...p, displayOrder: idx + 1 })),
      };
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateTestForm(values, tests, initialTest?.id);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = (
        Object.keys(FIELD_INPUT_IDS) as (keyof TestFormErrors)[]
      ).find((key) => Boolean(validationErrors[key]));
      const targetId = firstKey ? FIELD_INPUT_IDS[firstKey] : undefined;
      if (targetId) {
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    const built = buildLabTestDefinition(values, departments, initialTest);
    if (initialTest) {
      updateTest(initialTest.id, built);
      toast({
        tone: "success",
        title: "Test updated",
        description: `${built.testName} (${built.testCode}) saved to catalogue.`,
      });
    } else {
      addTest(built);
      toast({
        tone: "success",
        title: "Test added to catalogue",
        description: `${built.testName} (${built.testCode}) is now available.`,
      });
    }
    onSaved(built);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Section 1: Basic Information */}
      <div className="space-y-3.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Basic Information</h3>
          <p className="text-xs text-muted-foreground">
            Test identity, department classification, and active catalogue availability.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <FormField
            label="Test Name"
            htmlFor="test-form-name"
            required
            error={errors.testName}
            className="sm:col-span-2"
          >
            <Input
              id="test-form-name"
              autoFocus
              placeholder="e.g. Complete Blood Count (CBC)"
              value={values.testName}
              onChange={(e) => updateField("testName", e.target.value)}
              error={Boolean(errors.testName)}
            />
          </FormField>

          <FormField
            label="Test Status"
            htmlFor="test-form-status"
            required
          >
            <Select
              value={values.status}
              onValueChange={(v) => updateField("status", v as TestStatus)}
            >
              <SelectTrigger id="test-form-status" aria-label="Test status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Department"
            htmlFor="test-form-dept"
            required
            error={errors.departmentId}
          >
            <Select
              value={values.departmentId}
              onValueChange={handleDepartmentChange}
            >
              <SelectTrigger
                id="test-form-dept"
                error={Boolean(errors.departmentId)}
                aria-label="Department"
              >
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Category"
            htmlFor="test-form-category"
            required
            error={errors.category}
          >
            <Input
              id="test-form-category"
              placeholder="e.g. Organ Panel, Single Assay"
              value={values.category}
              onChange={(e) => updateField("category", e.target.value)}
              error={Boolean(errors.category)}
            />
          </FormField>

          <FormField
            label="Unique Test Code"
            htmlFor="test-form-code"
            required
            error={errors.testCode}
          >
            <div className="flex items-center gap-1.5">
              <Input
                id="test-form-code"
                value={values.testCode}
                onChange={(e) => {
                  setCodeManuallyEdited(true);
                  updateField("testCode", e.target.value.toUpperCase());
                }}
                error={Boolean(errors.testCode)}
                className="font-mono font-medium"
              />
              {!isEditMode && (
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={handleRegenerateCode}
                  aria-label="Regenerate unique test code"
                  title="Regenerate unique code"
                >
                  <RefreshCw aria-hidden="true" />
                </Button>
              )}
            </div>
          </FormField>
        </div>

        <FormField label="Description" htmlFor="test-form-desc">
          <Textarea
            id="test-form-desc"
            placeholder="Brief scope of the assay or panel..."
            value={values.description}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </FormField>
      </div>

      <Separator />

      {/* Section 2: Specimen Information */}
      <div className="space-y-3.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Specimen Information
          </h3>
          <p className="text-xs text-muted-foreground">
            Collection container, minimum volume, and handling requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <FormField
            label="Specimen Type"
            htmlFor="test-form-specimen"
            required
            error={errors.specimenType}
          >
            <Select
              value={values.specimenType}
              onValueChange={(v) => updateField("specimenType", v)}
            >
              <SelectTrigger
                id="test-form-specimen"
                error={Boolean(errors.specimenType)}
                aria-label="Specimen type"
              >
                <SelectValue placeholder="Select specimen type" />
              </SelectTrigger>
              <SelectContent>
                {SPECIMEN_TYPE_OPTIONS.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Collection Container"
            htmlFor="test-form-container"
            required
            error={errors.collectionContainer}
          >
            <Input
              id="test-form-container"
              placeholder="e.g. Yellow Top SST Tube (4 mL)"
              value={values.collectionContainer}
              onChange={(e) => updateField("collectionContainer", e.target.value)}
              error={Boolean(errors.collectionContainer)}
            />
          </FormField>

          <FormField
            label="Minimum Sample Volume"
            htmlFor="test-form-volume"
            required
            error={errors.minSampleVolume}
          >
            <Input
              id="test-form-volume"
              placeholder="e.g. 2.0 mL"
              value={values.minSampleVolume}
              onChange={(e) => updateField("minSampleVolume", e.target.value)}
              error={Boolean(errors.minSampleVolume)}
              className="tabular-nums"
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormField
            label="Collection Instructions"
            htmlFor="test-form-collect-instr"
          >
            <Input
              id="test-form-collect-instr"
              placeholder="e.g. Fasting 8–12 hours, avoid hemolysis"
              value={values.collectionInstructions}
              onChange={(e) =>
                updateField("collectionInstructions", e.target.value)
              }
            />
          </FormField>

          <FormField
            label="Storage Instructions"
            htmlFor="test-form-storage-instr"
          >
            <Input
              id="test-form-storage-instr"
              placeholder="e.g. Store at 2–8°C up to 24 hours"
              value={values.storageInstructions}
              onChange={(e) => updateField("storageInstructions", e.target.value)}
            />
          </FormField>
        </div>
      </div>

      <Separator />

      {/* Section 3: Pricing & Processing */}
      <div className="space-y-3.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Pricing &amp; Processing
          </h3>
          <p className="text-xs text-muted-foreground">
            Catalogue pricing, expected turnaround time (TAT), and urgent availability.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <FormField
            label="Test Price (₹)"
            htmlFor="test-form-price"
            required
            error={errors.price}
          >
            <Input
              id="test-form-price"
              type="number"
              min="1"
              step="1"
              placeholder="450"
              value={values.price}
              onChange={(e) => updateField("price", e.target.value)}
              error={Boolean(errors.price)}
              className="tabular-nums"
            />
          </FormField>

          <FormField
            label="Expected TAT Label"
            htmlFor="test-form-tat-label"
            required
            error={errors.tatDisplay}
          >
            <Input
              id="test-form-tat-label"
              placeholder="e.g. 4 hrs, 24 hrs"
              value={values.tatDisplay}
              onChange={(e) => updateField("tatDisplay", e.target.value)}
              error={Boolean(errors.tatDisplay)}
            />
          </FormField>

          <FormField
            label="Processing Hours"
            htmlFor="test-form-tat-hours"
            required
            error={errors.tatHours}
            hint="Numeric hours used for sorting"
          >
            <Input
              id="test-form-tat-hours"
              type="number"
              min="0.5"
              step="0.5"
              placeholder="4"
              value={values.tatHours}
              onChange={(e) => updateField("tatHours", e.target.value)}
              error={Boolean(errors.tatHours)}
              className="tabular-nums"
            />
          </FormField>

          <FormField label="Priority Availability" htmlFor="test-form-priority">
            <Select
              value={values.priorityAvailability}
              onValueChange={(v) =>
                updateField("priorityAvailability", v as TestPriorityAvailability)
              }
            >
              <SelectTrigger id="test-form-priority" aria-label="Priority availability">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Normal & Urgent">Normal &amp; Urgent</SelectItem>
                <SelectItem value="Normal Only">Normal Only</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </div>

      <Separator />

      {/* Section 4: Test Parameters */}
      <div className="space-y-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Test Parameters ({values.parameters.length})
            </h3>
            <p className="text-xs text-muted-foreground">
              Define measurable or qualitative parameters and configurable age/gender reference ranges.
            </p>
          </div>

          <Button type="button" size="sm" variant="outline" onClick={addParameter}>
            <Plus aria-hidden="true" />
            Add Parameter
          </Button>
        </div>

        {errors.parameters && (
          <p role="alert" className="text-xs font-medium text-danger-text">
            {errors.parameters}
          </p>
        )}

        <div className="space-y-3">
          {values.parameters.map((param, idx) => {
            const pErr = errors.parameterErrors?.[param.id];
            const isNumeric = param.dataType === "Numeric";

            return (
              <div
                key={param.id}
                className="rounded-md border border-border bg-surface-subtle/40 p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" size="sm" className="font-mono tabular-nums">
                      #{param.displayOrder}
                    </Badge>
                    <span className="text-xs font-semibold text-foreground">
                      {param.name.trim() || `Parameter ${idx + 1}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={idx === 0}
                      onClick={() => moveParameter(idx, -1)}
                      aria-label="Move parameter up"
                    >
                      <ArrowUp aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={idx === values.parameters.length - 1}
                      onClick={() => moveParameter(idx, 1)}
                      aria-label="Move parameter down"
                    >
                      <ArrowDown aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={values.parameters.length <= 1}
                      onClick={() => removeParameter(param.id)}
                      aria-label={`Remove parameter ${param.name || idx + 1}`}
                      className="text-danger-text hover:bg-danger-bg"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <FormField
                    label="Parameter Name"
                    required
                    error={pErr?.name}
                  >
                    <Input
                      size="sm"
                      placeholder="e.g. Hemoglobin (Hb)"
                      value={param.name}
                      onChange={(e) =>
                        updateParameter(param.id, (p) => ({
                          ...p,
                          name: e.target.value,
                        }))
                      }
                      error={Boolean(pErr?.name)}
                    />
                  </FormField>

                  <FormField
                    label="Parameter Code"
                    required
                    error={pErr?.code}
                  >
                    <Input
                      size="sm"
                      placeholder="e.g. HGB"
                      value={param.code}
                      onChange={(e) =>
                        updateParameter(param.id, (p) => ({
                          ...p,
                          code: e.target.value.toUpperCase(),
                        }))
                      }
                      error={Boolean(pErr?.code)}
                      className="font-mono"
                    />
                  </FormField>

                  <FormField label="Result Data Type">
                    <Select
                      value={param.dataType}
                      onValueChange={(nextType) =>
                        updateParameter(param.id, (p) => ({
                          ...p,
                          dataType: nextType as ParameterDataType,
                          criticalLow: nextType === "Numeric" ? p.criticalLow : "",
                          criticalHigh: nextType === "Numeric" ? p.criticalHigh : "",
                          referenceRanges:
                            p.referenceRanges.length > 0
                              ? p.referenceRanges
                              : [createBlankRange(nextType as ParameterDataType)],
                        }))
                      }
                    >
                      <SelectTrigger size="sm" aria-label="Result data type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Numeric">Numeric</SelectItem>
                        <SelectItem value="Text">Text</SelectItem>
                        <SelectItem value="Boolean">Boolean</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField
                    label="Unit"
                    hint={isNumeric ? undefined : "Optional for text/boolean"}
                  >
                    <Input
                      size="sm"
                      placeholder={isNumeric ? "e.g. g/dL, mg/dL" : "Optional"}
                      value={param.unit}
                      onChange={(e) =>
                        updateParameter(param.id, (p) => ({
                          ...p,
                          unit: e.target.value,
                        }))
                      }
                    />
                  </FormField>
                </div>

                {isNumeric && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormField
                      label="Critical Low Value (optional)"
                      error={pErr?.critical}
                    >
                      <Input
                        size="sm"
                        placeholder="e.g. 7.0"
                        value={param.criticalLow ?? ""}
                        onChange={(e) =>
                          updateParameter(param.id, (p) => ({
                            ...p,
                            criticalLow: e.target.value,
                          }))
                        }
                        error={Boolean(pErr?.critical)}
                        className="font-mono tabular-nums"
                      />
                    </FormField>

                    <FormField label="Critical High Value (optional)">
                      <Input
                        size="sm"
                        placeholder="e.g. 20.0"
                        value={param.criticalHigh ?? ""}
                        onChange={(e) =>
                          updateParameter(param.id, (p) => ({
                            ...p,
                            criticalHigh: e.target.value,
                          }))
                        }
                        error={Boolean(pErr?.critical)}
                        className="font-mono tabular-nums"
                      />
                    </FormField>
                  </div>
                )}

                {/* Configurable Reference Ranges */}
                <div className="space-y-2 rounded-sm border border-border-subtle bg-surface p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground-secondary">
                      Reference Ranges ({param.referenceRanges.length})
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        updateParameter(param.id, (p) => ({
                          ...p,
                          referenceRanges: [
                            ...p.referenceRanges,
                            createBlankRange(p.dataType),
                          ],
                        }))
                      }
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      Add Range
                    </Button>
                  </div>

                  {pErr?.ranges && (
                    <p role="alert" className="text-xs font-medium text-danger-text">
                      {pErr.ranges}
                    </p>
                  )}

                  {param.referenceRanges.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No reference range required. Add one if this parameter has an expected range or value.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {param.referenceRanges.map((rule) => (
                        <div
                          key={rule.id}
                          className="grid grid-cols-1 gap-2 rounded-sm border border-border-subtle bg-surface-subtle/40 p-2 sm:grid-cols-12 sm:items-end"
                        >
                          <div className="sm:col-span-3">
                            <FormField label="Label">
                              <Input
                                size="sm"
                                placeholder="Adult Male / General"
                                value={rule.label}
                                onChange={(e) =>
                                  updateParameter(param.id, (p) => ({
                                    ...p,
                                    referenceRanges: p.referenceRanges.map((r) =>
                                      r.id === rule.id
                                        ? { ...r, label: e.target.value }
                                        : r
                                    ),
                                  }))
                                }
                              />
                            </FormField>
                          </div>

                          <div className="sm:col-span-2">
                            <FormField label="Gender">
                              <Select
                                value={rule.gender}
                                onValueChange={(g) =>
                                  updateParameter(param.id, (p) => ({
                                    ...p,
                                    referenceRanges: p.referenceRanges.map((r) =>
                                      r.id === rule.id
                                        ? { ...r, gender: g as ReferenceGender }
                                        : r
                                    ),
                                  }))
                                }
                              >
                                <SelectTrigger size="sm" aria-label="Reference gender">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="All">All</SelectItem>
                                  <SelectItem value="Male">Male</SelectItem>
                                  <SelectItem value="Female">Female</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormField>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 sm:col-span-2">
                            <FormField label="Min Age">
                              <Input
                                size="sm"
                                type="number"
                                min="0"
                                placeholder="0"
                                value={rule.minAgeYears ?? ""}
                                onChange={(e) =>
                                  updateParameter(param.id, (p) => ({
                                    ...p,
                                    referenceRanges: p.referenceRanges.map((r) =>
                                      r.id === rule.id
                                        ? {
                                            ...r,
                                            minAgeYears: e.target.value
                                              ? Number(e.target.value)
                                              : undefined,
                                          }
                                        : r
                                    ),
                                  }))
                                }
                                className="tabular-nums"
                              />
                            </FormField>
                            <FormField label="Max Age">
                              <Input
                                size="sm"
                                type="number"
                                min="0"
                                placeholder="120"
                                value={rule.maxAgeYears ?? ""}
                                onChange={(e) =>
                                  updateParameter(param.id, (p) => ({
                                    ...p,
                                    referenceRanges: p.referenceRanges.map((r) =>
                                      r.id === rule.id
                                        ? {
                                            ...r,
                                            maxAgeYears: e.target.value
                                              ? Number(e.target.value)
                                              : undefined,
                                          }
                                        : r
                                    ),
                                  }))
                                }
                                className="tabular-nums"
                              />
                            </FormField>
                          </div>

                          {isNumeric ? (
                            <div className="grid grid-cols-2 gap-1.5 sm:col-span-4">
                              <FormField label="Min Value">
                                <Input
                                  size="sm"
                                  placeholder="Min"
                                  value={rule.minValue ?? ""}
                                  onChange={(e) =>
                                    updateParameter(param.id, (p) => ({
                                      ...p,
                                      referenceRanges: p.referenceRanges.map((r) =>
                                        r.id === rule.id
                                          ? { ...r, minValue: e.target.value }
                                          : r
                                      ),
                                    }))
                                  }
                                  className="font-mono tabular-nums"
                                />
                              </FormField>
                              <FormField label="Max Value">
                                <Input
                                  size="sm"
                                  placeholder="Max"
                                  value={rule.maxValue ?? ""}
                                  onChange={(e) =>
                                    updateParameter(param.id, (p) => ({
                                      ...p,
                                      referenceRanges: p.referenceRanges.map((r) =>
                                        r.id === rule.id
                                          ? { ...r, maxValue: e.target.value }
                                          : r
                                      ),
                                    }))
                                  }
                                  className="font-mono tabular-nums"
                                />
                              </FormField>
                            </div>
                          ) : (
                            <div className="sm:col-span-4">
                              <FormField label="Expected Value (optional)">
                                <Input
                                  size="sm"
                                  placeholder="e.g. Negative, Clear"
                                  value={rule.textRange ?? ""}
                                  onChange={(e) =>
                                    updateParameter(param.id, (p) => ({
                                      ...p,
                                      referenceRanges: p.referenceRanges.map((r) =>
                                        r.id === rule.id
                                          ? { ...r, textRange: e.target.value }
                                          : r
                                      ),
                                    }))
                                  }
                                />
                              </FormField>
                            </div>
                          )}

                          <div className="flex justify-end sm:col-span-1">
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="ghost"
                              onClick={() =>
                                updateParameter(param.id, (p) => ({
                                  ...p,
                                  referenceRanges: p.referenceRanges.filter(
                                    (r) => r.id !== rule.id
                                  ),
                                }))
                              }
                              aria-label="Remove reference range"
                              className="text-muted-foreground hover:text-danger-text"
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-2 border-t border-border-subtle pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          <Check aria-hidden="true" />
          {isEditMode ? "Save Changes" : "Save Test"}
        </Button>
      </div>
    </form>
  );
}
