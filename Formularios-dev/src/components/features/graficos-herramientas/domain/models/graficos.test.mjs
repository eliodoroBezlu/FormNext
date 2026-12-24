import { test } from "node:test";
import assert from "node:assert/strict";
import { comoConsulta, filtrosDesde, nombreDeMes, porcentaje } from "./graficos.ts";

test("el porcentaje, y nada cuando no había qué inspeccionar", () => {
  assert.equal(porcentaje(412, 605), 68);
  assert.equal(porcentaje(0, 0), null);
});

test("el nombre del mes, corto y largo", () => {
  assert.equal(nombreDeMes("2026-07"), "jul 26");
  assert.equal(nombreDeMes("2026-07", true), "Julio de 2026");
  assert.equal(nombreDeMes("raro"), "raro");
});

test("los filtros salen de la dirección, y lo inválido vuelve al mes actual", () => {
  const hoy = new Date(2026, 11, 24);
  const f = filtrosDesde(new URLSearchParams("anio=2025&mes=13&area=Taller"), hoy);
  assert.deepEqual(f, { anio: 2025, mes: 12, superintendencia: "", area: "Taller", tipo: "", codigo: "" });
});

test("la consulta lleva solo lo que tiene valor", () => {
  assert.equal(comoConsulta({ anio: 2026, mes: 7, area: "", tipo: "Amoladora" }), "anio=2026&mes=7&tipo=Amoladora");
});
