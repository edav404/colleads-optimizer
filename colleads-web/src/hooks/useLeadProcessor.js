import { useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const REASON_INVALID_STRUCTURE = "Estructura Inválida";
const REASON_DUPLICATE = "Duplicado Global";
const REASON_BLACKLISTED = "Excluido por Lista Negra";
const PHONE_KEYWORDS = ["tel", "celular", "contacto", "phone", "móvil", "movil", "numero", "whatsapp"];

function findPhoneColumn(columns) {
  for (let col of columns) {
    const colStr = String(col).toLowerCase();
    if (PHONE_KEYWORDS.some(k => colStr.includes(k))) return col;
  }
  return columns.length > 0 ? columns[0] : null;
}

function sanitizePhone(raw, countryCode) {
  if (raw === null || raw === undefined || raw === "") return [null, REASON_INVALID_STRUCTURE];
  let val = String(raw).trim();
  if (val.endsWith('.0')) val = val.slice(0, -2);
  val = val.replace(/[ \-\.\(\)\+a-zA-Z]/g, '');

  if (countryCode === 'CO') {
    if (val.length === 12 && val.startsWith('57')) val = val.slice(2);
    if (val.length === 10 && val.startsWith('3') && /^\d+$/.test(val)) return [`57${val}`, null];
    return [null, REASON_INVALID_STRUCTURE];
  } else if (countryCode === 'MX') {
    if (val.startsWith('044') && val.length === 13) val = val.slice(3);
    else if (val.startsWith('045') && val.length === 13) val = val.slice(3);
    if (val.length === 10 && /^\d+$/.test(val)) return [`52${val}`, null];
    return [null, REASON_INVALID_STRUCTURE];
  }
  return [null, REASON_INVALID_STRUCTURE];
}

function readCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (err) => reject(err),
    });
  });
}

function readExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheets = {};
        workbook.SheetNames.forEach(sheetName => {
          sheets[sheetName] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "" });
        });
        resolve(sheets);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export function useLeadProcessor() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const processFiles = async (files, blacklistFile, brand) => {
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    try {
      const countryCode = brand.startsWith('colombia') ? 'CO' : 'MX';
      const blacklist = new Set();
      
      if (blacklistFile) {
        const blData = await readCsvFile(blacklistFile);
        if (blData.length > 0) {
          const blCol = findPhoneColumn(Object.keys(blData[0]));
          if (blCol) {
            for (let row of blData) {
              if (row[blCol]) {
                const [cleaned] = sanitizePhone(row[blCol], countryCode);
                if (cleaned) blacklist.add(cleaned);
              }
            }
          }
        }
      }
      
      const validRecords = [];
      const discardedRecords = [];
      const metricsPerFile = [];
      const seenNumbers = new Set();
      let totalProcessed = 0;
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = file.name.split('.').pop().toLowerCase();
        let sheets = {};
        
        try {
          if (ext === 'csv') sheets = { 'Sheet1': await readCsvFile(file) };
          else if (['xlsx', 'xls'].includes(ext)) sheets = await readExcelFile(file);
        } catch (err) {
          console.error(`Error reading ${file.name}`, err);
          continue;
        }

        const fileMetrics = {
          nombreArchivo: file.name,
          filasLeidas: 0,
          validos: 0,
          descartadosEstructura: 0,
          duplicados: 0,
          excluidosListaNegra: 0
        };

        for (const [sheetName, data] of Object.entries(sheets)) {
          if (data.length === 0) continue;
          
          fileMetrics.filasLeidas += data.length;
          const columns = Object.keys(data[0] || {});
          const phoneCol = findPhoneColumn(columns);

          for (let row of data) {
            const rawVal = phoneCol ? row[phoneCol] : "";
            const [cleaned, reason] = sanitizePhone(rawVal, countryCode);

            if (!cleaned) {
              discardedRecords.push({ telefonoOriginal: rawVal, archivoOrigen: file.name, motivoDescarte: reason });
              fileMetrics.descartadosEstructura++;
            } else if (seenNumbers.has(cleaned)) {
              discardedRecords.push({ telefonoOriginal: rawVal, archivoOrigen: file.name, motivoDescarte: REASON_DUPLICATE });
              fileMetrics.duplicados++;
            } else if (blacklist.has(cleaned)) {
              discardedRecords.push({ telefonoOriginal: rawVal, archivoOrigen: file.name, motivoDescarte: REASON_BLACKLISTED });
              fileMetrics.excluidosListaNegra++;
            } else {
              seenNumbers.add(cleaned);
              validRecords.push({ telefonoLimpio: cleaned });
              fileMetrics.validos++;
            }
          }
        }
        metricsPerFile.push(fileMetrics);
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      const totalLeidos = metricsPerFile.reduce((sum, m) => sum + m.filasLeidas, 0);
      const totalValidos = validRecords.length;
      const totalDescartados = discardedRecords.length;
      const tasaLimpieza = totalLeidos > 0 ? ((totalValidos / totalLeidos) * 100).toFixed(2) : 0;

      return {
        validRecords,
        discardedRecords,
        metricsPerFile,
        globalKPIs: { totalLeidos, totalValidos, totalDescartados, tasaLimpieza }
      };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  return { process: processFiles, isProcessing, progress, error };
}
