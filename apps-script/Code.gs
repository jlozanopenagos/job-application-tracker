/**
 * Job Application Tracker - Google Apps Script Web App
 *
 * IMPORTANTE:
 * - No hardcodea ningún ID de Google Sheet ni contraseña en el código.
 * - Recibe `spreadsheetId` y `sheetName` dinámicamente en cada petición desde la app.
 * - Si configuras la propiedad de script `API_TOKEN`, exigirá ese token en cada petición.
 * - Al actualizar una fila desde la app, NUNCA sobrescribe `Comentarios Mentor` (columna U).
 * - Fuerza WrapStrategy.CLIP y altura de fila fija (30 px) al escribir para evitar desbordamientos.
 */

var DEFAULT_SHEET_NAME = 'Aplicaciones';
var FIXED_ROW_HEIGHT_PX = 30;

var COLUMN_SPECS = [
  { key: 'id', header: 'ID', aliases: ['id'] },
  { key: 'fechaAplicacion', header: 'Fecha Aplicación', aliases: ['fecha aplicacion', 'fecha de aplicacion'] },
  { key: 'empresa', header: 'Empresa', aliases: ['empresa'] },
  { key: 'puesto', header: 'Puesto', aliases: ['puesto', 'rol', 'cargo'] },
  { key: 'estado', header: 'Estado', aliases: ['estado'] },
  { key: 'prioridad', header: 'Prioridad', aliases: ['prioridad'] },
  { key: 'matchAjuste', header: 'Match / Ajuste', aliases: ['match / ajuste', 'match ajuste', 'match', 'ajuste'] },
  { key: 'canal', header: 'Canal', aliases: ['canal'] },
  { key: 'versionCv', header: 'Versión CV', aliases: ['version cv', 'version de cv', 'cv'] },
  { key: 'idioma', header: 'Idioma', aliases: ['idioma'] },
  { key: 'tipoContrato', header: 'Tipo de Contrato', aliases: ['tipo de contrato', 'tipo contrato', 'contrato'] },
  { key: 'modalidad', header: 'Modalidad', aliases: ['modalidad'] },
  { key: 'ubicacion', header: 'Ubicación', aliases: ['ubicacion'] },
  { key: 'rangoSalarial', header: 'Rango Salarial', aliases: ['rango salarial', 'salario'] },
  { key: 'linkVacante', header: 'Link Vacante', aliases: ['link vacante', 'url vacante', 'link'] },
  { key: 'contactoReferido', header: 'Contacto / Referido', aliases: ['contacto / referido', 'contacto referido', 'contacto', 'referido'] },
  { key: 'ultimoContacto', header: 'Último Contacto', aliases: ['ultimo contacto'] },
  { key: 'proximoSeguimiento', header: 'Próximo Seguimiento', aliases: ['proximo seguimiento'] },
  { key: 'vacante', header: 'Vacante', aliases: ['vacante', 'descripcion vacante'] },
  { key: 'notasProceso', header: 'Notas del Proceso', aliases: ['notas del proceso', 'notas proceso', 'notas'] },
  { key: 'comentariosMentor', header: 'Comentarios Mentor', aliases: ['comentarios mentor', 'comentarios del mentor', 'feedback mentor'] },
  { key: 'ultimaActualizacion', header: 'Última Actualización', aliases: ['ultima actualizacion'] }
];

/**
 * Función opcional para ejecutar manualmente desde el editor de Apps Script:
 * genera un token aleatorio seguro y lo guarda en Propiedades del Script (`API_TOKEN`).
 */
function generarTokenSeguro() {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789-_';
  var token = '';
  for (var i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  PropertiesService.getScriptProperties().setProperty('API_TOKEN', token);
  Logger.log('Nuevo API_TOKEN guardado en Propiedades del Script: ' + token);
  return token;
}

function doGet() {
  var tokenProtected = Boolean(getConfiguredToken_());
  return jsonResponse_({
    ok: true,
    service: 'Job Application Tracker API',
    tokenProtected: tokenProtected,
    message: 'API activa. Usa peticiones POST desde la app en localhost.'
  });
}

function doPost(e) {
  try {
    var payload = parseBody_(e);
    var authError = validateToken_(payload);
    if (authError) {
      return jsonResponse_(authError);
    }

    var action = String(payload.action || '').trim().toLowerCase();
    var spreadsheetId = String(payload.spreadsheetId || '').trim();
    var sheetName = String(payload.sheetName || DEFAULT_SHEET_NAME).trim() || DEFAULT_SHEET_NAME;

    if (!action) {
      return jsonResponse_({ ok: false, error: 'Falta el parámetro "action".' });
    }

    var target = openTargetSheet_(spreadsheetId, sheetName);

    if (action === 'ping') {
      return jsonResponse_(handlePing_(target));
    }
    if (action === 'list') {
      return jsonResponse_(handleList_(target));
    }
    if (action === 'create') {
      return jsonResponse_(handleCreate_(target, payload.data || {}));
    }
    if (action === 'update') {
      return jsonResponse_(handleUpdate_(target, payload.id, payload.data || {}));
    }
    if (action === 'delete') {
      return jsonResponse_(handleDelete_(target, payload.id));
    }

    return jsonResponse_({
      ok: false,
      error: 'Acción no reconocida: ' + action
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function parseBody_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return {};
  }
  return JSON.parse(e.postData.contents);
}

function getConfiguredToken_() {
  var token = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  return token ? String(token).trim() : '';
}

function validateToken_(payload) {
  var expectedToken = getConfiguredToken_();
  if (!expectedToken) {
    return null;
  }
  var providedToken = payload && payload.apiToken ? String(payload.apiToken).trim() : '';
  if (!providedToken || providedToken !== expectedToken) {
    return {
      ok: false,
      code: 'UNAUTHORIZED',
      error: 'Token de seguridad (API_TOKEN) inválido o faltante.'
    };
  }
  return null;
}

function openTargetSheet_(spreadsheetId, sheetName) {
  var ss;
  if (spreadsheetId) {
    ss = SpreadsheetApp.openById(spreadsheetId);
  } else {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }

  if (!ss) {
    throw new Error('No se recibió un spreadsheetId válido ni existe una hoja activa vinculada.');
  }

  var allSheets = ss.getSheets().map(function (s) {
    return s.getName();
  });

  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error(
      'No se encontró la pestaña "' +
        sheetName +
        '" en "' +
        ss.getName() +
        '". Pestañas disponibles: ' +
        allSheets.join(', ')
    );
  }

  return {
    spreadsheet: ss,
    sheet: sheet,
    availableSheets: allSheets,
    timezone: ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone() || 'UTC'
  };
}

function normalizeText_(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function resolveColumnMap_(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), COLUMN_SPECS.length);
  var rawHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var normalizedHeaderToCol = {};

  for (var c = 0; c < rawHeaders.length; c++) {
    var norm = normalizeText_(rawHeaders[c]);
    if (norm && normalizedHeaderToCol[norm] === undefined) {
      normalizedHeaderToCol[norm] = c + 1; // 1-based index
    }
  }

  var keyToCol = {};
  var matchedColumns = [];
  var missingColumns = [];

  for (var i = 0; i < COLUMN_SPECS.length; i++) {
    var spec = COLUMN_SPECS[i];
    var foundCol = null;

    var candidates = [spec.header].concat(spec.aliases || []);
    for (var j = 0; j < candidates.length; j++) {
      var candidateNorm = normalizeText_(candidates[j]);
      if (normalizedHeaderToCol[candidateNorm] !== undefined) {
        foundCol = normalizedHeaderToCol[candidateNorm];
        break;
      }
    }

    if (foundCol !== null) {
      keyToCol[spec.key] = foundCol;
      matchedColumns.push(spec.header);
    } else {
      missingColumns.push(spec.header);
    }
  }

  return {
    keyToCol: keyToCol,
    matchedColumns: matchedColumns,
    missingColumns: missingColumns,
    totalCols: Math.max(lastCol, sheet.getLastColumn())
  };
}

function formatCellValue_(key, value, timezone) {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    if (key === 'ultimaActualizacion') {
      return Utilities.formatDate(value, timezone, 'yyyy-MM-dd HH:mm');
    }
    return Utilities.formatDate(value, timezone, 'yyyy-MM-dd');
  }

  return String(value);
}

function rowToObject_(rowValues, keyToCol, timezone) {
  var obj = {};
  for (var i = 0; i < COLUMN_SPECS.length; i++) {
    var key = COLUMN_SPECS[i].key;
    var col = keyToCol[key];
    var raw = col ? rowValues[col - 1] : '';
    obj[key] = formatCellValue_(key, raw, timezone);
  }
  return obj;
}

function isRowEmpty_(obj) {
  return (
    !String(obj.id || '').trim() &&
    !String(obj.empresa || '').trim() &&
    !String(obj.puesto || '').trim()
  );
}

function handlePing_(target) {
  var colMap = resolveColumnMap_(target.sheet);
  var lastRow = target.sheet.getLastRow();
  var rowCount = 0;

  if (lastRow > 1) {
    var values = target.sheet.getRange(2, 1, lastRow - 1, colMap.totalCols).getValues();
    for (var i = 0; i < values.length; i++) {
      var item = rowToObject_(values[i], colMap.keyToCol, target.timezone);
      if (!isRowEmpty_(item)) {
        rowCount++;
      }
    }
  }

  return {
    ok: true,
    spreadsheetName: target.spreadsheet.getName(),
    sheetName: target.sheet.getName(),
    availableSheets: target.availableSheets,
    rowCount: rowCount,
    matchedColumns: colMap.matchedColumns,
    missingColumns: colMap.missingColumns,
    tokenProtected: Boolean(getConfiguredToken_())
  };
}

function handleList_(target) {
  var colMap = resolveColumnMap_(target.sheet);
  var lastRow = target.sheet.getLastRow();
  var items = [];

  if (lastRow > 1) {
    var values = target.sheet.getRange(2, 1, lastRow - 1, colMap.totalCols).getValues();
    for (var i = 0; i < values.length; i++) {
      var item = rowToObject_(values[i], colMap.keyToCol, target.timezone);
      if (!isRowEmpty_(item)) {
        items.push(item);
      }
    }
  }

  return {
    ok: true,
    data: items,
    serverTime: Utilities.formatDate(new Date(), target.timezone, 'yyyy-MM-dd HH:mm')
  };
}

function generateNextId_(sheet, idCol) {
  var lastRow = sheet.getLastRow();
  var maxNum = 0;

  if (lastRow > 1 && idCol) {
    var idValues = sheet.getRange(2, idCol, lastRow - 1, 1).getValues();
    for (var i = 0; i < idValues.length; i++) {
      var val = String(idValues[i][0] || '').trim();
      var match = val.match(/^APP-(\d+)$/i);
      if (match) {
        var num = parseInt(match[1], 10);
        if (num > maxNum) {
          maxNum = num;
        }
      }
    }
  }

  var nextNum = maxNum + 1;
  var padded = String(nextNum);
  while (padded.length < 3) {
    padded = '0' + padded;
  }
  return 'APP-' + padded;
}

function formatWriteValue_(key, value) {
  if (value === null || value === undefined) {
    return '';
  }
  var str = String(value);
  if (key === 'matchAjuste' && str !== '') {
    var num = Number(str);
    return isNaN(num) ? str : num;
  }
  return str;
}

function enforceRowFormatting_(sheet, rowIndex, totalCols) {
  var rowRange = sheet.getRange(rowIndex, 1, 1, totalCols);
  rowRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  rowRange.setVerticalAlignment('middle');
  sheet.setRowHeight(rowIndex, FIXED_ROW_HEIGHT_PX);
}

function handleCreate_(target, data) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error('La hoja está ocupada con otra operación. Intenta de nuevo en unos segundos.');
  }

  try {
    var sheet = target.sheet;
    var colMap = resolveColumnMap_(sheet);
    var idCol = colMap.keyToCol.id;

    if (!idCol) {
      throw new Error('No se encontró la columna "ID" en la fila 1 de la hoja.');
    }

    var newId = data.id ? String(data.id).trim() : generateNextId_(sheet, idCol);
    var nowStr = Utilities.formatDate(new Date(), target.timezone, 'yyyy-MM-dd HH:mm');

    var rowArray = [];
    for (var c = 0; c < colMap.totalCols; c++) {
      rowArray.push('');
    }

    for (var i = 0; i < COLUMN_SPECS.length; i++) {
      var key = COLUMN_SPECS[i].key;
      var col = colMap.keyToCol[key];
      if (!col) continue;

      if (key === 'id') {
        rowArray[col - 1] = newId;
      } else if (key === 'ultimaActualizacion') {
        rowArray[col - 1] = nowStr;
      } else if (key === 'comentariosMentor') {
        rowArray[col - 1] = data.comentariosMentor ? String(data.comentariosMentor) : '';
      } else if (data[key] !== undefined) {
        rowArray[col - 1] = formatWriteValue_(key, data[key]);
      }
    }

    var newRowIndex = Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(newRowIndex, 1, 1, colMap.totalCols).setValues([rowArray]);
    enforceRowFormatting_(sheet, newRowIndex, colMap.totalCols);

    var savedValues = sheet.getRange(newRowIndex, 1, 1, colMap.totalCols).getValues()[0];
    return {
      ok: true,
      data: rowToObject_(savedValues, colMap.keyToCol, target.timezone)
    };
  } finally {
    lock.releaseLock();
  }
}

function findRowById_(sheet, idCol, targetId) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;

  var cleanTarget = String(targetId || '').trim().toLowerCase();
  if (!cleanTarget) return -1;

  var ids = sheet.getRange(2, idCol, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim().toLowerCase() === cleanTarget) {
      return i + 2;
    }
  }
  return -1;
}

function handleUpdate_(target, id, data) {
  if (!id) {
    throw new Error('Falta el ID de la postulación para actualizar.');
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error('La hoja está ocupada con otra operación. Intenta de nuevo en unos segundos.');
  }

  try {
    var sheet = target.sheet;
    var colMap = resolveColumnMap_(sheet);
    var idCol = colMap.keyToCol.id;

    if (!idCol) {
      throw new Error('No se encontró la columna "ID" en la fila 1 de la hoja.');
    }

    var rowIndex = findRowById_(sheet, idCol, id);
    if (rowIndex === -1) {
      throw new Error('No se encontró ninguna fila con ID "' + id + '".');
    }

    var rowRange = sheet.getRange(rowIndex, 1, 1, colMap.totalCols);
    var currentValues = rowRange.getValues()[0];
    var nowStr = Utilities.formatDate(new Date(), target.timezone, 'yyyy-MM-dd HH:mm');

    for (var i = 0; i < COLUMN_SPECS.length; i++) {
      var key = COLUMN_SPECS[i].key;
      var col = colMap.keyToCol[key];
      if (!col) continue;

      // Protección estricta: nunca sobrescribir ID ni Comentarios Mentor desde la app
      if (key === 'id' || key === 'comentariosMentor') {
        continue;
      }

      if (key === 'ultimaActualizacion') {
        currentValues[col - 1] = nowStr;
      } else if (data[key] !== undefined) {
        currentValues[col - 1] = formatWriteValue_(key, data[key]);
      }
    }

    rowRange.setValues([currentValues]);
    enforceRowFormatting_(sheet, rowIndex, colMap.totalCols);

    var updatedValues = sheet.getRange(rowIndex, 1, 1, colMap.totalCols).getValues()[0];
    return {
      ok: true,
      data: rowToObject_(updatedValues, colMap.keyToCol, target.timezone)
    };
  } finally {
    lock.releaseLock();
  }
}

function handleDelete_(target, id) {
  if (!id) {
    throw new Error('Falta el ID de la postulación para eliminar.');
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error('La hoja está ocupada con otra operación. Intenta de nuevo en unos segundos.');
  }

  try {
    var sheet = target.sheet;
    var colMap = resolveColumnMap_(sheet);
    var idCol = colMap.keyToCol.id;

    if (!idCol) {
      throw new Error('No se encontró la columna "ID" en la fila 1 de la hoja.');
    }

    var rowIndex = findRowById_(sheet, idCol, id);
    if (rowIndex === -1) {
      throw new Error('No se encontró ninguna fila con ID "' + id + '".');
    }

    sheet.deleteRow(rowIndex);
    return {
      ok: true,
      deletedId: String(id).trim()
    };
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
