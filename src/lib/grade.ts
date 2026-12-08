// Las notas individuales conservan sus decimales. Solo la nota final tiene
// la regla institucional de redondear a un decimal.
export function gradeText(value: unknown): string {
  const grade = Number(value);
  if (value == null || !Number.isFinite(grade)) return "—";
  return Number.isInteger(grade) ? grade.toFixed(1) : String(grade);
}
