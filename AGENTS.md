# Guía del agente

Revisión integral del 8 de diciembre de 2026: el propietario pidió revisar y corregir todos los botones, enlaces y recorridos para evitar funciones incompletas. Confirmó expresamente el uso de un navegador de prueba aislado, sustituyendo para esta revisión la preferencia anterior de revisión visual manual; no usar su perfil personal. También aprobó el promedio provisional por categorías calculado solo con actividades calificadas, respetando pesos y excluyendo temporalmente categorías sin notas; pendientes separados, sin ceros anticipados. Se permiten correcciones y comprobaciones locales, incluida base aislada. La revisión no autoriza por sí sola correos, borrados de datos reales, migraciones remotas, push o despliegue.

Autorización del recorrido del 7 de diciembre de 2026: después del rechazo inicial de la revisión automática, el propietario respondió expresamente «autorizo» a ejecutar por la API publicada una actividad, entrega textual, comentario y nota ilustrativa de 4.2/5, con su historial y notificaciones internas, usando únicamente cuentas de demostración y conservando los datos existentes. Ejecutar el guion preparado una sola vez; ante un fallo, inspeccionar el estado antes de cualquier continuación y no repetir la carga de muestra. No incluye correos, archivos, borrados, cambios de roles, cierre de períodos, migraciones, push ni despliegue. El propietario eligió realizar manualmente la revisión visual; no acceder a su Edge personal ni abrir otro navegador de prueba por iniciativa propia.

Resultado de ese recorrido: completado una sola vez, con doce controles correctos por API publicada y tres sesiones de prueba cerradas. No volver a ejecutar work/run-academic-route.mjs ni eliminar su archivo de estado para forzarlo. Guía de revisión manual en docs/RECORRIDO-ACADEMICO-COMPROBADO.md y evidencia agregada en work/academic-route-report.json, excluida de Git. Los conteos estrictos de la carga inicial son históricos después de añadir esta actividad; no usarlos para restaurar la semilla.

Autorización del 7 de diciembre de 2026: el propietario aprobó expresamente cargar las 47 cuentas de demostración y sus datos académicos en el proyecto dedicado, conservando los cinco perfiles propios y sin enviar correos. Este permiso sustituye la prohibición de semilla remota del bloque local anterior únicamente para esa carga controlada y su comprobación. No autoriza migraciones nuevas, borrados, copias privadas, push ni despliegue. Ante una carga parcial, conservar el estado y revisar antes de cualquier reparación o repetición.

Autorización histórica del bloque local (7 de noviembre de 2026): el usuario respondió «si» a retomar las pruebas locales para corregir y completar el proyecto, sin modificar Supabase ni enviar correos. Quedaron autorizados lint, tipos, compilación, recorridos locales y migraciones/permisos en una base aislada. La excepción posterior para la carga controlada está indicada arriba; no se amplía a cualquier escritura remota.

Proyecto: Instituto Tecnológico de San Miguel, demostración universitaria fullstack con datos ficticios y presupuesto adicional de cero.

## Contexto que debes leer

1. PRODUCT.md: requisitos actuales, reglas confirmadas, propuestas y decisiones abiertas.
2. docs/ESTADO.md: bloque actual, verificaciones y siguiente paso.
3. docs/PLAN.md: orden de las etapas y sus criterios de finalización.
4. docs/ENTORNO.md: herramientas detectadas y qué no se ha comprobado todavía. Antes de editar interfaz, leer también DESIGN.md y su sidecar .impeccable/design.json, derivados del código actual.
5. Antes de configurar servicios: docs/SERVICIOS-GRATUITOS.md y docs/CONFIGURACION-SERVICIOS.md, con cuotas, pasos y pruebas observadas o pendientes.

Mantén una única fuente de requisitos en PRODUCT.md. Actualiza el estado al cerrar cada bloque. Si recibes una corrección explícita del usuario, incorpora el acuerdo sin reabrir decisiones ya confirmadas.

## Cómo colaborar

- El usuario autorizó expresamente retomar pruebas locales, tipos, lint, compilación, recorridos y migraciones/permisos en una base aislada. El aplazamiento anterior es histórico. No modificar Supabase, enviar correos, cargar la semilla remota ni desplegar en este bloque. Registrar resultados y límites sin convertir la validación local en aprobación de la integración real.

- Responde en español, explica conceptos cuando aparezcan y trabaja en bloques pequeños.
- Indica objetivo, cambios, pasos que debe realizar el usuario, resultado esperado y cómo comprobarlo.
- Realiza directamente los cambios rutinarios autorizados y conserva archivos y ediciones de otros.
- Avanza dentro del bloque acordado. Antes de pasar a otra etapa sustancial, explica lo terminado y lo siguiente.
- Pregunta únicamente por decisiones materiales pendientes. Diferencia confirmado, propuesto y verificado.
- La identidad visual debe elegirse con el usuario antes de programar pantallas. No crear DESIGN.md con una dirección inventada.

## Restricciones del proyecto

- Un solo repositorio de una aplicación Next.js modular con Supabase, según PRODUCT.md.
- Cero costes adicionales. Verifica condiciones oficiales antes de activar servicios; no usar una API de pago para sustituir el uso incluido del agente.
- No activar servicios externos ni publicar durante el primer bloque. No instalar herramientas globales en ese bloque.
- No guardar secretos, copias de datos privados o credenciales en Git ni en respuestas. Las plantillas no llevan secretos reales.
- Aplicar autorizaciones por operación y recurso en servidor, base de datos y archivos; el rol no sustituye la relación con el grupo o estudiante.
- Conservar la entrega única con reemplazo autorizado incluso antes de calificar, el redondeo aprobado y los ceros automáticos al cierre. No sustituir estas reglas por recomendaciones anteriores.
- No afirmar que una integración o comprobación funcionó sin ejecutarla y observar su resultado.

## Mensajes de commit

- Preferencia actualizada del usuario: cada commit debe tener un título claro y una explicación breve en español.
- Resumir los cambios, su finalidad y la comprobación principal en uno o dos párrafos cortos. Mantener el detalle adicional en docs/ESTADO.md cuando haga falta.
- Agrupar cambios relacionados en commits comprensibles; un mensaje genérico como «cambios» o «actualización» no es suficiente.
- Conservar el historial existente. Esta preferencia se aplica a los commits siguientes, salvo que el usuario pida reescribir los anteriores.

## Comprobaciones del proyecto

La base técnica define estos comandos, ejecutados desde la raíz del proyecto:

- `npm.cmd ci`: instalación reproducible desde package-lock.json.
- `npm.cmd run dev`: desarrollo en 127.0.0.1; comprobar `/api/health` hasta que haya pantallas aprobadas.
- `npm.cmd run lint`: ESLint.
- `npm.cmd run typecheck`: generación de tipos de Next.js y TypeScript.
- `npm.cmd run build`: compilación optimizada.
- `npm.cmd run start`: ejecución local de una compilación existente.
- `npm.cmd run check:supabase`: comprobación local y de solo lectura de Auth con .env.local; no imprime valores de configuración. No sustituye pruebas de datos, archivos o correo.
- `npm.cmd run test:services`: pruebas con node:test de la comprobación de servicios, usando respuestas controladas sin red.
- `npm.cmd run seed:demo`, `npm.cmd run demo:credential` y `npm.cmd run backup:project`: herramientas preparadas para fases posteriores. No ejecutarlas dentro del alcance local actual; la primera escribe en Auth y datos, la segunda puede mostrar una credencial local y la tercera exporta información privada.

El estado de las comprobaciones realmente ejecutadas está en docs/ESTADO.md. No confundir comandos configurados con resultados observados. Hay pruebas Node de configuración y HTTP local, más suites SQL de permisos y cierre académico. Playwright está instalado como dependencia local y tiene una suite repetible de navegador aislado. Ejecutar primero build y el servidor local en 3001; después test:browser. Sus respuestas controladas no equivalen a comprobar integraciones remotas. Vitest no está instalado.

Para cambios solo de documentación basta revisar consistencia y referencias. No crear pruebas que repitan el texto o una respuesta constante. Al trabajar con Next.js, consultar la documentación de la versión instalada cuando esté disponible en node_modules/next/dist/docs.

El usuario eligió la dirección combinada B+C (Campus abierto y Campus en profundidad) y seguir utilizando Impeccable para todo el diseño. Después pidió «Entonces continua con todo lo que falta sin parar». Se implementó una concreción de esa dirección tomando la composición 2 como referencia, decisión delegada de ejecución, no aprobación explícita adicional del render. Consultar PRODUCT.md, docs/FRONTEND-IMPLEMENTADO.md y .impeccable/surfaces/src-app-page-tsx.md. La ruta actual está guiada por código; el antiguo estado comp-led es histórico y sus fases no se declaran superadas. La revisión visual y el sistema documentado se registran en docs/ESTADO.md; conservar el alcance limitado de cada veredicto. No reabrir B/C ni sustituir la identidad. La validación local fue autorizada y se ejecutó. Hubo un rechazo histórico por aplazamiento y un bloqueo temporal por límite de uso del revisor automático; después se completaron las acciones autorizadas. Ver docs/VALIDACION-PENDIENTE.md.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
