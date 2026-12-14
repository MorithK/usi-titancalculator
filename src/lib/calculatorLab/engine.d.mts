export type LabResult = { label: string; value: number | string; unit: string };
export function calculate(id: string, input: Readonly<Record<string, unknown>>): LabResult[];
