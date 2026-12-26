import test from "node:test";
import assert from "node:assert/strict";
import { opcionesDeRespuesta, valorDeRespuesta } from "./Question.ts";

const SI_NO_NA = [
  { label: "SI", value: "si" },
  { label: "NO", value: "no" },
  { label: "N/A", value: "na" },
];
const etiquetas = (opciones) => opciones.map((o) => o.label);

test("una pregunta Sí/No no ofrece N/A aunque la plantilla lo traiga guardado", () => {
  assert.deepEqual(etiquetas(opcionesDeRespuesta("boolean", SI_NO_NA, "")), ["Sí", "No"]);
});

test("si ya se respondió N/A, se sigue viendo", () => {
  assert.deepEqual(etiquetas(opcionesDeRespuesta("boolean", SI_NO_NA, "na")), ["Sí", "No", "N/A"]);
});

test("los demás tipos ofrecen las opciones de la plantilla", () => {
  assert.equal(opcionesDeRespuesta("si_no_na", SI_NO_NA, ""), SI_NO_NA);
  assert.deepEqual(etiquetas(opcionesDeRespuesta("bien_mal", [], "")), ["Bien", "Mal"]);
});

test("las dos formas guardadas de Sí/No marcan el mismo botón", () => {
  for (const si of [true, "si"]) assert.equal(valorDeRespuesta("boolean", si), true);
  for (const no of [false, "no"]) assert.equal(valorDeRespuesta("boolean", no), false);
  assert.equal(valorDeRespuesta("boolean", ""), "");
  assert.equal(valorDeRespuesta("si_no_na", "si"), "si");
});
