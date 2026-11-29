# Pruebas de CarteraSmart V1

Ejecutadas el 28 de noviembre de 2026 en Chrome 159 sobre Windows, con la aplicación servida desde `http://127.0.0.1:8000/`. La prueba automatizó los clics y utilizó el selector de archivos del navegador para elegir los CSV locales. Las capturas corresponden a una ventana de 1440 × 1120 píxeles.

## Prueba 1 · Caso habitual

**Entrada.** [contratos_ejemplo.csv](../../data/contratos_ejemplo.csv), con 24 contratos ficticios.

**Pasos.** Pulsar **Usar datos de ejemplo**, comprobar la vista previa y pulsar **Ejecutar análisis**.

**Resultado esperado.** La vista previa contiene los 24 contratos en el orden del CSV. Tras el análisis, cada prioridad corresponde a los días de atraso, la tabla ordena los registros de mayor prioridad a contratos al día y los seis indicadores coinciden con el cálculo independiente. La interfaz indica que el análisis terminó correctamente.

**Resultado observado.** Se compararon las 24 filas de la vista previa y las 24 filas clasificadas con los datos y las reglas del encargo. Hubo 6 contratos por prioridad. El primer resultado fue `CS-012` con 142 días y prioridad crítica. El último fue `CS-021` con 0 días y estado al día. La interfaz mostró «Análisis completado. Se procesaron 24 contratos.» sin errores.

| Indicador | Esperado | Observado |
| --- | ---: | ---: |
| Contratos totales | 24 | 24 |
| Al día | 6 | 6 |
| Con atraso | 18 | 18 |
| Prioridad alta | 6 | 6 |
| Prioridad crítica | 6 | 6 |
| Saldo vencido total | S/ 27,041.90 | S/ 27,041.90 |

**Resultado.** Aprobada. [Captura del análisis](caso-habitual.png).

## Prueba 2 · Datos inválidos

**Entrada.** [contratos_sin_dias_atraso.csv](contratos_sin_dias_atraso.csv), con dos filas y sin la columna `dias_atraso`. Para recuperar el flujo se seleccionó [contratos_ejemplo.csv](../../data/contratos_ejemplo.csv).

**Pasos.** Con los resultados de la prueba 1 visibles, pulsar **Seleccionar CSV** y elegir el archivo inválido. Después, seleccionar el archivo válido y ejecutar el análisis.

**Resultado esperado.** La interfaz identifica la columna ausente, indica cómo corregirla, retira los resultados previos y deshabilita el análisis. La selección de otro CSV válido permite recuperar la vista previa y volver a analizar.

**Resultado observado.** Se mostró «Faltan columnas obligatorias (dias_atraso). Agrégalas a la cabecera y separa las columnas con comas.» Los seis indicadores volvieron a mostrar guiones, la tabla quedó vacía y el botón **Ejecutar análisis** quedó deshabilitado. La selección posterior del archivo válido volvió a cargar 24 filas y el análisis reprodujo los seis indicadores de la prueba 1.

**Resultado.** Aprobada. [Captura del rechazo](datos-invalidos.png).

## Comprobación móvil

Se comprobó una ventana emulada de 390 × 844 píxeles. Los paneles se apilaron en una columna, la página conservó el ancho de la pantalla y la tabla permitió desplazamiento horizontal dentro de su contenedor. El navegador no registró excepciones de JavaScript ni respuestas HTTP de error durante las pruebas.
