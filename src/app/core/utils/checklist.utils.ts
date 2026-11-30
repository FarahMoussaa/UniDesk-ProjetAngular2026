import { RequiredDocument } from '../models/checklist.model';

export interface ChecklistSummary {
  done: number;
  total: number;
  percent: number;
}

/** Progress is computed on required documents only. */
export function computeProgress(
  documents: RequiredDocument[],
  checkedIds: number[],
): ChecklistSummary {
  const required = documents.filter((d) => d.required);
  const done = required.filter((d) => checkedIds.includes(d.id)).length;
  const total = required.length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}
