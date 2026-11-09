export const demoSeedTag = "itsm-synthetic-v1";
export class DemoSeedError extends Error {}
const emailKey = value => String(value ?? "").trim().toLowerCase();

export function planDemoAccounts(fixture, profiles, roles, authUsers, uuid) {
  const accounts = fixture.accounts;
  const counts = { student: 40, teacher: 4, academic_admin: 1, system_admin: 2 };
  if (!Array.isArray(accounts) || accounts.length !== 47
    || new Set(accounts.map(item => item.fixture_id)).size !== 47
    || new Set(accounts.map(item => emailKey(item.email))).size !== 47
    || new Set(accounts.map(item => item.document_number)).size !== 47
    || Object.entries(counts).some(([role, count]) => accounts.filter(item => item.role === role).length !== count)
    || accounts.some(item => !/^persona-\d{2}$/.test(item.fixture_id) || !/^[^\s@]+@[^\s@]+\.invalid$/.test(emailKey(item.email))
      || typeof item.full_name !== "string" || item.full_name.trim().length < 1 || item.full_name.length > 200
      || typeof item.document_number !== "string" || item.document_number.trim().length < 1 || item.document_number.length > 100
      || (item.role === "student" && !["Desarrollo de Software", "Redes y Telecomunicaciones"].includes(item.program)))) {
    throw new DemoSeedError("La muestra no coincide con las 47 cuentas autorizadas.");
  }
  const roleCounts = new Map();
  for (const row of roles) roleCounts.set(row.user_id, (roleCounts.get(row.user_id) ?? 0) + 1);
  if ([...roleCounts.values()].some(count => count > 1)) throw new DemoSeedError("Hay cuentas con varios roles. Completa la corrección y la actualización 023 antes de cargar la muestra.");
  const plans = accounts.map(item => {
    const matches = authUsers.filter(user => emailKey(user.email) === emailKey(item.email));
    if (matches.length > 1) throw new DemoSeedError("Una dirección de ejemplo identifica varias cuentas. Revisar la carga antes de continuar.");
    const user = matches[0];
    if (user && (user.app_metadata?.seed_tag !== demoSeedTag || (user.app_metadata.fixture_id && user.app_metadata.fixture_id !== item.fixture_id))) {
      throw new DemoSeedError("Una dirección de ejemplo pertenece a una cuenta no reconocida como parte de esta muestra. No se adopta ni modifica.");
    }
    const profile = user && profiles.find(row => row.id === user.id);
    if (profile && profile.seed_tag !== demoSeedTag) throw new DemoSeedError("Una identidad de ejemplo tiene un perfil ajeno a la muestra. No se modifica.");
    if (profile && profile.state !== "active") throw new DemoSeedError("Una cuenta de ejemplo fue suspendida, archivada o está en eliminación. Revisar sin reactivarla automáticamente.");
    if (profile?.program_id && item.role === "student" && profile.program_id !== uuid(item.program === "Desarrollo de Software" ? "program-0" : "program-1")) {
      throw new DemoSeedError("Una cuenta de ejemplo cambió de carrera. Revisar sus matrículas antes de repetir.");
    }
    const assigned = user ? roles.filter(row => row.user_id === user.id) : [];
    if (assigned.some(row => row.role !== item.role)) throw new DemoSeedError("Una cuenta de ejemplo tiene otro rol. Se conserva sin sobrescribirlo.");
    if (profiles.some(row => row.document_number === item.document_number && row.id !== user?.id)) {
      throw new DemoSeedError("Un documento de ejemplo coincide con otro perfil. No se modifica ninguna cuenta.");
    }
    return { item, user, profile, hasRole: assigned.length === 1 };
  });
  const known = new Set(plans.flatMap(plan => plan.user ? [plan.user.id] : []));
  if (profiles.some(row => row.seed_tag === demoSeedTag && !known.has(row.id))
    || authUsers.some(user => user.app_metadata?.seed_tag === demoSeedTag && !known.has(user.id))) {
    throw new DemoSeedError("Hay registros de una muestra anterior sin correspondencia con estas cuentas. Revisar antes de repetir.");
  }
  return { plans, preservedProfiles: profiles.filter(row => !known.has(row.id)).length, preservedAuthUsers: authUsers.filter(user => !known.has(user.id)).length };
}

export function checkDemoStructure(table, existing, allowedIds) {
  if (existing.some(row => !allowedIds.has(row.id))) throw new DemoSeedError(`La tabla ${table} contiene estructura ajena a la muestra. Se conserva; requiere revisar el destino antes de cargar.`);
  if (existing.some(row => row.closed_at || row.archived_at)) throw new DemoSeedError("La estructura de ejemplo se cerró o archivó. No se reabre ni modifica automáticamente.");
}
