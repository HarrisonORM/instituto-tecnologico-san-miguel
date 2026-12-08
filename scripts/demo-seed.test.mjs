import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs/promises";
import { URL } from "node:url";
import { runDemoSeed } from "./seed-demo.mjs";
import { demoSeedTag, planDemoAccounts } from "./lib/demo-seed-ownership.mjs";

const fixture = JSON.parse(await fs.readFile(new URL("../supabase/fixtures/accounts.json", import.meta.url), "utf8"));
const ownerId = "e5000000-0000-4000-a000-000000000001";
const env = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co", SUPABASE_SECRET_KEY: "sb_secret_synthetic", DEMO_PROJECT_REF: "abcdefghijklmnopqrst", DEMO_SEED_PASSWORD: "synthetic-master-for-local-tests", DEMO_SEED_ALLOWED: "true", DEMO_ACCEPT_SAMPLE_DATA: "true" };
function localService() {
  const users = [{ id: ownerId, email: "owner@example.invalid", app_metadata: {}, protected: true }];
  const tables = { profiles: [{ id: ownerId, full_name: "Propietario local", state: "active", seed_tag: null, document_number: "OWNER-LOCAL" }], user_roles: [{ user_id: ownerId, role: "system_admin" }] };
  const requests = []; const maps = [];
  let nextUser = 1;
  const fetchImpl = async (input, options = {}) => {
    const url = new URL(input); const method = options.method ?? "GET";
    const body = options.body ? JSON.parse(options.body) : undefined;
    requests.push({ url, method, body });
    if (url.pathname === "/auth/v1/admin/users") {
      if (method === "GET") { const page = Number(url.searchParams.get("page")); return globalThis.Response.json({ users: users.slice((page - 1) * 100, page * 100) }); }
      assert.equal(method, "POST");
      const user = { ...body, id: `e6000000-0000-4000-a000-${String(nextUser++).padStart(12, "0")}` };
      users.push(user); return globalThis.Response.json(user);
    }
    assert.match(url.pathname, /^\/rest\/v1\/[a-z_]+$/);
    const table = url.pathname.split("/").at(-1);
    const rows = tables[table] ??= [];
    const matches = row => [...url.searchParams].every(([key, value]) => value.startsWith("eq.") ? String(row[key]) === value.slice(3) : value === "is.null" ? row[key] == null : true);
    if (method === "GET") {
      const offset = Number(url.searchParams.get("offset") ?? 0); const limit = Number(url.searchParams.get("limit") ?? rows.length);
      return globalThis.Response.json(rows.filter(matches).slice(offset, offset + limit));
    }
    if (method === "PATCH") {
      const selected = rows.filter(matches);
      assert.equal(selected.some(row => row.id === ownerId), false);
      selected.forEach(row => Object.assign(row, body)); return new globalThis.Response(null, { status: 204 });
    }
    assert.equal(method, "POST");
    const keys = (url.searchParams.get("on_conflict") ?? "id").split(",");
    for (const value of Array.isArray(body) ? body : [body]) {
      assert.notEqual(value.user_id ?? value.id ?? value.student_id ?? value.teacher_id, ownerId);
      if (value.id && rows.some(row => keys.every(key => row[key] === value[key]))) continue;
      if (!value.id && url.searchParams.has("on_conflict") && rows.some(row => keys.every(key => row[key] === value[key]))) continue;
      if (table === "user_roles") assert.equal(rows.some(row => row.user_id === value.user_id), false, "No debe añadirse un segundo rol");
      rows.push(table === "profiles" ? { state: "active", ...value } : { ...value });
    }
    return new globalThis.Response(null, { status: 204 });
  };
  return { users, tables, requests, maps, fetchImpl, run: options => runDemoSeed({ env, fetchImpl, writeMap: value => maps.push(value), ...options }) };
}
const writes = service => service.requests.filter(request => request.method !== "GET");
test("un fallo DNS inicial se explica sin afirmar una pausa ni iniciar escrituras", async () => {
  for (const code of ["ENOTFOUND", "EAI_AGAIN"]) {
    for (const checkOnly of [true, false]) {
      const methods = [];
      const service = localService();
      const fetchImpl = async (_url, options) => {
        methods.push(options.method);
        throw new TypeError("private transport detail", { cause: { code } });
      };
      await assert.rejects(service.run({ checkOnly, fetchImpl }), error => {
        assert.match(error.message, /resolver la dirección/);
        assert.match(error.message, /no un diagnóstico confirmado/);
        assert.doesNotMatch(error.message, /private transport detail|sb_secret_synthetic/);
        return true;
      });
      assert.deepEqual(methods, ["GET"]);
      assert.equal(service.maps.length, 0);
    }
  }
});
test("un error de conexión desconocido no expone credenciales ni se reintenta", async () => {
  let requests = 0;
  const service = localService();
  await assert.rejects(service.run({ checkOnly: true, fetchImpl: async () => {
    requests++;
    throw new Error("sb_secret_synthetic private transport detail");
  } }), error => {
    assert.match(error.message, /No se pudo conectar/);
    assert.doesNotMatch(error.message, /sb_secret_synthetic|private transport detail/);
    return true;
  });
  assert.equal(requests, 1);
  assert.equal(service.maps.length, 0);
});
test("un timeout de alta no se reintenta ni afirma que no hubo cambios remotos", async () => {
  const service = localService();
  const originalFetch = service.fetchImpl;
  let attemptedCreates = 0;
  const fetchImpl = async (url, options) => {
    if (options.method === "POST") {
      assert.equal(new URL(url).pathname, "/auth/v1/admin/users");
      attemptedCreates++;
      const error = new Error("private timeout detail"); error.name = "TimeoutError";
      throw error;
    }
    return originalFetch(url, options);
  };
  await assert.rejects(service.run({ fetchImpl }), /escritura podría haberse recibido/);
  assert.equal(attemptedCreates, 1);
  assert.equal(service.tables.profiles.length, 1);
  assert.equal(service.tables.user_roles.length, 1);
  assert.equal(service.maps.length, 0);
});
test("los nombres o carreras no validos se detectan en toda la muestra", () => {
  const badName = globalThis.structuredClone(fixture); badName.accounts[30].full_name = "";
  assert.throws(()=>planDemoAccounts(badName, [], [], [], ()=>"unused"), /47 cuentas autorizadas/);
  const badProgram = globalThis.structuredClone(fixture); badProgram.accounts[30].program = "Carrera no definida";
  assert.throws(()=>planDemoAccounts(badProgram, [], [], [], ()=>"unused"), /47 cuentas autorizadas/);
});
test("la comprobacion no necesita clave maestra ni banderas de escritura y no escribe", async () => {
  const service = localService();
  const result = await service.run({ checkOnly: true, env: { ...env, DEMO_SEED_PASSWORD: undefined, DEMO_SEED_ALLOWED: undefined, DEMO_ACCEPT_SAMPLE_DATA: undefined } });
  assert.equal(result.writes, 0); assert.equal(result.newAuthAccounts, 47); assert.equal(result.preservedProfiles, 1);
  assert.equal(writes(service).length, 0); assert.equal(service.maps.length, 0);
});
test("la carga crea 47 cuentas de ejemplo y conserva el administrador y sus permisos", async () => {
  const service = localService(); const before = globalThis.structuredClone(service.users[0]); const profile = globalThis.structuredClone(service.tables.profiles[0]);
  const result = await service.run();
  assert.equal(result.newAuthAccounts, 47); assert.equal(service.users.length, 48);
  assert.deepEqual(service.users[0], before); assert.deepEqual(service.tables.profiles[0], profile);
  assert.deepEqual(service.tables.user_roles.filter(row => row.user_id === ownerId), [{ user_id: ownerId, role: "system_admin" }]);
  assert.equal(service.tables.user_permissions.length, 6);
  assert.equal(service.tables.groups.length, 6); assert.equal(service.tables.subjects.length, 4);
  assert.equal(service.tables.enrollments.length, 80); assert.equal(service.tables.submissions.length, 160);
  assert.equal(service.maps[0].accounts.length, 47);
  assert.equal(service.requests.some(row => /invite|recover|otp/.test(row.url.pathname)), false);
});
test("repetir no cambia credenciales, perfil editado ni una calificacion existente", async () => {
  const service = localService(); await service.run();
  const profile = service.tables.profiles.find(row => row.seed_tag === demoSeedTag);
  profile.full_name = "Nombre editado localmente";
  const submission = service.tables.submissions.find(row => row.grade !== null); submission.grade = 4.6;
  const historyCount = service.tables.grade_history.length;
  service.requests.length = 0;
  await assert.rejects(service.run(), /carga iniciada/);
  assert.equal(writes(service).length, 0);
  assert.equal(service.requests.filter(row => row.method === "POST" && row.url.pathname === "/auth/v1/admin/users").length, 0);
  assert.equal(profile.full_name, "Nombre editado localmente"); assert.equal(submission.grade, 4.6);
  assert.equal(service.tables.grade_history.length, historyCount);
  assert.equal(service.tables.user_roles.length, 48);
});
test("una carga parcial puede comprobarse pero no se completa silenciosamente", async () => {
  const service = localService();
  service.users.push({ id: "e6000000-0000-4000-a000-000000000099", email: fixture.accounts[0].email, app_metadata: { seed_tag: demoSeedTag, fixture_id: fixture.accounts[0].fixture_id } });
  const report = await service.run({ checkOnly: true });
  assert.equal(report.newAuthAccounts, 46);
  await assert.rejects(service.run(), /carga iniciada/);
  assert.equal(writes(service).length, 0);
});
test("una direccion coincidente sin etiqueta no se adopta y detiene toda escritura", async () => {
  const service = localService(); service.users.push({ id: "foreign", email: fixture.accounts[0].email.toUpperCase(), app_metadata: {} });
  await assert.rejects(service.run(), /no reconocida/); assert.equal(writes(service).length, 0);
});
test("un perfil no etiquetado bajo Auth etiquetado tampoco se adopta", async () => {
  const service = localService(); service.users.push({ id: "foreign", email: fixture.accounts[0].email, app_metadata: { seed_tag: demoSeedTag } });
  service.tables.profiles.push({ id: "foreign", state: "active", seed_tag: null });
  await assert.rejects(service.run(), /perfil ajeno/); assert.equal(writes(service).length, 0);
});
test("un documento coincidente y los roles duplicados se detectan antes de escribir", async () => {
  const documentCase = localService(); documentCase.tables.profiles[0].document_number = fixture.accounts[0].document_number;
  await assert.rejects(documentCase.run(), /documento de ejemplo/); assert.equal(writes(documentCase).length, 0);
  const roleCase = localService(); roleCase.tables.user_roles.push({ user_id: ownerId, role: "teacher" });
  await assert.rejects(roleCase.run(), /varios roles/); assert.equal(writes(roleCase).length, 0);
});
test("un rol cambiado de la muestra se conserva y bloquea repetir", async () => {
  const service = localService(); await service.run(); service.requests.length = 0;
  service.tables.user_roles.find(row => row.user_id !== ownerId).role = "teacher";
  await assert.rejects(service.run(), /otro rol/); assert.equal(writes(service).length, 0);
});
test("la estructura ajena no se adopta ni provoca altas Auth parciales", async () => {
  const service = localService(); service.tables.programs = [{ id: "foreign-program", name: "Programa propio" }];
  await assert.rejects(service.run(), /estructura ajena/); assert.equal(writes(service).length, 0);
});
test("la muestra cerrada y las cuentas suspendidas no se reabren ni reactivan", async () => {
  const closed = localService(); await closed.run(); closed.requests.length = 0; closed.tables.periods[0].closed_at = "2026-11-08";
  await assert.rejects(closed.run(), /cerró o archivó/); assert.equal(writes(closed).length, 0);
  const suspended = localService(); await suspended.run(); suspended.requests.length = 0;
  suspended.tables.profiles.find(row => row.seed_tag === demoSeedTag).state = "suspended";
  await assert.rejects(suspended.run(), /suspendida/); assert.equal(writes(suspended).length, 0);
});
test("sin autorizacion o con destino distinto no hay solicitudes", async () => {
  const service = localService();
  await assert.rejects(service.run({ env: { ...env, DEMO_SEED_ALLOWED: undefined } }), /Carga deshabilitada/);
  await assert.rejects(service.run({ env: { ...env, DEMO_PROJECT_REF: "zyxwvutsrqponmlkjihg" } }), /no coincide/);
  assert.equal(service.requests.length, 0);
});
test("una respuesta Auth inesperada nunca permite vincular el administrador propio", async () => {
  const service = localService(); const originalFetch = service.fetchImpl;
  const fetchImpl = async (url, options) => {
    if (new URL(url).pathname === "/auth/v1/admin/users" && options.method === "POST") {
      service.requests.push({ url: new URL(url), method: "POST", body: JSON.parse(options.body) });
      return globalThis.Response.json({ id: ownerId, email: fixture.accounts[0].email, app_metadata: { seed_tag: demoSeedTag, fixture_id: fixture.accounts[0].fixture_id } });
    }
    return originalFetch(url, options);
  };
  await assert.rejects(service.run({ fetchImpl }), /identidad nueva/);
  assert.equal(writes(service).length, 1);
  assert.equal(writes(service)[0].url.pathname, "/auth/v1/admin/users");
  assert.equal(service.tables.profiles.length, 1); assert.equal(service.tables.user_roles.length, 1);
});
