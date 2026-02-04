import { dbToTypes } from "../data/datatypes";

import {
  tableFieldHeight,
  tableHeaderHeight,
  tableColorStripHeight,
} from "../data/constants";

export function dataURItoBlob(dataUrl) {
  const byteString = atob(dataUrl.split(",")[1]);
  const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0];
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const intArray = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    intArray[i] = byteString.charCodeAt(i);
  }

  return new Blob([intArray], { type: mimeString });
}

export function arrayIsEqual(arr1, arr2) {
  return JSON.stringify(arr1) === JSON.stringify(arr2);
}

export function strHasQuotes(str) {
  if (str.length < 2) return false;

  return (
    (str[0] === str[str.length - 1] && str[0] === "'") ||
    (str[0] === str[str.length - 1] && str[0] === '"') ||
    (str[0] === str[str.length - 1] && str[0] === "`")
  );
}

const keywords = [
  "NULL",
  "TRUE",
  "FALSE",
  "CURRENT_DATE",
  "CURRENT_TIME",
  "CURRENT_TIMESTAMP",
  "LOCALTIME",
  "LOCALTIMESTAMP",
];

export function isKeyword(str) {
  if (typeof str !== "string") return false;

  return keywords.includes(str.toUpperCase());
}

export function isFunction(str) {
  return /\w+\([^)]*\)$/.test(str);
}

export function areFieldsCompatible(db, field1Type, field2Type) {
  const same = field1Type === field2Type;
  const isCompatible =
    dbToTypes[db][field1Type].compatibleWith &&
    dbToTypes[db][field1Type].compatibleWith.includes(field2Type);
  return same || isCompatible;
}

export function getTableHeight(table) {
  const displayAliasHeight = table.comment ? 24 : 0; // py-1 (8px) + text-xs (~16px)
  return (
    table.fields.length * tableFieldHeight +
    tableHeaderHeight +
    tableColorStripHeight +
    displayAliasHeight
  );
}

/**
 * Calculates the bounding box of all visible diagram elements (tables, areas, notes).
 * Used for exporting the full diagram regardless of current viewport.
 *
 * @param {Object} params - Diagram data
 * @param {Array} params.tables - Array of table objects
 * @param {Array} params.areas - Array of area objects
 * @param {Array} params.notes - Array of note objects
 * @param {number} params.tableWidth - Width of tables
 * @param {number} params.padding - Padding around the content (default: 50)
 * @returns {{ left: number, top: number, width: number, height: number }} Bounding box
 */
export function getDiagramBounds({ tables, areas, notes, tableWidth = 200, padding = 50 }) {
  const visibleTables = tables.filter(t => !t.hidden);
  const visibleAreas = areas;
  const visibleNotes = notes;

  if (visibleTables.length === 0 && visibleAreas.length === 0 && visibleNotes.length === 0) {
    return { left: 0, top: 0, width: tableWidth, height: tableWidth };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  // Process tables
  visibleTables.forEach(table => {
    const tableHeight = getTableHeight(table);
    minX = Math.min(minX, table.x);
    minY = Math.min(minY, table.y);
    maxX = Math.max(maxX, table.x + tableWidth);
    maxY = Math.max(maxY, table.y + tableHeight);
  });

  // Process areas
  visibleAreas.forEach(area => {
    minX = Math.min(minX, area.x);
    minY = Math.min(minY, area.y);
    maxX = Math.max(maxX, area.x + area.width);
    maxY = Math.max(maxY, area.y + area.height);
  });

  // Process notes
  visibleNotes.forEach(note => {
    minX = Math.min(minX, note.x);
    minY = Math.min(minY, note.y);
    maxX = Math.max(maxX, note.x + note.width);
    maxY = Math.max(maxY, note.y + note.height);
  });

  // Ensure we have valid bounds
  if (!isFinite(minX)) minX = 0;
  if (!isFinite(minY)) minY = 0;
  if (!isFinite(maxX)) maxX = tableWidth;
  if (!isFinite(maxY)) maxY = tableWidth;

  return {
    left: minX - padding,
    top: minY - padding,
    width: (maxX - minX) + padding * 2,
    height: (maxY - minY) + padding * 2,
  };
}
