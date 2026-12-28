import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alcanceDeCriticas,
  avisoDeCriticas,
  decideLaConclusion,
  esPreguntaCritica,
  faltaJustificar,
  noCumple,
  nombreDeFrecuencia,
} from "./ControlInteligente.ts";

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

test("si todas las que se evalúan son críticas basta un aviso; los textos no cuentan", () => {
  const texto = pregunta("text", false);
  assert.equal(alcanceDeCriticas([{ questions: [pregunta("boolean"), texto] }]), "todas");
  assert.equal(
    alcanceDeCriticas([{ questions: [], subsections: [{ questions: [pregunta("boolean"), pregunta("boolean", false)] }] }]),
    "algunas",
  );
  assert.equal(alcanceDeCriticas([{ questions: [texto] }]), "ninguna");
});

test("en los formatos con conclusión, el aviso dice que decide la conclusión", () => {
  const campo = (responseType) => ({
    outOfService: { enabled: true, footer: { enabled: true, fields: [{ fieldName: "outOfService.status", responseType }] } },
  });
  assert.equal(decideLaConclusion(campo("AP-MAN-RECH")), true);
  assert.equal(decideLaConclusion(campo("yes-no")), false);
  assert.equal(decideLaConclusion(null), false);
  assert.match(avisoDeCriticas("todas", false), /no debe usarse/);
  assert.match(avisoDeCriticas("algunas", true), /conclusión decide/);
  assert.equal(avisoDeCriticas("ninguna", false), null);
});
