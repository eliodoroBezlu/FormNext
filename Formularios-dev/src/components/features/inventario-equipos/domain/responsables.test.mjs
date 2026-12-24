import { test } from "node:test";
import assert from "node:assert/strict";
import {
  comoOpciones,
  limpiarResponsables,
  mismoResponsable,
  opcionesResponsables,
} from "./responsables.ts";

const padron = [
  { _id: "t1", nombre: "GOMEZ VELASCO LIMBERT", puesto: "Supervisor", area: "Molienda" },
  { _id: "t2", nombre: "Viñola Vargas Jose Luis" },
];

test("sin vacíos ni repetidos: la misma persona por id o por nombre", () => {
  assert.deepEqual(
    limpiarResponsables([
      { trabajador_id: "t1", nombre: "  Gomez Velasco  Limbert " },
      { trabajador_id: "t1", nombre: "otro nombre" },
      "gomez velasco limbert",
      { nombre: " " },
      "Turno nocturno",
    ]),
    [{ trabajador_id: "t1", nombre: "Gomez Velasco Limbert" }, { nombre: "Turno nocturno" }],
  );
});

test("para elegir: el padrón (con su puesto) y los textos ya usados que no son de nadie", () => {
  const equipos = [
    { responsables: [{ nombre: "GEO AGUAS" }, { trabajador_id: "t2", nombre: "Viñola Vargas Jose Luis" }] },
    { responsables: [{ nombre: "gomez velasco limbert" }] },
  ];
  assert.deepEqual(opcionesResponsables(equipos, padron), [
    { nombre: "GEO AGUAS" },
    { trabajador_id: "t1", nombre: "GOMEZ VELASCO LIMBERT", detalle: "Supervisor · Molienda" },
    { trabajador_id: "t2", nombre: "Viñola Vargas Jose Luis", detalle: undefined },
  ]);
});

test("lo escrito a mano se vincula a la persona del padrón; lo que no está queda como texto", () => {
  const opciones = opcionesResponsables([], padron);
  assert.deepEqual(comoOpciones(["gomez velasco  limbert", "vinola vargas jose luis", "GEO AGUAS"], opciones), [
    { trabajador_id: "t1", nombre: "GOMEZ VELASCO LIMBERT" },
    { trabajador_id: "t2", nombre: "Viñola Vargas Jose Luis" },
    { nombre: "GEO AGUAS" },
  ]);
  // Escrito dos veces (una a mano, otra elegida), queda una.
  assert.deepEqual(
    comoOpciones([{ trabajador_id: "t1", nombre: "GOMEZ VELASCO LIMBERT" }, "Gomez Velasco Limbert"], opciones),
    [{ trabajador_id: "t1", nombre: "GOMEZ VELASCO LIMBERT" }],
  );
});

test("misma persona: por id si lo hay, si no por nombre", () => {
  assert.equal(mismoResponsable({ trabajador_id: "t1", nombre: "A" }, { trabajador_id: "t1", nombre: "B" }), true);
  assert.equal(mismoResponsable({ trabajador_id: "t1", nombre: "A" }, { nombre: "A" }), false);
  assert.equal(mismoResponsable({ nombre: "Geo Aguas" }, { nombre: "GEO AGUAS" }), true);
});
