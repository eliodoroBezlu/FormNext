import { test } from "node:test";
import assert from "node:assert/strict";
import {
  diasDesde,
  esAtrasoGrave,
  plantillasConCobertura,
  porcentajeCubierto,
  textoAtraso,
} from "./cobertura.ts";

test("el porcentaje cubierto, y 100 cuando no se espera nada", () => {
  assert.equal(porcentajeCubierto({ esperados: 140, inspeccionados: 124 }), 89);
  assert.equal(porcentajeCubierto({ esperados: 0, inspeccionados: 0 }), 100);
});

test("el atraso en días y su texto", () => {
  const hoy = new Date("2026-11-30T12:00:00Z");
  assert.equal(diasDesde(null, hoy), null);
  assert.equal(diasDesde("2026-10-20T12:00:00Z", hoy), 41);
  assert.equal(textoAtraso(null), "nunca");
  assert.equal(textoAtraso(0), "hoy");
  assert.equal(textoAtraso(1), "hace 1 día");
  assert.equal(textoAtraso(41), "hace 41 días");
});

test("grave: nunca inspeccionado o más de 40 días", () => {
  assert.equal(esAtrasoGrave(null), true);
  assert.equal(esAtrasoGrave(41), true);
  assert.equal(esAtrasoGrave(40), false);
});

test("las plantillas con cobertura: mensuales, con tipos y sin control de usos, una por código", () => {
  const lista = plantillasConCobertura([
    { code: "A", tiposEquipo: ["Amoladora"], frecuencia: { unidad: "mensual", activa: true } },
    { code: "A", tiposEquipo: ["Amoladora"], frecuencia: { unidad: "mensual", activa: true } },
    { code: "B", tiposEquipo: [], frecuencia: { unidad: "mensual", activa: true } },
    { code: "C", tiposEquipo: ["Tecle"], frecuencia: { unidad: "mensual", activa: true }, controlDeUsos: { activo: true } },
    { code: "D", tiposEquipo: ["Escalera"], frecuencia: { unidad: "trimestral", activa: true } },
    { code: "E", tiposEquipo: ["Escalera"], frecuencia: { unidad: "mensual", activa: false } },
    { code: "F", tiposEquipo: ["Vehiculos"] },
  ]);
  assert.deepEqual(lista.map((p) => p.code), ["A"]);
});
