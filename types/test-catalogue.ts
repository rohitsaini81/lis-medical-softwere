export type TestStatus = "Active" | "Inactive";

export type ParameterDataType = "Numeric" | "Text" | "Boolean";

export type ReferenceGender = "All" | "Male" | "Female";

export type TestPriorityAvailability = "Normal & Urgent" | "Normal Only";

export interface LabDepartment {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface ReferenceRangeRule {
  id: string;
  label: string;
  gender: ReferenceGender;
  minAgeYears?: number;
  maxAgeYears?: number;
  minValue?: string;
  maxValue?: string;
  textRange?: string;
}

export interface TestParameter {
  id: string;
  name: string;
  code: string;
  dataType: ParameterDataType;
  unit: string;
  referenceRanges: ReferenceRangeRule[];
  criticalLow?: string;
  criticalHigh?: string;
  displayOrder: number;
}

export interface LabTestDefinition {
  id: string;
  testCode: string;
  testName: string;
  departmentId: string;
  departmentName: string;
  category: string;
  description: string;
  status: TestStatus;
  specimenType: string;
  collectionContainer: string;
  minSampleVolume: string;
  collectionInstructions: string;
  storageInstructions: string;
  price: number;
  tatDisplay: string;
  tatHours: number;
  priorityAvailability: TestPriorityAvailability;
  parameters: TestParameter[];
  updatedAt: string;
}
