import { test } from "node:test";
import assert from "node:assert/strict";
import {
  agregarColumna,
  alternar,
  cambiarColumna,
  contarCambios,
  diferencias,
  equiposDe,
  marcarEnTodas,
  paraGuardar,
  ponerArea,
  problemaDelNombre,
} from "./matriz.ts";

const tecles = { clave: "tecles", nombre: "Tecles", formatos: ["F25"], oculta: false };
const cilindros = { clave: "cilindros", nombre: "Cilindros", formatos: ["F20"], oculta: false };
const herramientas = { clave: "herramientas", nombre: "Herramientas", formatos: [], oculta: false };
const formatos = [
  { codigo: "F25", nombre: "Tecles", tipos: ["Tecle"] },
  { codigo: "F20", nombre: "Cilindros", tipos: [] },
];
const area = (id, columnas, equipos = {}, enLaMatriz = true) => ({
  nombre: id,
  areas: [id],
  enLaMatriz,
  columnas,
  equipos,
});
const inicial = {
  columnas: [tecles, cilindros, herramientas],
  filas: [area("chancado", ["tecles"], { Tecle: 22 }), area("electrico", [], { Tecle: 4 }), area("hidricos", ["tecles"])],
  confirmadas: [],
};

test("sin equipos en el inventario no se sabe la cantidad, y no es cero", () => {
  assert.equal(equiposDe(inicial.filas[0], tecles, formatos), 22);
  assert.equal(equiposDe(inicial.filas[2], tecles, formatos), 0);
  assert.equal(equiposDe(inicial.filas[0], cilindros, formatos), null);
  assert.equal(equiposDe(inicial.filas[0], herramientas, formatos), null);
});

test("avisa dónde la matriz no coincide con el inventario, hasta que se da por bueno", () => {
  const d = diferencias(inicial, formatos);
  assert.deepEqual(
    d.map((x) => [x.fila.nombre, x.tipo]),
    [
      ["electrico", "sin-marcar"],
      ["hidricos", "sin-equipos"],
    ],
  );
  const revisada = { ...inicial, confirmadas: [d[0].clave] };
  assert.equal(diferencias(revisada, formatos).length, 1);
  // Lo confirmado era «tiene y no le toca»: si después se marca y no tiene, vuelve a avisar.
  const sinEquipos = { ...revisada, filas: [area("electrico", ["tecles"])] };
  assert.equal(diferencias(sinEquipos, formatos)[0].tipo, "sin-equipos");
  assert.equal(diferencias(ponerArea(inicial, inicial.filas[1], false), formatos).length, 1);
});

test("marcar y desmarcar la misma celda no deja cambios", () => {
  const una = alternar(inicial, inicial.filas[1], tecles);
  assert.equal(contarCambios(inicial, una), 1);
  assert.equal(contarCambios(inicial, alternar(una, una.filas[1], tecles)), 0);
  assert.equal(contarCambios(inicial, marcarEnTodas(inicial, "tecles")), 1);
});

test("una columna quitada conserva lo marcado y una nueva entra libre", () => {
  const sin = cambiarColumna(inicial, "tecles", { oculta: true });
  assert.equal(diferencias(sin, formatos).length, 0);
  assert.deepEqual(sin.filas[0].columnas, ["tecles"]);
  assert.equal(problemaDelNombre(" tecles ", inicial.columnas), "Ya hay una columna con ese nombre.");
  assert.equal(problemaDelNombre("Tecles", inicial.columnas, "tecles"), null);
  assert.equal(problemaDelNombre("Tecles", sin.columnas), null);

  const con = agregarColumna(sin, "Técles", ["F25"]);
  assert.equal(con.columnas.at(-1).clave, "tecles-2");
  assert.ok(con.filas.every((f) => !f.columnas.includes("tecles-2")));
});

test("se guardan solo las áreas que están en la matriz", () => {
  const e = ponerArea(inicial, inicial.filas[0], false);
  assert.deepEqual(
    paraGuardar(e, 3).filas.map((f) => f.areas[0]),
    ["electrico", "hidricos"],
  );
});
