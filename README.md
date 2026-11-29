# CarteraSmart — Priorizador de Cobranzas Vehiculares

Aplicación web para analizar el atraso de una cartera de financiamientos vehiculares y organizar su revisión por prioridad. Desarrollada con Codex para el curso Agentes Inteligentes para la Gestión de la UNMSM.

[Abrir CarteraSmart en GitHub Pages](https://juscamayta25.github.io/carterasmart-cobranzas/)

## Problema y usuario objetivo

La revisión manual de contratos dificulta identificar atrasos y decidir qué contratos atender primero. CarteraSmart calcula indicadores y clasifica los contratos a partir de los días de atraso para apoyar la planificación de cobranzas. Está dirigida a analistas y gestores que administran carteras de financiamiento vehicular en entidades financieras.

## Qué hace la V1

- Carga un CSV local o los 24 contratos ficticios incluidos y muestra los registros validados antes del análisis.
- Muestra el total de contratos, los recuentos de contratos al día, con atraso, de prioridad alta y de prioridad crítica, y el saldo vencido total.
- Presenta el ID, cliente, días de atraso, saldo vencido y prioridad de cada contrato. La tabla va desde los contratos de prioridad crítica hasta los contratos al día. Dentro de una prioridad muestra primero los mayores atrasos.
- Muestra los errores de carga y validación con instrucciones para corregir el CSV.

## Mejora de la V2

En la V1, la tabla mostraba la prioridad de cada contrato. Para conocer el motivo de una clasificación, el analista tenía que comparar los días de atraso con el panel general de reglas.

Después de ejecutar el análisis en la V2, pulsa **Ver explicación** junto al contrato de interés. El diálogo **¿Por qué esta prioridad?** muestra el ID del contrato, los días de atraso observados, la prioridad asignada, la regla exacta y una breve justificación. JavaScript genera la explicación a partir del resultado del análisis y de las reglas de la V1. Para volver a la tabla, pulsa **Cerrar explicación** o Escape.

Consulta la [instrucción original de la mejora](docs/evidencias/prompt-mejora-v2.txt), el [registro de pruebas de la V2](docs/evidencias/pruebas-v2.md) y la [captura de la explicación](docs/evidencias/mejora-v2.png).

## Cómo ejecutarla y usarla

La aplicación usa HTML5, CSS3, JavaScript y archivos CSV. Se sirve como sitio estático compatible con GitHub Pages. El navegador realiza todo el procesamiento.

1. En una terminal abierta en la raíz del proyecto, ejecuta el siguiente comando.

   ```powershell
   python -m http.server 8000
   ```

2. Abre [http://localhost:8000](http://localhost:8000) en tu navegador.
3. Pulsa **Usar datos de ejemplo** para cargar la cartera ficticia o **Seleccionar CSV** para elegir un archivo propio con datos ficticios. Revisa los contratos cargados.
4. Pulsa **Ejecutar análisis** para ver los indicadores y la tabla ordenada.

## Formato del CSV y validación

Usa UTF-8 y comas para separar las columnas. Incluye `id_contrato`, `cliente`, `dias_atraso` y `saldo_vencido` en la cabecera. Puedes reordenar las columnas y agregar otras. La aplicación ignora las columnas adicionales y las líneas en blanco. Si un campo contiene una coma o comillas, encierra el campo entre comillas dobles y duplica cada comilla interior. La validación recorta los espacios al principio y al final de cada campo.

Los días de atraso deben ser enteros no negativos dentro del rango seguro de JavaScript. Expresa el saldo vencido en soles peruanos (PEN), con punto decimal y hasta dos decimales, sin símbolo de moneda ni separadores de miles. Los saldos deben ser no negativos y su suma puede llegar hasta `90071992547409.91` soles. Usa identificadores distintos y completa los cuatro campos de cada fila. La comparación de identificadores distingue mayúsculas y minúsculas.

La aplicación rechaza el archivo completo si está vacío, tiene un formato incorrecto o contiene registros inválidos. Indica qué columnas o filas requieren corrección y deshabilita el análisis. Corrige el archivo y vuelve a seleccionarlo para cargar el conjunto válido.

## Reglas de priorización

| Días de atraso | Clasificación |
| ---: | --- |
| 0 | Al día |
| 1–30 | Prioridad media |
| 31–60 | Prioridad alta |
| 61 o más | Prioridad crítica |

## Archivos del proyecto

| Ruta | Contenido |
| --- | --- |
| `index.html` | Interfaz del panel. |
| `css/styles.css` | Estilos y diseño adaptable. |
| `js/app.js` | Carga de archivos, interacción con el panel y vista de explicación. |
| `js/cartera.mjs` | Lectura, validación, clasificación, indicadores y generación de explicaciones. |
| [`data/contratos_ejemplo.csv`](data/contratos_ejemplo.csv) | Cartera ficticia para probar el análisis. |
| [`docs/evidencias/`](docs/evidencias/) | Encargos originales, entradas y evidencias de las pruebas de ambas versiones. |

Consulta el [registro de pruebas de la V1](docs/evidencias/pruebas-v1.md) y el [encargo original de Codex](docs/evidencias/prompt-inicial.txt).

## Limitaciones de la V1

El análisis se limita a un archivo CSV por vez y utiliza exclusivamente los días de atraso para asignar prioridad. Los registros y los resultados se mantienen en la pestaña mientras está abierta y se pierden al recargarla.

Aplicación demostrativa con datos ficticios. Las prioridades son referenciales y no constituyen decisiones crediticias automatizadas.
