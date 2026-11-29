import { analyzeContracts, explainPriority, parseContracts } from './cartera.mjs';

const fileInput = document.querySelector('#csv-file');
const selectFile = document.querySelector('#select-file');
const loadExample = document.querySelector('#load-example');
const runAnalysis = document.querySelector('#run-analysis');
const fileName = document.querySelector('#file-name');
const fileDetail = document.querySelector('#file-detail');
const feedback = document.querySelector('#feedback');
const overviewDetail = document.querySelector('#overview-detail');
const tableRegion = document.querySelector('#table-region');
const tableDetail = document.querySelector('#table-detail');
const priorityHeading = document.querySelector('#priority-heading');
const contractRows = document.querySelector('#contract-rows');
const emptyTable = document.querySelector('#empty-table');
const explanationDialog = document.querySelector('#priority-explanation');
const explanationFields = {
  contract: document.querySelector('#explanation-contract'),
  days: document.querySelector('#explanation-days'),
  priority: document.querySelector('#explanation-priority'),
  rule: document.querySelector('#explanation-rule'),
  text: document.querySelector('#explanation-text'),
};
const kpis = {
  total: document.querySelector('#kpi-total'),
  current: document.querySelector('#kpi-current'),
  late: document.querySelector('#kpi-late'),
  high: document.querySelector('#kpi-high'),
  critical: document.querySelector('#kpi-critical'),
  balanceCents: document.querySelector('#kpi-balance'),
};

const numberFormat = new Intl.NumberFormat('es-PE');
const decoder = new TextDecoder('utf-8', { fatal: true });
const exampleUrl = new URL('../data/contratos_ejemplo.csv', import.meta.url);
let loadedContracts = [];
let loadVersion = 0;

function formatBalance(cents) {
  const soles = numberFormat.format(Math.floor(cents / 100));
  const fraction = String(cents % 100).padStart(2, '0');
  return `S/ ${soles}.${fraction}`;
}

function contractCount(count) {
  return `${numberFormat.format(count)} ${count === 1 ? 'contrato' : 'contratos'}`;
}

function showFeedback(tone, message, details = []) {
  feedback.dataset.tone = tone;
  feedback.textContent = message;
  if (details.length) {
    const list = document.createElement('ul');
    for (const detail of details) {
      const item = document.createElement('li');
      item.textContent = detail;
      list.append(item);
    }
    feedback.append(list);
  }
}

function renderIndicators(indicators) {
  for (const [name, element] of Object.entries(kpis)) {
    const formatValue = name === 'balanceCents' ? formatBalance : numberFormat.format;
    element.textContent = indicators ? formatValue(indicators[name]) : '—';
  }
  overviewDetail.textContent = indicators
    ? 'Indicadores del archivo analizado.'
    : 'Carga un CSV y ejecuta el análisis para ver los indicadores.';
}

function appendCell(row, value, className) {
  const cell = row.insertCell();
  if (className) cell.className = className;
  cell.textContent = value;
}

function setPriorityBadge(badge, priority) {
  badge.className = `priority priority-${priority.key}`;
  badge.textContent = priority.label;
}

function showExplanation(contract) {
  const { rule, explanation } = explainPriority(contract);
  explanationFields.contract.textContent = contract.id;
  explanationFields.days.textContent = numberFormat.format(contract.days);
  setPriorityBadge(explanationFields.priority, contract.priority);
  explanationFields.rule.textContent = rule;
  explanationFields.text.textContent = explanation;
  explanationDialog.showModal();
}

function renderContracts(contracts, analyzed = false) {
  if (explanationDialog.open) explanationDialog.close();
  const rows = document.createDocumentFragment();
  for (const contract of contracts) {
    const row = document.createElement('tr');
    const identity = document.createElement('span');
    identity.className = 'contract-id';
    identity.textContent = contract.id;
    const identityCell = row.insertCell();
    identityCell.append(identity);
    if (analyzed) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button explanation-button';
      button.textContent = 'Ver explicación';
      button.setAttribute('aria-label', `Ver explicación de ${contract.id}`);
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', explanationDialog.id);
      button.addEventListener('click', () => showExplanation(contract));
      identityCell.append(button);
    }
    appendCell(row, contract.client);
    appendCell(row, numberFormat.format(contract.days), 'numeric');
    appendCell(row, formatBalance(contract.balanceCents), 'numeric');
    if (analyzed) {
      const badge = document.createElement('span');
      setPriorityBadge(badge, contract.priority);
      row.insertCell().append(badge);
    }
    rows.append(row);
  }
  contractRows.replaceChildren(rows);
  priorityHeading.hidden = !analyzed;
  tableRegion.hidden = contracts.length === 0;
  emptyTable.hidden = contracts.length > 0;

  if (!contracts.length) {
    tableDetail.textContent = 'Aquí aparecerán los contratos del archivo validado.';
  } else if (analyzed) {
    tableDetail.textContent = `${contractCount(contracts.length)} en orden de mayor a menor prioridad. Usa «Ver explicación» para consultar la regla aplicada.`;
  } else {
    tableDetail.textContent = `Vista previa de ${contractCount(contracts.length)} en el orden del CSV.`;
  }
}

async function loadContracts(name, readSource) {
  const currentVersion = ++loadVersion;
  loadedContracts = [];
  runAnalysis.disabled = true;
  renderIndicators();
  renderContracts([]);
  fileName.textContent = name;
  fileDetail.textContent = 'Leyendo archivo…';
  showFeedback('info', 'Validando el archivo CSV…');

  let source;
  try {
    source = await readSource();
  } catch (error) {
    if (currentVersion !== loadVersion) return;
    fileDetail.textContent = 'Archivo rechazado';
    showFeedback('error', error.message);
    return;
  }
  if (currentVersion !== loadVersion) return;

  const { contracts, errors } = parseContracts(source);
  if (errors.length) {
    fileDetail.textContent = 'Archivo rechazado';
    showFeedback('error', 'No se pudo cargar la cartera. Corrige el CSV y vuelve a seleccionarlo.', errors);
    return;
  }

  loadedContracts = contracts;
  fileDetail.textContent = `${contractCount(contracts.length)} en el archivo`;
  renderContracts(contracts);
  runAnalysis.disabled = false;
  showFeedback('success', 'Archivo validado. Pulsa «Ejecutar análisis» para calcular las prioridades.');
}

function decodeCsv(buffer) {
  try {
    return decoder.decode(buffer);
  } catch {
    throw new Error('El archivo no está codificado en UTF-8. Vuelve a guardarlo como CSV UTF-8 y selecciónalo de nuevo.');
  }
}

selectFile.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', () => {
  const [file] = fileInput.files;
  if (!file) return;
  fileInput.value = '';
  loadContracts(file.name, async () => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      throw new Error('Selecciona un archivo con extensión .csv y columnas separadas por comas.');
    }
    const buffer = await file.arrayBuffer().catch(() => {
      throw new Error('No se pudo leer el archivo. Verifica que aún esté disponible y selecciónalo de nuevo.');
    });
    return decodeCsv(buffer);
  });
});

loadExample.addEventListener('click', () => {
  loadContracts('contratos_ejemplo.csv', async () => {
    try {
      const response = await fetch(exampleUrl);
      if (!response.ok) throw new Error();
      return decodeCsv(await response.arrayBuffer());
    } catch {
      throw new Error('No se pudo cargar la cartera de ejemplo. Inténtalo de nuevo o selecciona un CSV de tu equipo.');
    }
  });
});

runAnalysis.addEventListener('click', () => {
  if (!loadedContracts.length) return;
  const { contracts, indicators } = analyzeContracts(loadedContracts);
  renderIndicators(indicators);
  renderContracts(contracts, true);
  showFeedback('success', `Análisis completado. Se procesaron ${contractCount(contracts.length)}.`);
});
