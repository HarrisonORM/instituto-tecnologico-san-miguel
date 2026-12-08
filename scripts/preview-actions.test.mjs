import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import ts from 'typescript';

function moduleUrl(source){return `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64')}`;}
const fixtures=await fs.readFile(new URL('../supabase/fixtures/accounts.json',import.meta.url),'utf8');
const previewUrl=moduleUrl((await fs.readFile(new URL('../src/lib/preview-data.ts',import.meta.url),'utf8')).replace('import fixtures from "../../supabase/fixtures/accounts.json";',`const fixtures=${fixtures};`));
const accessUrl=moduleUrl(await fs.readFile(new URL('../src/lib/portal-access.ts',import.meta.url),'utf8'));
const accountUrl=moduleUrl((await fs.readFile(new URL('../src/lib/account-management.ts',import.meta.url),'utf8')).replace('from "./portal-access"',`from ${JSON.stringify(accessUrl)}`));
const source=await fs.readFile(new URL('../src/components/portal.tsx',import.meta.url),'utf8');
const ast=ts.createSourceFile('portal.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const actual=ast.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='simulate');
assert.ok(actual,'Se ejecuta el simulador real del portal');
const {simulate}=await import(moduleUrl(`import {str,number} from ${JSON.stringify(previewUrl)};import {accountRoles} from ${JSON.stringify(accountUrl)};export ${actual.getText(ast)}`));
const {createPreview,selectPreview,previewViewer}=await import(previewUrl);

test('cada bienvenida de muestra pertenece a una cuenta y puede marcarse sin afectar otras',()=>{
  const data=createPreview('student',true);const student=previewViewer('student').fixture_id;const teacher=previewViewer('teacher').fixture_id;
  const changed=simulate(data,'mark_all_notifications',{},student);
  assert.ok(selectPreview(changed,'student').notifications.every(item=>item.read_at));
  assert.ok(selectPreview(changed,'teacher').notifications.every(item=>!item.read_at));
  const foreign=data.notifications.find(item=>item.user_id===teacher);
  assert.equal(simulate(data,'mark_notification',{p_notification:foreign.id},student).notifications.find(item=>item.id===foreign.id).read_at,null);
  assert.ok(data.notifications.every(item=>!item.read_at),'La acción no muta el estado anterior');
});

test('el motivo de una nota queda en el historial y no se duplica como comentario',()=>{
  const data=createPreview('teacher',true);const submission=data.submissions.find(item=>item.current_version>0&&item.grade==null);
  const changed=simulate(data,'review_work',{p_submission:submission.id,p_action:'grade',p_grade:2.95,p_comment:'Corrección detallada'},previewViewer('teacher').fixture_id);
  assert.equal(changed.comments.length,data.comments.length);assert.equal(changed.grade_history.at(-1).reason,'Corrección detallada');assert.equal(changed.submissions.find(item=>item.id===submission.id).grade,2.95);
  assert.equal(changed.notifications.at(-1).user_id,submission.student_id);
});
