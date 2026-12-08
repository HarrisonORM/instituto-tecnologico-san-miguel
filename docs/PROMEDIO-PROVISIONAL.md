# Promedio provisional por categorías

Regla aprobada por el propietario durante la revisión integral del 8 de diciembre de 2026. Implementación en `202612080024_provisional_result.sql`; validada localmente. Todavía no aplicada al proyecto remoto en este bloque.

## Cómo se calcula

1. Se toman únicamente las actividades asignadas al estudiante en el grupo consultado.
2. Dentro de cada categoría se promedian solo las actividades que ya tienen calificación. Una nota cero sí es una calificación.
3. Se multiplica ese promedio por el peso de la categoría.
4. Se suman esos productos y se dividen entre la suma de los pesos de las categorías que tienen al menos una nota.

Así se respetan los pesos sin convertir actividades pendientes en ceros. Tampoco se da más importancia a una categoría solo porque tiene más actividades.

Ejemplo: Tareas pesa 60 % y contiene notas 3.0 y 5.0; su promedio es 4.0. Proyecto pesa 40 % pero todavía no tiene notas. El provisional es `(4 × 60) / 60 = 4.00`. Cuando Proyecto reciba una nota de 2.0, será `(4 × 60 + 2 × 40) / 100 = 3.20`.

La pantalla muestra por separado cuántas actividades están calificadas y cuántas siguen pendientes. La respuesta de la base distingue además no entregadas y entregadas sin revisar. Sin notas se muestra un guion y una explicación, sin inventar un cero. El provisional se presenta con dos decimales; las notas individuales conservan la precisión registrada.

## Lo que ocurre al cerrar

Este cálculo es orientativo durante el período abierto. No cambia el procedimiento de cierre, los ceros de actividades no entregadas, el bloqueo por entregas sin revisar ni el redondeo final aprobado. Una vez cerrado el período, la pantalla utiliza el resultado final persistido.

La función comprueba la matrícula de quien consulta y usa `auth.uid()` para seleccionar sus entregas. No recibe un identificador arbitrario de estudiante. Conserva la protección por rol, relación académica y estado de cuenta.

## Activarlo en la plataforma publicada

La actualización 023 ya fue confirmada por el propietario. Aplicar únicamente la migración 024 en el SQL Editor del proyecto dedicado y después publicar el frontend de este bloque. No reinstalar la base, ejecutar `bootstrap.sql`, repetir la semilla ni volver a aplicar 021–023.

El archivo entregable `actualizar-promedio-provisional-san-miguel.sql` contiene la misma función de la migración y una comprobación final de solo lectura. No cambia cuentas, notas, archivos ni factores MFA. La consulta final confirma la definición instalada; no sustituye la prueba con una cuenta de estudiante.

Comprobación posterior: entrar como estudiante, abrir Calificaciones y comparar una materia con sus actividades calificadas y sus categorías. Una materia sin notas debe informar esa situación. Comprobar también que otro estudiante no puede consultar el grupo ajeno. Si falla la lectura, usar Reintentar promedio; si el servidor conserva la función antigua, la pantalla informa que falta revisar la actualización.

## Evidencia local

- Pruebas Node del cálculo de muestra: categorías vacías, pesos diferentes, cero legítimo, ausencia de notas y período cerrado.
- Suite SQL `provisional_result.sql`: medias ponderadas, pendientes, aislamiento entre estudiantes y período cerrado.
- Navegador aislado: precisión de notas individuales y presentación separada de calificadas/pendientes.

La misma política se usa en la vista previa y en PostgreSQL. El transporte simulado del navegador no acredita por sí solo la configuración del servicio remoto.
