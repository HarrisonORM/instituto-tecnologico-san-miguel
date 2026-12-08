# Qué falta del plan inicial

Este documento resume el avance; PRODUCT.md sigue siendo la fuente de requisitos y PLAN.md conserva las etapas. No se expresa un porcentaje global: tener código, validarlo localmente y comprobarlo con los servicios reales son resultados distintos.

Actualización más reciente del 8 de diciembre: revisión local integral completada, con 98 pruebas Node, seis HTTP, 23 de navegador y seis suites SQL correctas. El propietario autorizó expresamente navegador aislado y el promedio provisional por categorías. Se corrigieron doce problemas funcionales; el promedio está implementado en 024 y probado localmente. Falta aplicar solo 024, publicar los cambios y completar las integraciones externas descritas en [el informe](REVISION-INTEGRAL-2026-12-08.md). Las notas anteriores sobre política de promedio y revisión visual exclusivamente manual son históricas.

Actualización del 8 de diciembre: el propietario confirmó haber completado el recorrido manual de adjuntar un PDF, descargarlo como docente, autorizar un reemplazo y comprobar la nueva versión, además de retirar la opción adicional de comentario en inglés. Es confirmación del propietario; no una nueva prueba independiente del agente. Siguen pendientes el acceso denegado a archivos por API/Storage, la comprobación específica del historial de archivos y el cierre. El siguiente pendiente de implementación es el promedio provisional, previa confirmación de su política para categorías sin notas.

Actualización vigente del 7 de diciembre: 023 y la corrección del conflicto fueron confirmadas por el propietario. Tras reanudar Supabase y pasar seed:check, autorizó expresamente la carga; se crearon las 47 cuentas de muestra y sus datos, preservando cinco perfiles propios (52 totales). Después autorizó el recorrido textual por la API publicada: actividad dirigida a un estudiante, entrega, comentario, nota 4.2/5, historial y notificación comprobados. También se rechazó la autocalificación y se confirmó el aislamiento de otro estudiante; las sesiones de prueba quedaron cerradas. No repetir la carga ni el guion. Sigue la revisión visual manual, elegida por el propietario; el segundo administrador real con MFA, archivos, reemplazos, cierre, promedio provisional y otras comprobaciones siguen pendientes. Las notas siguientes de carga/confirmación pendientes son históricas y se sustituyen por este estado.

Actualización del 8 de noviembre: landing y salud pública observadas; primer administrador y MFA confirmados por el usuario. El segundo administrador sigue pendiente. La nueva verificación contextual pasó las comprobaciones locales con 21 migraciones; falta aplicar únicamente 021 en el proyecto existente y publicar ese código. El inventario histórico siguiente no reemplaza el bloque actual de ESTADO.md. Antes de cargar datos de ejemplo, adaptar la semilla para preservar cuentas propias.

Actualización del siguiente bloque: el cargador ya conserva las cuentas propias y tiene comprobación de solo lectura y trece pruebas locales. Aún falta confirmar la corrección de roles y 023, revisar los conteos reales y autorizar la carga. Ver DATOS-DE-DEMOSTRACION.md. Las notas de semilla pendiente de adaptación en los apartados históricos se sustituyen por este estado; la carga remota sigue pendiente.

## Evidencia actual

- Hay una aplicación Next.js en un solo repositorio: interfaz y API, con landing, acceso, recuperación, cuatro portales, datos de ejemplo, navegación por rol y preferencias ES/EN/temas.
- Cinco programas públicos, fotografías optimizadas, historia, misión, visión y contacto preparados. La dirección B+C se conserva y hubo revisión visual de alcance limitado.
- Backend con veinte migraciones, RLS y políticas de archivos. El instalador completo pasó en PostgreSQL aislado con 26 tablas públicas protegidas; suites de permisos y reglas académicas aprobadas localmente.
- Nueve pruebas de proyección/permisos y seis HTTP locales aprobadas en el bloque correspondiente. No son pruebas completas de los servicios externos.
- Auth responde con registro público desactivado según el resultado compartido por el usuario. Después informó que la instalación SQL terminó bien; no se recibió la fila de resumen ni se ejecutó una verificación remota adicional del agente.
- El usuario informó que subió el proyecto a GitHub. Se comprobó el remoto configurado y que `.env.local` no está versionado actualmente. URL, Publishable y Secret tienen valor local; eso no acredita la validez de Secret contra el servicio.

## Trabajo pendiente, en orden recomendado

| Bloque | Qué queda por hacer | Cómo sabremos que terminó |
|---|---|---|
| Primera publicación | Importar GitHub en Vercel Hobby, configurar variables y observar el despliegue. | URL pública en Ready, landing y API de salud accesibles desde computador/celular. |
| Configuración de servidor | Completar retorno de recuperación, dominio permitido de correo y secreto del canal de contacto. Revisar límites vigentes. | Cada variable tiene destino correcto y la función asociada deja de estar pendiente; secretos solo en servidor. |
| Primeros administradores | Preparar el alta controlada del primer administrador y del segundo necesario para doble autorización, sin registro abierto. Configurar MFA. | Acceso institucional real y operaciones sensibles protegidas; no basta crear un usuario en Auth sin perfil/rol. |
| Datos de demostración | Carga autorizada y completada el 7 de diciembre: 47 cuentas, cinco carreras, cuatro materias, seis grupos, un período y 80 matrículas iniciales en dos carreras. No repetirla. | Conteos, roles, relaciones y preservación de cinco perfiles propios comprobados; sin envíos de correo. |
| Recorrido académico conectado | Pasó por la API publicada con una actividad dirigida, entrega textual, comentario y nota visible 4.2/5. El propietario confirmó después la prueba manual de adjunto, descarga y reemplazo. Faltan denegaciones de archivos por API/Storage y varios grupos. | Historial de nota, notificación, aislamiento textual y rechazo de autocalificación comprobados por API; separar esa evidencia de la confirmación manual de archivos. |
| Promedio provisional | Aplicar únicamente 024 y publicar el frontend; el cálculo aprobado pasó las pruebas locales. | Resultado ponderado real y pendientes separados observados en la versión publicada. |
| Reemplazos y cierre | Completar políticas pendientes de autorización de reemplazos y cambios del esquema con actividades. Probar cierre y correcciones contra Supabase. | Una entrega, reemplazo autorizado, historial, tardanza sin penalización automática, ceros a no entregadas y pendientes de revisión que bloquean cierre. |
| Administración conectada | Probar matrículas, grupos, permisos específicos, identidad, suspensión/reactivación, archivado, auditoría, calendario, rúbricas y notificaciones. | Operaciones permitidas y rechazadas por servidor/base; suspensión también bloquea una sesión abierta. |
| Bajas excepcionales | Mantener ejecución definitiva desactivada hasta verificar el ejecutor, ausencia de historial, dos administradores y conciliación de archivos/Auth. | Flujo completo y trazable con escenarios permitidos y denegados. |
| Invitación y recuperación | Elegir/configurar remitente gratuito compatible, revisar destino de enlaces de invitación y probar activación/recuperación con buzón controlado. | Correo recibido, enlace correcto, contraseña establecida y acceso con rol correcto. No hay SMS gratuito contratado. |
| Contacto público | Configurar secreto de límite, probar recepción privada y acceso exclusivo del personal con permiso. | Consulta guardada, consentimiento registrado, límites efectivos y resultado de error/éxito correcto. |
| Traducciones académicas | Confirmar si las versiones ES/EN revisadas por el autor satisfacen el alcance solicitado. El código ya admite esas versiones, sin API externa. Acordar por separado el interior de adjuntos. | Contenido académico en ambos idiomas según el mecanismo acordado; una traducción ausente no se inventa. |
| Contenido institucional | Completar duración, modalidad y precios cuando el usuario los defina; revisar textos de las cinco carreras. | Oferta coherente sin precios, acreditaciones, testimonios o fechas inventadas por el agente. |
| Calidad y privacidad | Revisar accesibilidad, dispositivos reales, rendimiento, concurrencia, límites y denegaciones mediante API/Storage. | Evidencia del uso real y rechazo de acceso ajeno; no solo capturas o botones ocultos. |
| Copias y restauración | Ejecutar copia privada de base/archivos y comprobar recuperación en un destino aislado. | Restauración observada y documentada; tener un script no equivale a una copia recuperable. |
| PWA y entrega | Validar instalación, actualización y modo sin conexión limitado, preparar documentación y accesos de portafolio controlados. | Instalación probada en dispositivo y ausencia de datos académicos privados guardados sin una política acordada. |

## Implementación local y decisiones restantes

1. **Promedio provisional:** política aprobada e implementada en 024, con pruebas Node, SQL y navegador locales. Falta aplicarla al proyecto remoto y publicar el frontend. La función antigua de 011 seguirá devolviendo `pending_academic_policy` hasta instalar 024. El cierre final conserva sus reglas.
2. **Traducción:** el selector ES/EN y las versiones académicas revisadas tienen código. No hay servicio de traducción automática elegido ni traducción del interior de documentos/fotografías implementada. No se prometen llamadas de pago para completarlas.

## Orden del próximo recorrido guiado

Publicar la primera versión → configurar la URL real y el servidor → primeros administradores con MFA → datos de ejemplo controlados → recorrido académico real → correo/contacto y traducciones → revisión, restauración y PWA.

La publicación inicial permite revisar desde el celular. No convierte por sí sola todo el proyecto en una plataforma terminada ni garantiza disponibilidad continua dentro de cuotas gratuitas.
