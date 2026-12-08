# Revisar el recorrido académico en pantalla

Fecha: 7 de diciembre de 2026. La prueba autorizada terminó correctamente mediante la API de la web publicada. Estos pasos permiten revisar manualmente los registros ya creados; no hace falta publicar otra actividad ni volver a entregar o calificar.

## Resultado observado

| Paso | Resultado comprobado por API |
|---|---|
| Inicio de sesión | Docente persona-41 y estudiante persona-01 activos, con su único rol esperado. |
| Publicación | Una actividad en un grupo compartido, dirigida únicamente a persona-01. |
| Entrega | Una versión textual confirmada, legible por su docente. |
| Conversación | Comentario del docente visible para el estudiante. |
| Calificación | 4.2/5 visible inmediatamente para el estudiante. |
| Trazabilidad | Historial con autor docente y notificación interna de calificación. |
| Aislamiento | persona-02 no puede consultar esa actividad ni la entrega de su compañero. |
| Autocalificación | HTTP 403; la nota permaneció nula hasta que la guardó el docente. |
| Cierre de prueba | Tres sesiones abiertas y tres cerradas con alcance local. |

La actividad se llama **Claves primarias y relaciones - prueba guiada 07-12-2026**. Su fecha límite es el **10 de diciembre de 2026 a las 23:59, hora de Colombia**. La entrega explica las claves primarias y las relaciones mediante student_id y task_id. El comentario empieza por «La explicación identifica correctamente las claves y sus relaciones».

## Accesos privados

En tu terminal privada de PowerShell, abre la carpeta del proyecto:

```powershell
Set-Location -LiteralPath 'C:\Programacion\instituto_tecnologico_san_miguel'
```

Para consultar el correo y la contraseña del estudiante, ejecuta el bloque completo:

```powershell
$env:DEMO_CREDENTIAL_ACCESS = "true"
try {
  node --env-file-if-exists=.env.local --env-file=work/seed-private.env scripts/show-demo-credential.mjs persona-01
} finally {
  Remove-Item Env:\DEMO_CREDENTIAL_ACCESS -ErrorAction SilentlyContinue
}
```

Para el docente, repite el bloque cambiando persona-01 por persona-41. Para comprobar visualmente el aislamiento, usa persona-02. Las cuentas ya existen; no requieren otra invitación. No compartas las contraseñas ni los archivos privados de work.

## Revisión como estudiante

1. Abre [la pantalla de acceso](https://instituto-tecnologico-san-miguel.vercel.app/acceso) e inicia sesión como persona-01. Utiliza el acceso real; la vista previa tiene datos independientes.
2. En **Mis tareas**, busca «Claves primarias y relaciones». Si existe un filtro de grupo activo, selecciona todos los grupos disponibles.
3. Pulsa **Abrir tarea**. Comprueba la respuesta entregada, **Versión 1**, el aviso de entrega confirmada y la nota **4.2 / 5.0**.
4. En **Conversación de la entrega**, comprueba el comentario del docente. Abre **Historial de calificaciones** y verifica el cambio de nota vacía a 4.2 y su motivo.
5. Revisa **Notificaciones**: debe existir la notificación de esa calificación. No hace falta marcarla ni realizar otra modificación.
6. Cierra sesión antes de cambiar de cuenta.

## Revisión como docente

1. Inicia sesión como persona-41.
2. En **Entregas**, busca la misma actividad y pulsa **Revisar**. Si hay un filtro de grupo activo, selecciona todos los grupos disponibles.
3. Selecciona la entrega del destinatario y comprueba el texto, el comentario y la nota guardada de 4.2. El formulario permite editar, pero para esta revisión basta consultar.
4. Cierra sesión. Si quieres comprobar el aislamiento en pantalla, entra como persona-02: esa actividad dirigida a persona-01 no debe aparecer en sus tareas.

Si algún resultado difiere, anota el rol, la sección y el mensaje exacto. Puedes compartir una captura que oculte credenciales y enlaces privados. No vuelvas a ejecutar la semilla o el guion para corregirlo.

## Alcance que queda pendiente

Este resultado comprueba las operaciones y lecturas de la API publicada, con persistencia real en Supabase. La revisión visual sigue pendiente de tu comprobación. No se han probado en este recorrido adjuntos, reemplazos, cierre de períodos, selección de varios grupos o promedio provisional. No se enviaron correos ni se hicieron borrados, cambios de roles, migraciones o despliegues. La nota es ilustrativa de la muestra.

Los datos iniciales de la muestra se conservan y este recorrido añadió sus propios registros. Las referencias e informe están en work, excluidos de Git; no repetir el guion ni la carga. El siguiente bloque técnico es comprobar archivos privados y reemplazos, con su alcance acordado antes de escribir nuevos datos remotos.
