# Pruebas de CarteraSmart V2

Ejecutadas el 28 de noviembre de 2026 en Chrome 159 sobre Windows. Se utilizó la aplicación servida desde `http://127.0.0.1:8000/`, con el CSV de ejemplo y la entrada inválida de la V1. [Registro original de la V1](pruebas-v1.md).

## Cambios respecto a la V1

La V1 mostraba la prioridad y el panel general de reglas. En la V2, cada contrato analizado tiene el botón **Ver explicación**, que abre el diálogo **¿Por qué esta prioridad?** con el ID, los días de atraso, la prioridad asignada, la regla exacta y una justificación generada por JavaScript con los datos del análisis.

## Prueba 3 · Explicación de CS-012

**Entrada.** [contratos_ejemplo.csv](../../data/contratos_ejemplo.csv), contrato `CS-012`, con 142 días de atraso.

**Resultado esperado.** La tabla muestra prioridad crítica. Al abrir la explicación, el diálogo muestra `CS-012`, 142 días, prioridad crítica, la regla «61 días o más» y una justificación que indica que 142 días satisfacen ese mínimo. Los seis indicadores conservan sus valores y la explicación se puede cerrar.

**Resultado observado.** Se llegó a **Ver explicación** con Tab y se abrió con Enter. Aparecieron `CS-012`, `142`, «Prioridad crítica» y «61 días o más», junto con el texto «El contrato registra 142 días de atraso y cumple el mínimo de 61 días para la prioridad crítica.» El cierre funcionó tanto con **Cerrar explicación** como con Escape y devolvió el foco al botón del contrato. Antes, durante y después de abrir la explicación, los indicadores mostraron 24 contratos, 6 al día, 18 con atraso, 6 de prioridad alta, 6 de prioridad crítica y S/ 27,041.90 de saldo vencido total.

**Estado.** Aprobada. [Captura de Chrome con el diálogo abierto](mejora-v2.png).

## Límites de clasificación

Se abrieron las explicaciones de estos contratos ficticios del CSV de ejemplo. Los días del diálogo, la prioridad de la tabla y la regla aplicada coincidieron con lo esperado en los seis casos.

| Contrato | Días | Prioridad esperada y observada | Regla esperada y observada |
| --- | ---: | --- | --- |
| `CS-001` | 0 | Al día | 0 días |
| `CS-006` | 1 | Prioridad media | 1–30 días |
| `CS-010` | 30 | Prioridad media | 1–30 días |
| `CS-007` | 31 | Prioridad alta | 31–60 días |
| `CS-011` | 60 | Prioridad alta | 31–60 días |
| `CS-008` | 61 | Prioridad crítica | 61 días o más |

**Estado.** Aprobados los seis límites.

## Repetición de las pruebas de la V1

| Prueba y entrada | Resultado esperado | Resultado observado | Estado |
| --- | --- | --- | --- |
| 1 · [CSV de ejemplo](../../data/contratos_ejemplo.csv) | Vista previa de 24 contratos en el orden del CSV, seguida de la tabla ordenada por prioridad y los seis indicadores de la V1. | Se comprobaron las 24 filas de la vista previa y del análisis, sus prioridades y su orden. Los indicadores coincidieron con la V1 y la interfaz confirmó el análisis. | Aprobada |
| 2 · [CSV sin `dias_atraso`](contratos_sin_dias_atraso.csv) | Mensaje que identifica la columna ausente, análisis deshabilitado y posibilidad de seleccionar un CSV válido. | El mensaje indicó cómo agregar `dias_atraso`. La tabla quedó vacía, los indicadores mostraron guiones y el botón de análisis se deshabilitó. Al seleccionar el CSV válido, volvieron a aparecer las 24 filas y se recuperaron los seis indicadores. | Aprobada |

## Comprobaciones adicionales

- A 390 × 844 píxeles, **Ver explicación** estaba visible sin desplazar la tabla horizontalmente. El diálogo se abrió y cerró dentro del área visible.
- En un CSV temporal de un contrato, el ID `<b>CS-LITERAL</b>` y el cliente `<i>Cliente ficticio</i>` se mostraron como texto. Chrome no creó elementos HTML a partir de esos valores.
- Chrome no registró excepciones de JavaScript ni respuestas HTTP de error durante las pruebas.
