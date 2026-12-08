import { URL } from 'node:url';
import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs/promises";
import { Buffer } from "node:buffer";
import ts from "typescript";
const source = await fs.readFile(new URL("../src/lib/provisional-result.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { previewProvisional } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
function data() {
  return {
    groups: [{ id: "g", period_id: "p" }], periods: [{ id: "p", closed_at: null }],
    categories: [{ id: "a", weight: 60 }, { id: "b", weight: 40 }],
    tasks: [{ id: "a1", group_id: "g", category_id: "a" }, { id: "a2", group_id: "g", category_id: "a" }, { id: "a3", group_id: "g", category_id: "a" }, { id: "b1", group_id: "g", category_id: "b" }],
    submissions: [
      { id: "s1", task_id: "a1", student_id: "s", grade: 4, current_version: 1 },
      { id: "s2", task_id: "a2", student_id: "s", grade: 2, current_version: 1 },
      { id: "s3", task_id: "a3", student_id: "s", grade: null, current_version: 1 },
      { id: "s4", task_id: "b1", student_id: "s", grade: null, current_version: 0 },
      { id: "other", task_id: "a1", student_id: "other", grade: 5, current_version: 1 },
    ],
  };
}
test("excluye categorías sin notas y distingue pendientes sin anticipar ceros", () => {
  assert.deepEqual(previewProvisional(data(), "g", "s"), { value: 3, status: "available", graded: 2, pending: 2, not_submitted: 1, awaiting_review: 1, included_weight: 60 });
});
test("respeta los pesos de categoría aunque tengan distinto número de actividades", () => {
  const value = data(); value.submissions[3].grade = 4;
  assert.ok(Math.abs(previewProvisional(value, "g", "s").value - 3.4) < 1e-12);
});
test("una calificación cero cuenta como nota, no como dato ausente", () => {
  const value = data(); value.submissions[0].grade = 0; value.submissions[1].grade = null;
  assert.equal(previewProvisional(value, "g", "s").value, 0);
});
test("no inventa promedio sin notas o sin actividades aplicables", () => {
  const value = data(); value.submissions.forEach(item => { item.grade = null; });
  assert.equal(previewProvisional(value, "g", "s").value, null);
  assert.equal(previewProvisional(value, "g", "s").status, "no_grades");
  assert.equal(previewProvisional(value, "g", "unassigned").pending, 0);
});
test("un período cerrado deja de mostrar promedio provisional", () => {
  const value = data(); value.periods[0].closed_at = "2026-12-08";
  assert.equal(previewProvisional(value, "g", "s").value, null);
  assert.equal(previewProvisional(value, "g", "s").status, "closed");
});
