import test from "node:test";
import assert from "node:assert/strict";
import { claveDeCarpeta, contar, esIsop } from "./contadores.ts";

const carpetas = [
  { modulo: "herramientas", key: "F39", label: "Amoladora", cantidad: 16 },
  { modulo: "herramientas", key: "F42", label: "Soldar", cantidad: 5 },
  { modulo: "iro", key: "a", label: "IRO - Izaje", cantidad: 3 },
  { modulo: "isop", key: "b", label: "ISOP", cantidad: 2 },
  { modulo: "emergencia", key: "todas", label: "Sistemas de Emergencia", cantidad: 4 },
];

test("sin carpeta abierta cuentan todo", () => {
  assert.deepEqual(contar(carpetas, null), {
    total: 30, herramientas: 21, emergencia: 4, iro: 3, isop: 2, carpeta: null,
  });
});

test("con una carpeta abierta cuentan solo esa", () => {
  assert.deepEqual(contar(carpetas, claveDeCarpeta(carpetas[0])), {
    total: 16, herramientas: 16, emergencia: 0, iro: 0, isop: 0, carpeta: "Amoladora",
  });
});

test("si la carpeta abierta desaparece con los filtros, cuentan todo", () => {
  assert.equal(contar(carpetas, "herramientas|F99").total, 30);
});

test("distingue ISOP de IRO por el nombre de la plantilla", () => {
  assert.equal(esIsop("INSPECCIÓN DE SEGURIDAD OPERATIVA (ISOP)"), true);
  assert.equal(esIsop("INSPECCIÓN REGLAS DE ORO, (IRO) - IZAJE"), false);
  assert.equal(esIsop(undefined), false);
});
