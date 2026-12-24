import { test } from "node:test";
import assert from "node:assert/strict";
import { añosParaAnotar, esEsteMes, nombreDeParada, paradasPorAño, yaPaso } from "./paradaPlanta.ts";

test("el nombre de una parada", () => {
  assert.equal(nombreDeParada({ anio: 2027, mes: 3 }), "Marzo 2027");
});

test("los años para anotar: el actual y los dos siguientes", () => {
  assert.deepEqual(añosParaAnotar(new Date(2026, 11, 6)), [2026, 2027, 2028]);
});

test("agrupa por año en orden cronológico", () => {
  const grupos = paradasPorAño([
    { _id: "c", anio: 2027, mes: 9 },
    { _id: "a", anio: 2026, mes: 12 },
    { _id: "b", anio: 2027, mes: 3 },
  ]);
  assert.deepEqual(
    grupos.map((g) => [g.anio, g.paradas.map((p) => p._id)]),
    [
      [2026, ["a"]],
      [2027, ["b", "c"]],
    ],
  );
});

test("si ya pasó o es este mes", () => {
  const hoy = new Date(2026, 11, 6);
  assert.equal(yaPaso({ anio: 2026, mes: 11 }, hoy), true);
  assert.equal(yaPaso({ anio: 2026, mes: 12 }, hoy), false);
  assert.equal(esEsteMes({ anio: 2026, mes: 12 }, hoy), true);
});
