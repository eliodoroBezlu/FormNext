import { test } from "node:test";
import assert from "node:assert/strict";
import { claseDeEstado, seInspecciona, tieneFrecuenciaDefinida } from "./estadoEquipo.ts";

test("la clase de cada estado, y uno desconocido cuenta como inoperativo", () => {
  assert.equal(claseDeEstado(undefined), "operativo");
  assert.equal(claseDeEstado(" Operativo "), "operativo");
  assert.equal(claseDeEstado("Mantenimiento"), "mantenimiento");
  assert.equal(claseDeEstado("De Baja"), "de-baja");
  assert.equal(claseDeEstado("Parada de planta"), "parada-de-planta");
  assert.equal(claseDeEstado("Rarísimo"), "inoperativo");
});

test("solo se inspecciona el operativo, y el de parada en un mes de parada", () => {
  assert.equal(seInspecciona("Operativo"), true);
  assert.equal(seInspecciona(""), true);
  for (const estado of ["Inoperativo", "Mantenimiento", "De Baja"]) {
    assert.equal(seInspecciona(estado, true), false);
  }
  assert.equal(seInspecciona("Parada de planta"), false);
  assert.equal(seInspecciona("Parada de planta", true), true);
});

test("la herramienta «solo en parada» se inspecciona solo en un mes de parada", () => {
  assert.equal(seInspecciona("Operativo", false, "parada-de-planta"), false);
  assert.equal(seInspecciona("Operativo", true, "parada-de-planta"), true);
  assert.equal(seInspecciona("Operativo", false, "cotidiano"), true);
  assert.equal(seInspecciona("Inoperativo", true, "parada-de-planta"), false);
});

test("se pregunta la frecuencia solo si no está definida", () => {
  assert.equal(tieneFrecuenciaDefinida("Operativo", undefined), false);
  assert.equal(tieneFrecuenciaDefinida("Operativo", "cotidiano"), true);
  assert.equal(tieneFrecuenciaDefinida("Parada de planta", undefined), true);
});
