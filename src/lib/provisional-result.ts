import type { Dataset } from "./preview-data";

export interface ProvisionalResult {
  value: number | null;
  status: "available" | "no_grades" | "closed";
  graded: number;
  pending: number;
  not_submitted: number;
  awaiting_review: number;
  included_weight: number;
}

// La vista previa aplica el mismo criterio que la RPC, sin escribir en la base.
export function previewProvisional(data: Dataset, groupId: string, studentId: string): ProvisionalResult {
  const tasks = (data.tasks ?? []).filter(task => task.group_id === groupId);
  const submissions = (data.submissions ?? []).filter(submission => submission.student_id === studentId && tasks.some(task => task.id === submission.task_id));
  const graded = submissions.filter(submission => submission.grade !== null && submission.grade !== undefined);
  let weighted = 0;
  let weight = 0;
  for (const category of data.categories ?? []) {
    const items = graded.filter(submission => tasks.some(task => task.id === submission.task_id && task.category_id === category.id));
    if (!items.length) continue;
    const categoryWeight = Number(category.weight);
    weighted += items.reduce((sum, item) => sum + Number(item.grade), 0) / items.length * categoryWeight;
    weight += categoryWeight;
  }
  const group = (data.groups ?? []).find(item => item.id === groupId);
  const closed = Boolean((data.periods ?? []).find(period => period.id === group?.period_id)?.closed_at);
  return {
    value: closed || weight === 0 ? null : weighted / weight,
    status: closed ? "closed" : graded.length ? "available" : "no_grades",
    graded: graded.length,
    pending: submissions.length - graded.length,
    not_submitted: submissions.filter(item => Number(item.current_version) === 0 && item.grade == null).length,
    awaiting_review: submissions.filter(item => Number(item.current_version) > 0 && item.grade == null).length,
    included_weight: weight,
  };
}
