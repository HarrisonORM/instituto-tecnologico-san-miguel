# Revisión integral del campus — 8 de diciembre de 2026

Se revisaron el código de interacción, rutas, formularios, cliente HTTP, reglas SQL y recorridos de los cuatro roles. Se corrigieron los defectos reproducidos y se añadió una suite de navegador repetible. La revisión local no equivale a certificar todas las integraciones de producción.

## Alcance y resultado

Inventario final mediante el árbol sintáctico de TypeScript: **25 enlaces, 73 botones, 30 formularios, 44 llamadas de acciones y 19 archivos de rutas/páginas**. No aparecieron botones sin manejador fuera de formularios ni formularios sin acción. Son ubicaciones en código: una tabla puede renderizar muchos botones a partir de una sola ubicación.

El navegador de prueba usa un contexto nuevo de Edge sin perfil personal. Las pruebas bloquean servicios externos; los casos positivos de autenticación, MFA, correo y operaciones conectadas usan respuestas controladas. Los datos de muestra viven en memoria. Las pruebas HTTP negativas consultan el servidor local real; las pruebas SQL ejecutan PostgreSQL local aislado.

## Problemas corregidos

| Prioridad | Problema e impacto | Corrección y comprobación |
|---|---|---|
| P1 | La entrega exigía texto aunque se adjuntara un documento. | Se acepta texto, documento o ambos; se rechaza una entrega completamente vacía. Navegador: documento solo, extensión inválida y archivo vacío. |
| P1 | Una acción posterior idéntica podía reutilizar el recibo de una acción ya completada y no producir un cambio nuevo. | Se conserva la clave mientras el resultado es incierto y se retira tras el éxito. Navegador conectado con transporte controlado: error, reintento con igual clave y acción nueva con clave distinta. |
| P1 | Las listas quedaban truncadas en los primeros cien registros. | Carga paginada completa, con rechazo de lecturas parciales y protección ante cambio de sesión. Prueba de 205 registros en tres páginas. |
| P1 | La carga/descarga de archivos no renovaba una sesión vencida. | Renovación y un solo reintento ante 401; sin reintento ante 403. Tiempo máximo de red y descarte de respuestas de sesiones cerradas. Pruebas de cliente sin red. |
| P1 | El editor de evaluación comenzaba siempre con el ejemplo 50/50, aunque existieran otros pesos guardados. | Carga la selección real por materia/período, conserva pesos después de guardar y bloquea edición si falló la lectura de categorías. Pruebas de navegador. |
| P2 | Solicitar información desde un programa perdía el programa elegido. | La navegación conserva el programa en el formulario. Prueba de enlace y selector. |
| P2 | Cuatro vistas de tablas provocaban desbordamiento horizontal del documento en celular. | Se contiene el encabezado accesible dentro del contenedor desplazable. Barrido de menús y rutas a 390 y 1440 píxeles. |
| P2 | Un evento con final anterior al inicio podía fallar sin explicación útil. | Validación antes del envío, mensaje junto al formulario y conservación del borrador. |
| P2 | Las notas individuales se mostraban redondeadas a un decimal antes del cierre. | Presentación fiel a la nota registrada; una nota 2.95 se muestra como 2.95. El redondeo final se conserva. |
| P2 | Marcar notificaciones en la muestra podía afectar a otras personas o no marcar la bienvenida compartida. | Bienvenida por cuenta y actualización limitada al destinatario actual. Pruebas de simulador y cambio de rol en navegador. |
| P2 | La muestra repetía el motivo de calificación como comentario de conversación. | El motivo queda en el historial, como en la operación SQL. Prueba del simulador real. |
| P2 | La interfaz ofrecía retirar períodos, operación que la base no admite. | Se retira esa acción para períodos y se explica el procedimiento de cierre. Prueba de ausencia del control inválido. |

P1 identifica dificultades importantes para completar una operación; P2 identifica errores de contexto, presentación o recuperación con alternativa disponible. No se detectó un bloqueo P0 sin corregir dentro de los escenarios locales ejecutados. Esto no demuestra ausencia de errores en servicios o escenarios que no se probaron.

El promedio provisional era una decisión académica pendiente. Con la aprobación recibida se implementó en la migración 024 y en la muestra: solo notas calificadas, media por categoría, pesos renormalizados cuando una categoría no tiene notas y pendientes separados. Detalle y ejemplo en [Promedio provisional](PROMEDIO-PROVISIONAL.md).

## Comprobaciones

| Comprobación | Resultado |
|---|---|
| ESLint | Sin errores ni advertencias. |
| Compilación de producción y TypeScript | Correctos. |
| Pruebas Node | 98 aprobadas. |
| HTTP local | 6 aprobadas, incluidas denegaciones sin sesión y cabeceras. |
| Navegador Playwright | 23 aprobadas en 1.8 minutos. |
| PostgreSQL local | 24 migraciones y seis suites aprobadas. Instalador completo y actualización con conflicto antiguo comprobados por separado. |
| Detector Impeccable | Cero hallazgos principales y 66 avisos de tipografía, radios o colores respecto del documento visual. |

El ejecutor SQL se corrigió para tratar como esperados los errores negativos y no confundir mensajes Unicode en Windows con un fallo de la migración. Se comprobó que el instalador rechaza reinstalación y que 023 rechaza un conflicto previo sin elegir un rol ni aplicarse parcialmente.

El barrido recorre **82 vistas**: páginas públicas, cinco programas, acceso, recuperación, confirmación, privacidad, puerta privada, error 404 y todos los menús de los cuatro roles, en dos anchuras. Se comprueban también los enlaces y anclas públicas. Los flujos cubren preferencias ES/EN/tema/movimiento, contacto, contraseña, documentos, conversación, publicación dirigida, notas/historial, rúbrica, reemplazo, perfil, calendario, personas y permisos independientes. Los casos conectados controlados verifican la secuencia MFA y la conservación de claves de reintento; no demuestran la validez de un código MFA remoto.

## Revisión de interfaz con Impeccable

La implementación conserva la dirección B+C, Manrope local, colores esmeralda y separación por roles. Se revisaron capturas de escritorio y celular; se corrigió el desbordamiento medido sin sustituir la identidad visual.

| Dimensión | Evaluación orientativa /4 | Límite de la evidencia |
|---|---:|---|
| Accesibilidad | 3 | Nombres de controles, formularios y diálogo revisados; no es certificación WCAG ni una auditoría con lector de pantalla. |
| Rendimiento | 3 | Compilación, imágenes optimizadas y carga acotada comprobadas; faltan métricas de campo y prueba de carga. |
| Temas | 3 | ES/EN y persistencia del tema comprobados; quedan avisos históricos del sistema documentado. |
| Adaptación | 3 | Menús y rutas sin desbordar a 390/1440; no sustituye uso en un teléfono físico. |
| Integridad | 3 | Acciones enlazadas, errores y recuperación comprobados; integración externa y etapas finales siguen delimitadas. |
| Total | 15/20 | Buena base local; no equivale a plataforma entregada en producción. |

Los 66 avisos son orientativos, no fallos principales: señalan valores existentes en CSS fuera de las escalas registradas en DESIGN.md. La corrección del contenedor no introduce nuevos tamaños, radios o colores. No se reescribió el sistema visual ni se ocultaron avisos para obtener un resultado artificialmente limpio. Para una futura pasada visual específica: `/impeccable adapt` en dispositivos reales y `/impeccable polish` al cerrar esa revisión.

## Cómo repetir las pruebas

Desde la raíz del repositorio:

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:unit
npm.cmd run build
npm.cmd run start -- --port 3001
```

Con el servidor anterior activo, en otra terminal:

```powershell
npm.cmd run test:local-http
npm.cmd run test:browser
```

Playwright usa Edge instalado y perfiles nuevos. No se necesita descargar otro navegador. Para otro canal compatible, configurar `PLAYWRIGHT_CHANNEL`; no apuntar a un perfil personal. Las evidencias quedan en `work/`, excluido de Git. El navegador no inicia ni detiene un servidor ajeno: el servidor local se arranca en la primera terminal y se cierra con Ctrl+C después de las pruebas.

SQL, con PostgreSQL local disponible:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/test-database.ps1 -InstallBundle
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/test-database.ps1 -VerifyRoleUpgrade
```

Estos comandos crean un clúster local temporal, lo detienen al terminar y no consultan Supabase. No ejecutar la semilla ni el guion del recorrido remoto para repetir la revisión.

## Lo que falta para declarar terminada la plataforma publicada

1. Aplicar únicamente 024 y publicar los cambios de este bloque; aún no se hicieron escrituras remotas, push ni despliegue.
2. Comprobar invitación y recuperación de extremo a extremo con un buzón controlado y el SMTP real. Las pruebas de formularios no acreditan entrega de correo.
3. Probar denegaciones de archivos ajenos mediante API y Storage, historial de versiones y cierre contra un destino autorizado. Se conserva la evidencia manual de adjuntos aportada por el propietario.
4. Completar segundo administrador real con MFA y validar doble autorización. La eliminación definitiva permanece desactivada hasta comprobar su ejecutor y conciliación; no se habilitó para hacer que un botón pareciera funcionar.
5. Realizar copia privada y restauración observada, revisar límites y comprobar PWA en dispositivo. Acordar todavía traducción automática/interior de adjuntos y contenidos institucionales pendientes.

Estas tareas requieren integración, datos o decisiones que no quedaron autorizados por la revisión local. No se presentan como botones comprobados en producción ni como funciones terminadas por tener un formulario.
