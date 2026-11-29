const requiredColumns = ['id_contrato', 'cliente', 'dias_atraso', 'saldo_vencido'];

const priorityRules = [
  { minimumDays: 0, maximumDays: 0, priority: Object.freeze({ key: 'current', label: 'Al día' }) },
  { minimumDays: 1, maximumDays: 30, priority: Object.freeze({ key: 'medium', label: 'Prioridad media' }) },
  { minimumDays: 31, maximumDays: 60, priority: Object.freeze({ key: 'high', label: 'Prioridad alta' }) },
  { minimumDays: 61, maximumDays: Infinity, priority: Object.freeze({ key: 'critical', label: 'Prioridad crítica' }) },
];

function readCsv(text) {
  const rows = [];
  let cells = [];
  let value = '';
  let line = 1;
  let rowStart = 1;
  let hasContent = false;
  let insideQuotes = false;
  let closedQuotes = false;

  function finishCell() {
    cells.push(value.trim());
    value = '';
    closedQuotes = false;
  }

  function finishRow() {
    if (hasContent) {
      finishCell();
      rows.push({ line: rowStart, cells });
    }
    cells = [];
    value = '';
    hasContent = false;
  }

  for (let index = 0; index < text.length; index += 1) {
    let character = text[index];
    if (character === '\r') {
      if (text[index + 1] === '\n') index += 1;
      character = '\n';
    }

    if (insideQuotes) {
      if (character === '"' && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
        closedQuotes = true;
      } else {
        value += character;
        if (character === '\n') line += 1;
      }
    } else if (character === '\n') {
      finishRow();
      line += 1;
      rowStart = line;
    } else if (character === ',') {
      finishCell();
      hasContent = true;
    } else if (character === '"' && value === '' && !closedQuotes) {
      insideQuotes = true;
      hasContent = true;
    } else if (character === '"' || (closedQuotes && character.trim())) {
      throw new Error(`Fila ${line}. Hay comillas fuera de lugar. Encierra el campo entre comillas dobles y duplica las comillas que formen parte de su valor.`);
    } else if (!closedQuotes) {
      value += character;
      if (character.trim()) hasContent = true;
    }
  }

  if (insideQuotes) {
    throw new Error(`Fila ${rowStart}. Un campo quedó abierto. Agrega la comilla doble de cierre.`);
  }

  finishRow();
  return rows;
}

function readDays(value, row, errors) {
  if (/^-\d+(?:\.\d+)?$/.test(value)) {
    errors.push(`Fila ${row}. dias_atraso no puede ser negativo. Usa cero o un entero positivo.`);
    return;
  }
  const days = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(days)) {
    errors.push(`Fila ${row}. dias_atraso debe ser un número entero válido. Escríbelo sin decimales ni separadores.`);
    return;
  }
  return days;
}

function readBalance(value, row, errors) {
  if (/^-\d+(?:\.\d+)?$/.test(value)) {
    errors.push(`Fila ${row}. saldo_vencido no puede ser negativo. Usa cero o un monto positivo.`);
    return;
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    errors.push(`Fila ${row}. saldo_vencido debe ser un monto numérico con hasta dos decimales. Usa un punto decimal y omite los separadores de miles.`);
    return;
  }

  const [units, fraction = ''] = value.split('.');
  const cents = Number(units + fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents)) {
    errors.push(`Fila ${row}. saldo_vencido supera el límite de cálculo exacto. Revisa el monto ingresado.`);
    return;
  }
  return cents;
}

export function parseContracts(text) {
  const source = text.replace(/^\uFEFF/, '');
  if (!source.trim()) {
    return { contracts: [], errors: ['El archivo está vacío. Agrega la cabecera y al menos un contrato.'] };
  }
  if (source.includes('\0')) {
    return { contracts: [], errors: ['El archivo no es un CSV de texto válido. Guárdalo en UTF-8 y vuelve a cargarlo.'] };
  }

  let rows;
  try {
    rows = readCsv(source);
  } catch (error) {
    return { contracts: [], errors: [error.message] };
  }

  const [header, ...dataRows] = rows;
  const missing = requiredColumns.filter((column) => !header.cells.includes(column));
  if (missing.length) {
    return {
      contracts: [],
      errors: [`Faltan columnas obligatorias (${missing.join(', ')}). Agrégalas a la cabecera y separa las columnas con comas.`],
    };
  }
  if (header.cells.includes('') || new Set(header.cells).size !== header.cells.length) {
    return { contracts: [], errors: ['La cabecera contiene nombres vacíos o repetidos. Usa un nombre único para cada columna.'] };
  }
  if (!dataRows.length) {
    return { contracts: [], errors: ['El archivo solo contiene la cabecera. Agrega al menos un contrato.'] };
  }

  const columnPositions = requiredColumns.map((column) => header.cells.indexOf(column));
  const firstIdRows = new Map();
  const contracts = [];
  const errors = [];
  let totalCents = 0;

  for (const { line, cells } of dataRows) {
    if (cells.length !== header.cells.length) {
      errors.push(`Fila ${line}. Se esperaban ${header.cells.length} columnas y se encontraron ${cells.length}. Completa la fila y revisa las comas.`);
      continue;
    }

    const [id, client, daysValue, balanceValue] = columnPositions.map((position) => cells[position]);
    const firstSeenAt = firstIdRows.get(id);
    if (firstSeenAt !== undefined) {
      errors.push(`Fila ${line}. El identificador «${id}» se repite en la fila ${firstSeenAt}. Usa un ID único por contrato.`);
    } else if (id) {
      firstIdRows.set(id, line);
    }

    const emptyColumns = requiredColumns.filter((column, index) => !cells[columnPositions[index]]);
    if (emptyColumns.length) {
      errors.push(`Fila ${line}. Faltan valores en ${emptyColumns.join(', ')}. Completa todos los campos obligatorios.`);
      continue;
    }

    const days = readDays(daysValue, line, errors);
    const balanceCents = readBalance(balanceValue, line, errors);
    if (firstSeenAt !== undefined || days === undefined || balanceCents === undefined) continue;
    if (balanceCents > Number.MAX_SAFE_INTEGER - totalCents) {
      errors.push(`Fila ${line}. El saldo total supera el límite de cálculo exacto. Revisa los montos del archivo.`);
      continue;
    }

    totalCents += balanceCents;
    contracts.push({ id, client, days, balanceCents });
  }

  return { contracts: errors.length ? [] : contracts, errors };
}

function priorityFor(days) {
  return priorityRules.find(({ minimumDays, maximumDays }) => days >= minimumDays && days <= maximumDays).priority;
}

export function explainPriority({ days, priority }) {
  const { minimumDays, maximumDays } = priorityRules.find((rule) => rule.priority.key === priority.key);
  const observed = `${days} ${days === 1 ? 'día' : 'días'} de atraso`;
  const label = priority.label.toLowerCase();

  if (maximumDays === 0) {
    return {
      rule: `${maximumDays} días`,
      explanation: `El contrato registra ${observed} y se encuentra al día.`,
    };
  }

  if (maximumDays === Infinity) {
    return {
      rule: `${minimumDays} días o más`,
      explanation: `El contrato registra ${observed} y cumple el mínimo de ${minimumDays} días para la ${label}.`,
    };
  }

  return {
    rule: `${minimumDays}–${maximumDays} días`,
    explanation: `El contrato registra ${observed} y está dentro del intervalo de ${minimumDays} a ${maximumDays} días para la ${label}.`,
  };
}

export function analyzeContracts(contracts) {
  const indicators = { total: contracts.length, current: 0, late: 0, high: 0, critical: 0, balanceCents: 0 };
  const ranked = contracts.map((contract) => {
    const priority = priorityFor(contract.days);
    if (contract.days === 0) indicators.current += 1;
    if (priority.key === 'high') indicators.high += 1;
    if (priority.key === 'critical') indicators.critical += 1;
    indicators.balanceCents += contract.balanceCents;
    return { ...contract, priority };
  });
  indicators.late = indicators.total - indicators.current;

  // El orden descendente de días también ordena los cuatro tramos de prioridad.
  ranked.sort((first, second) => second.days - first.days);
  return { contracts: ranked, indicators };
}
