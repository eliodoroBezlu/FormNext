import { test } from "node:test";
import assert from "node:assert/strict";
import { esPreguntaCritica, faltaJustificar, noCumple, nombreDeFrecuencia } from "./ControlInteligente.ts";

const pregunta = (type, obligatorio = true) => ({ obligatorio, responseConfig: { type } });

test("es crítica la pregunta obligatoria que se responde con un cumple o no cumple", () => {
  assert.equal(esPreguntaCritica(pregunta("boolean")), true);
  assert.equal(esPreguntaCritica(pregunta("si_no_na")), true);
  assert.equal(esPreguntaCritica(pregunta("text")), false);
  assert.equal(esPreguntaCritica(pregunta("boolean", false)), false);
});

test("no cumplen No, Malo, Mal y Mantenimiento; «No aplica» y lo vacío no son falla", () => {
  for (const v of [false, "no", "malo", "mal", "Mantenimiento"]) assert.equal(noCumple(v), true);
  for (const v of [true, "si", "na", "", undefined, null]) assert.equal(noCumple(v), false);
});

test("una crítica que no cumple exige la observación", () => {
  assert.equal(faltaJustificar(pregunta("boolean"), { value: false, observacion: " " }), true);
  assert.equal(faltaJustificar(pregunta("boolean"), { value: false, observacion: "Cable roto" }), false);
  assert.equal(faltaJustificar(pregunta("boolean"), { value: true }), false);
  assert.equal(faltaJustificar(pregunta("boolean", false), { value: false }), false);
});

test("el nombre de la frecuencia del formulario", () => {
  assert.equal(nombreDeFrecuencia({ unidad: "mensual", activa: true }), "mensual");
  assert.equal(nombreDeFrecuencia({ unidad: "personalizada", valorPersonalizado: 45, activa: true }), "cada 45 días");
  assert.equal(nombreDeFrecuencia({ unidad: "mensual", activa: false }), null);
  assert.equal(nombreDeFrecuencia(undefined), null);
});
