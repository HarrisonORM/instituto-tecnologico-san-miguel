# Preparar los datos de demostración

La muestra conserva las 47 identidades aprobadas: 40 estudiantes, cuatro docentes, un administrativo académico y dos administradores del sistema, además de cinco carreras, cuatro materias y seis grupos. Las cuentas propias existentes son adicionales: no se sustituyen ni forman parte de esas 47.

El bloqueo anterior rechazaba cualquier perfil o usuario Auth ajeno a la etiqueta sintética, incluido el administrador del propietario. Ahora el cargador conserva esas cuentas y comprueba las identidades de la muestra antes de escribir. No adopta una dirección coincidente sin etiqueta ni un perfil sin procedencia reconocida. Comprueba documentos, roles, estados y destinos; una respuesta de alta inesperada no puede vincular otro perfil.

## Primero comprobar, sin cargar

Actualización del 7 de diciembre: el propietario confirmó que el proyecto estaba pausado y comunicó haber pulsado la reanudación. La comprobación posterior todavía no pudo consultar datos porque el subdominio no resolvió en DNS (ENOTFOUND y NXDOMAIN en consulta pública), aunque supabase.com sí resolvió y el destino local coincide. Falta confirmar si el panel sigue restaurando o ya muestra Active/Healthy. Cuando el proyecto esté operativo y su dirección disponible, repetir solo seed:check. No reinstalar migraciones ni crear un proyecto sustituto. Referencia oficial: [pausa y reanudación](https://supabase.com/docs/guides/platform/free-project-pausing).

El 16 de noviembre de 2026 el propietario confirmó la corrección de roles antiguos y la instalación de 023. No repetir esas operaciones. La ejecución posterior de seed:check terminó correctamente: 47 cuentas de muestra, 47 altas Auth necesarias y cinco perfiles propios conservados. No se realizó la carga. El detalle y los límites de la comprobación están en ESTADO.md.

En .env.local conservar las claves existentes sin compartirlas y configurar DEMO_PROJECT_REF con la referencia del proyecto dedicado. Mantener DEMO_SEED_ALLOWED=false y DEMO_ACCEPT_SAMPLE_DATA=false. Ejecutar manualmente:

```powershell
npm.cmd run seed:check
```

El comando usa las credenciales de servidor existentes para consultar el directorio y la estructura. No necesita DEMO_SEED_PASSWORD ni activar las banderas de escritura. No crea ni modifica cuentas, contraseñas, roles o datos; tampoco genera seed-map.json. Informa cantidades, no nombres, correos, claves ni contraseñas.

La comprobación acepta cuentas propias adicionales. Se detiene ante roles duplicados, documentos coincidentes, direcciones reservadas sin procedencia reconocida o estructura académica ajena. No mezcla automáticamente carreras o grupos creados manualmente. Las identidades y registros protegidos se conservan para revisión.

## Carga posterior

La escritura sigue deshabilitada por defecto. El propietario deberá revisar el resultado anterior y autorizar el bloque de carga real antes de habilitar ambas banderas, configurar una clave maestra privada de al menos 16 caracteres y ejecutar seed:demo. No guardar estos valores en Git, Vercel ni mensajes. No se activaron ni ejecutaron en este bloque.

Las altas usan únicamente direcciones .invalid y la API administrativa de creación; no el flujo de invitaciones. Cada contraseña se deriva de forma diferente mediante HMAC y no se imprime durante la carga. Las cuentas propias no reciben PATCH, cambios de contraseña, roles ni permisos. Los seis permisos académicos iniciales corresponden solo al administrativo de la muestra.

No se repite ni repara automáticamente una carga iniciada: si ya hay alguna identidad de la muestra, seed:demo se detiene sin escribir. seed:check permite revisar el estado. Esto evita restaurar relaciones o permisos retirados por el operador y alterar perfiles o calificaciones después de utilizar la muestra. Si una carga falla a mitad, conservar los registros y revisar; las solicitudes Auth y datos no forman una única transacción.

El archivo privado work/seed-map.json contiene solo referencias operativas y se guarda al completar la carga. work y los archivos de entorno están excluidos de Git. La consulta de credenciales sigue siendo una operación local deliberada y permanece deshabilitada por defecto.

Los porcentajes 60/40, actividades, notas y fechas del cargador son ejemplos para revisar, no reglas institucionales nuevas. No usar la herramienta en un proyecto con historial real ni retirar protecciones para forzar una repetición.

## Comprobaciones realizadas

El bloque del 7 de diciembre amplía a 16 las pruebas locales del cargador. Incluye errores DNS iniciales sin escrituras en modo de consulta y carga, ocultación de datos privados de transporte y un timeout después de intentar un alta Auth sin reintentar ni afirmar ausencia de cambios remotos. Las trece pruebas siguientes describen la base anterior; siguen incluidas.

Trece pruebas ejecutan el cargador con transporte y almacenamiento simulados, sin red ni .env.local: comprobación con cero escrituras, alta de 47 cuentas adicionales preservando administrador/rol, colisiones de correo/documento/perfil, rol cambiado o duplicado, estructura ajena, carga parcial, suspensión/cierre, destino incorrecto y respuesta Auth inesperada. Una repetición conserva el nombre editado y la nota existente al detenerse sin escribir. ESLint aprobado.

Las trece pruebas locales anteriores no consultaron ni modificaron Supabase. Posteriormente se ejecutó únicamente el diagnóstico remoto de solo lectura indicado arriba, sin mostrar credenciales ni enviar correos. Estas comprobaciones no certifican cuotas, entrega de correo, persistencia de una carga real ni el recorrido académico conectado. No se repitieron build, tipos o SQL: este último bloque solo actualiza documentación, sin modificar interfaz o migraciones.
