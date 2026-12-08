# Instituto Tecnológico de San Miguel

Aplicación universitaria ficticia de portafolio, prevista para celular y computador, con una landing pública y áreas protegidas para estudiantes, docentes y personal autorizado.

**Estado:** revisión integral local completada el 8 de diciembre de 2026: 98 pruebas Node, seis HTTP, 23 de navegador y seis suites SQL aprobadas; compilación y lint correctos. Hay 24 migraciones locales. La 023 y el rol único fueron confirmados previamente en Supabase; la nueva 024 del promedio provisional todavía requiere aplicación remota y publicación del frontend. Se conservan la carga única de 47 cuentas y el recorrido académico real ya comprobado. Ver [informe de revisión](docs/REVISION-INTEGRAL-2026-12-08.md) y [estado actual](docs/ESTADO.md).

## Documentos del proyecto

| Documento | Para qué sirve |
|---|---|
| [Guía de estudio en PDF](docs/guia-proyecto-instituto-san-miguel.pdf) | 45 páginas para segundo semestre: tecnologías, arquitectura, Supabase, código explicado por líneas, glosario y ejercicios. |
| [PRODUCT.md](PRODUCT.md) | Requisitos actuales y distinción entre acuerdos, propuestas y decisiones abiertas. |
| [Plan de trabajo](docs/PLAN.md) | Etapas de principio a fin y cómo comprobar que termina cada una. |
| [Revisión integral](docs/REVISION-INTEGRAL-2026-12-08.md) | Defectos corregidos, pruebas repetibles y límites de integración. |
| [Promedio provisional](docs/PROMEDIO-PROVISIONAL.md) | Regla aprobada por categorías y activación de 024. |
| [Estado](docs/ESTADO.md) | Avance actual, comprobaciones y siguiente bloque. |
| [Entorno](docs/ENTORNO.md) | Herramientas instaladas y verificaciones todavía pendientes. |
| [Base técnica](docs/BASE-TECNICA.md) | Estructura, comandos, compatibilidad y decisiones de dependencias. |
| [Backend](docs/BACKEND.md) | Código preparado, contrato HTTP, reglas y pendientes de implementación y validación. |
| [Operaciones del backend](docs/BACKEND-OPERACIONES.md) | Eliminación, conciliación, inspección, límites, semilla y copias preparadas. |
| [Recorridos](docs/RECORRIDOS.md) | Navegación y diagramas funcionales antes de elegir las pantallas. |
| [Servicios gratuitos](docs/SERVICIOS-GRATUITOS.md) | Cuotas verificadas en documentación oficial, pausas y presupuesto interno propuesto. |
| [Configuración de servicios](docs/CONFIGURACION-SERVICIOS.md) | Pasos pequeños para las cuentas, plantilla local y registro de pruebas pendientes. |
| [AGENTS.md](AGENTS.md) | Guía breve para continuar con un agente sin perder el contexto. |
| [Ver la aplicación](docs/VER-LA-APLICACION.md) | Direcciones locales, paneles y diferencias entre vista previa y acceso real. |
| [Publicar en Vercel](docs/PUBLICAR-VERCEL.md) | Importar GitHub, configurar variables y comprobar la primera publicación en Hobby. |
| [Primer administrador](docs/PRIMER-ADMINISTRADOR.md) | Vincular la cuenta Auth propia al primer perfil/rol, sin registro público ni desactivar MFA. |
| [Qué falta para la entrega](docs/PENDIENTES-HASTA-ENTREGA.md) | Funciones pendientes, integración y comprobaciones que faltan del plan original. |
| [Sistema visual](DESIGN.md) | Paleta, tipografía y componentes extraídos de la implementación. |
| [Frontend implementado](docs/FRONTEND-IMPLEMENTADO.md) | Pantallas, fotografías, traducciones y contacto preparados. |
| [Validación pendiente](docs/VALIDACION-PENDIENTE.md) | Restricción actual de pruebas, resultados parciales y trabajo restante. |

## Base acordada

- Next.js, React, TypeScript y Tailwind CSS, con interfaz y operaciones del servidor separadas por responsabilidades.
- PostgreSQL, autenticación y almacenamiento privado mediante Supabase.
- Un solo repositorio y presupuesto adicional de cero.
- Datos de ejemplo: 47 cuentas matriculadas inicialmente en dos carreras, cuatro materias, seis grupos y un período de prueba. El catálogo incluye ahora cinco programas; los tres nuevos aún no tienen grupos asignados.
- Diseño visual elegido con el usuario antes de programar las pantallas.

## Cómo continuar

La gestión de personas usa directorio, ficha e invitación a todo el ancho, un único rol por persona y permisos académicos independientes. El propietario confirmó la corrección del conflicto antiguo y la instalación de 023; no repetirlas. La muestra ya está cargada y no debe repetirse: [datos y accesos privados](docs/DATOS-DE-DEMOSTRACION.md). El recorrido textual pasó por la API publicada y el propietario confirmó la prueba manual de adjuntos y reemplazo. El promedio provisional ya está implementado y probado localmente; falta aplicar 024 y publicar este bloque. Quedan pruebas reales de privacidad de archivos, correo, cierre y restauración. La [guía de gestión de personas](docs/GESTION-PERSONAS.md) conserva los detalles de instalación y operación.

Abre esta carpeta en VS Code y revisa [el estado del proyecto](docs/ESTADO.md), que distingue los comandos configurados de las comprobaciones ya ejecutadas.

Para recorrer el avance no necesitas credenciales: abre la landing y la vista previa. El acceso institucional requiere configuración privada. El usuario informó que instaló la base y configuró cuenta, MFA, publicación y correo; los recorridos reales completos siguen pendientes de comprobar. El usuario autorizó las pruebas locales. Las migraciones remotas, los envíos y el despliegue desde el agente siguen fuera del alcance actual.

## Arranque local

Con Node.js 22 y las dependencias instaladas, abre una terminal en la carpeta del proyecto:

```powershell
Set-Location -LiteralPath 'C:\Programacion\instituto_tecnologico_san_miguel'
npm.cmd run dev
```

Abre http://127.0.0.1:3000 para la landing o http://127.0.0.1:3000/vista-previa para los paneles ficticios.

La ruta técnica http://127.0.0.1:3000/api/health conserva la respuesta prevista:

```json
{"status":"ok","service":"instituto-san-miguel"}
```

Esta ruta solo comprueba el servidor de la aplicación. No comprueba Supabase, usuarios, correo ni servicios que todavía no se han conectado. La vista previa no consulta Supabase y sus cambios se reinician al recargar. Ningún recorrido de muestra acredita por sí mismo la seguridad del backend real.

Detén el servidor con Ctrl+C en la terminal que lo ejecuta. Los comandos están limitados a la dirección local del computador.

## Instalación reproducible y comprobaciones

En una copia nueva del repositorio, instala las dependencias fijadas con `npm.cmd ci`. El archivo package-lock.json registra las versiones del árbol de dependencias; debe conservarse en Git.

| Comando | Propósito |
|---|---|
| `npm.cmd run dev` | Servidor de desarrollo local. |
| `npm.cmd run lint` | Comprobar reglas de código con ESLint. |
| `npm.cmd run typecheck` | Generar tipos de rutas y comprobar TypeScript. |
| `npm.cmd run build` | Crear la versión optimizada con Webpack; Turbopack falló al iniciar el proceso de CSS en este entorno. |
| `npm.cmd run start` | Ejecutar localmente una compilación creada con build. |
| `npm.cmd run check:supabase` | Consultar la configuración de Auth con la clave local y comprobar que el registro público está desactivado. |
| `npm.cmd run test:services` | Probar localmente la comprobación de conexión, sin servicios externos. |
| `npm.cmd run test:seed` | Probar el cargador con respuestas locales, sin red ni credenciales reales. |
| `npm.cmd run seed:check` | Comprobación manual de solo lectura antes de cargar la muestra; requiere configuración privada y referencia de proyecto. Ver [guía](docs/DATOS-DE-DEMOSTRACION.md). |
| `npm.cmd run test:local-http` | Probar páginas y rechazos sin sesión; requiere la compilación ejecutándose en 127.0.0.1:3001. |

Las reglas académicas y los permisos tienen suites SQL locales; Vitest y Playwright como dependencias siguen previstos para ampliar la automatización. Las cuentas, integraciones y condiciones gratuitas se comprobarán en su etapa, sin introducir secretos en los documentos.
