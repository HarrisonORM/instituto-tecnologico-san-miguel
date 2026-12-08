# Preparar los datos de demostración

## Estado actual: muestra cargada

El 7 de diciembre de 2026 se reanudó el proyecto, pasó la comprobación previa y el propietario autorizó expresamente la carga. Se crearon las 47 cuentas de demostración y sus datos académicos. Hay 52 perfiles en total; los cinco propios conservaron sus datos, roles y permisos. La comprobación posterior devuelve cero cuentas Auth y perfiles de muestra pendientes. No repetir seed:demo.

La verificación de la carga inicial confirmó cinco carreras, un período, cuatro materias, seis grupos, seis asignaciones docentes, 80 matrículas, ocho categorías, 12 actividades, 160 registros de entrega esperada, 106 versiones textuales y 52 notas con historial. Los seis permisos pertenecen solo al administrativo de la muestra. Las credenciales de un estudiante y un docente se comprobaron con sus propias sesiones y lecturas RLS; ambas sesiones se cerraron.

Después, con autorización expresa, se completó un recorrido mediante la API de la web publicada: persona-41 creó una actividad dirigida únicamente a persona-01; ese estudiante entregó una versión textual y consultó el comentario, la nota 4.2/5, el historial y la notificación interna. Se comprobó el aislamiento de persona-02 y la denegación de autocalificación. Este recorrido añadió sus registros a la carga inicial; no se repitió el censo completo. Las tres sesiones de prueba quedaron cerradas. La revisión visual es manual y sigue pendiente: [pasos y resultados](RECORRIDO-ACADEMICO-COMPROBADO.md). Los archivos, reemplazos, cierre y otros flujos conectados todavía requieren comprobación.

La clave maestra local está en work/seed-private.env y el mapa en work/seed-map.json; ambos quedan fuera de Git. No eliminarlos ni publicarlos. Para consultar una cuenta en la terminal privada del propietario, establecer temporalmente DEMO_CREDENTIAL_ACCESS=true y ejecutar Node cargando .env.local y work/seed-private.env junto con scripts/show-demo-credential.mjs y el identificador persona-NN. Retirar la variable de acceso al terminar. No ejecutar esa consulta en logs públicos ni pegar la contraseña en el chat. Las banderas permanentes de escritura siguen apagadas.

Las cuentas persona-01 y persona-41 permiten empezar como estudiante y docente respectivamente. persona-45 es el administrativo académico; persona-46 y persona-47 son administradores del sistema de muestra. Sus factores MFA no se configuraron en esta carga y estas cuentas no sustituyen administradores reales controlados. No compartir accesos administrativos en una demostración pública.

Los apartados siguientes conservan la preparación y los límites del cargador; la carga prevista ya se realizó. Las direcciones .invalid no reciben correo y no permiten comprobar recuperación real por buzón.

La muestra conserva las 47 identidades aprobadas: 40 estudiantes, cuatro docentes, un administrativo académico y dos administradores del sistema, además de cinco carreras, cuatro materias y seis grupos. Las cuentas propias existentes son adicionales: no se sustituyen ni forman parte de esas 47.

El bloqueo anterior rechazaba cualquier perfil o usuario Auth ajeno a la etiqueta sintética, incluido el administrador del propietario. Ahora el cargador conserva esas cuentas y comprueba las identidades de la muestra antes de escribir. No adopta una dirección coincidente sin etiqueta ni un perfil sin procedencia reconocida. Comprueba documentos, roles, estados y destinos; una respuesta de alta inesperada no puede vincular otro perfil.

## Primero comprobar, sin cargar

La comprobación inicial del 7 de diciembre falló por resolución DNS mientras el proyecto estaba pausado/reanudándose. Después el propietario confirmó Active/Healthy, la dirección volvió a resolver y seed:check pasó antes de la carga autorizada. No fue necesario reinstalar migraciones ni crear un proyecto sustituto. Referencia oficial: [pausa y reanudación](https://supabase.com/docs/guides/platform/free-project-pausing).

El 16 de noviembre de 2026 el propietario confirmó la corrección de roles antiguos y la instalación de 023. No repetir esas operaciones. La ejecución posterior de seed:check terminó correctamente: 47 cuentas de muestra, 47 altas Auth necesarias y cinco perfiles propios conservados. No se realizó la carga. El detalle y los límites de la comprobación están en ESTADO.md.

En .env.local conservar las claves existentes sin compartirlas y configurar DEMO_PROJECT_REF con la referencia del proyecto dedicado. Mantener DEMO_SEED_ALLOWED=false y DEMO_ACCEPT_SAMPLE_DATA=false. Ejecutar manualmente:

```powershell
npm.cmd run seed:check
```

El comando usa las credenciales de servidor existentes para consultar el directorio y la estructura. No necesita DEMO_SEED_PASSWORD ni activar las banderas de escritura. No crea ni modifica cuentas, contraseñas, roles o datos; tampoco genera seed-map.json. Informa cantidades, no nombres, correos, claves ni contraseñas.

La comprobación acepta cuentas propias adicionales. Se detiene ante roles duplicados, documentos coincidentes, direcciones reservadas sin procedencia reconocida o estructura académica ajena. No mezcla automáticamente carreras o grupos creados manualmente. Las identidades y registros protegidos se conservan para revisión.

## Carga realizada y protección contra repeticiones

La escritura sigue deshabilitada por defecto. El propietario revisó el resultado y autorizó la carga del 7 de diciembre. Las banderas se habilitaron únicamente para ese proceso y la clave maestra quedó en el archivo privado indicado arriba. No guardar estos valores en Git, Vercel ni mensajes. La muestra ya existe: cualquier repetición requiere revisar el estado y no está autorizada automáticamente.

Las altas usan únicamente direcciones .invalid y la API administrativa de creación; no el flujo de invitaciones. Cada contraseña se deriva de forma diferente mediante HMAC y no se imprime durante la carga. Las cuentas propias no reciben PATCH, cambios de contraseña, roles ni permisos. Los seis permisos académicos iniciales corresponden solo al administrativo de la muestra.

No se repite ni repara automáticamente una carga iniciada: si ya hay alguna identidad de la muestra, seed:demo se detiene sin escribir. seed:check permite revisar el estado. Esto evita restaurar relaciones o permisos retirados por el operador y alterar perfiles o calificaciones después de utilizar la muestra. Si una carga falla a mitad, conservar los registros y revisar; las solicitudes Auth y datos no forman una única transacción.

El archivo privado work/seed-map.json contiene solo referencias operativas y se guarda al completar la carga. work y los archivos de entorno están excluidos de Git. La consulta de credenciales sigue siendo una operación local deliberada y permanece deshabilitada por defecto.

Los porcentajes 60/40, actividades, notas y fechas del cargador son ejemplos para revisar, no reglas institucionales nuevas. No usar la herramienta en un proyecto con historial real ni retirar protecciones para forzar una repetición.

## Comprobaciones realizadas

El bloque del 7 de diciembre amplía a 16 las pruebas locales del cargador. Incluye errores DNS iniciales sin escrituras en modo de consulta y carga, ocultación de datos privados de transporte y un timeout después de intentar un alta Auth sin reintentar ni afirmar ausencia de cambios remotos. Las trece pruebas siguientes describen la base anterior; siguen incluidas.

Trece pruebas ejecutan el cargador con transporte y almacenamiento simulados, sin red ni .env.local: comprobación con cero escrituras, alta de 47 cuentas adicionales preservando administrador/rol, colisiones de correo/documento/perfil, rol cambiado o duplicado, estructura ajena, carga parcial, suspensión/cierre, destino incorrecto y respuesta Auth inesperada. Una repetición conserva el nombre editado y la nota existente al detenerse sin escribir. ESLint aprobado.

Las trece pruebas locales anteriores no consultaron ni modificaron Supabase. Posteriormente se ejecutó únicamente el diagnóstico remoto de solo lectura indicado arriba, sin mostrar credenciales ni enviar correos. Estas comprobaciones no certifican cuotas, entrega de correo, persistencia de una carga real ni el recorrido académico conectado. No se repitieron build, tipos o SQL: este último bloque solo actualiza documentación, sin modificar interfaz o migraciones.
