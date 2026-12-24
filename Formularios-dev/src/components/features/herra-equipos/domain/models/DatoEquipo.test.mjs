import { test } from "node:test";
import assert from "node:assert/strict";
import { opcionesDatoEquipo, valorDatoEquipo } from "./DatoEquipo.ts";

const catalogo = [
  { tipo_equipo: "TALADRO", nombre: "Taladro", campos: [{ name: "Voltaje", label: "Voltaje" }, { name: "viejo", label: "Viejo", obsoleto: true }] },
  { tipo_equipo: "Taladro de banco", campos: [{ name: "Voltaje", label: "Voltaje" }, { name: "Potencia", label: "Potencia" }] },
  { tipo_equipo: "Escalera", campos: [{ name: "Tipo de escalera", label: "Tipo de escalera" }] },
];

test("las opciones: los datos fijos y las características de los tipos de la plantilla", () => {
  const op = opcionesDatoEquipo(catalogo, ["TALADRO", "Taladro de banco"]);
  const caracteristicas = op.filter((o) => o.grupo === "Características");
  assert.deepEqual(caracteristicas, [
    { valor: "espec:Potencia", etiqueta: "Potencia (Taladro de banco)", grupo: "Características" },
    { valor: "espec:Voltaje", etiqueta: "Voltaje (Taladro, Taladro de banco)", grupo: "Características" },
  ]);
  assert.ok(op.some((o) => o.valor === "responsables"));
  assert.equal(opcionesDatoEquipo(catalogo, ["Escalera"]).at(-1).etiqueta, "Tipo de escalera");
});

test("el valor de cada dato del equipo", () => {
  const equipo = {
    codigo: "ZE-TB-01",
    marca: "MAKITA",
    modelo: "TB131",
    tipo_equipo: "Taladro de banco",
    ubicacion_id: { nombre: "Estante A", ruta: "Taller › Estante A" },
    area_id: { nombre: "Molienda", superintendencia: { nombre: "Mantenimiento Planta" } },
    responsables: [{ nombre: "Ana Quispe" }, { nombre: "GEO AGUAS" }],
    especificaciones: { Voltaje: 220, aislado: true },
  };
  assert.equal(valorDatoEquipo("marca_modelo", equipo), "MAKITA / TB131");
  assert.equal(valorDatoEquipo("ubicacion", equipo), "Taller › Estante A");
  assert.equal(valorDatoEquipo("superintendencia", equipo), "Mantenimiento Planta");
  assert.equal(valorDatoEquipo("responsables", equipo), "Ana Quispe / GEO AGUAS");
  assert.equal(valorDatoEquipo("espec:Voltaje", equipo), "220");
  assert.equal(valorDatoEquipo("espec:aislado", equipo), "Sí");
  assert.equal(valorDatoEquipo("tipo", equipo, "Taladro de banco"), "Taladro de banco");
  assert.equal(valorDatoEquipo("placa", equipo), "");
  assert.equal(valorDatoEquipo("espec:color", equipo), "");
});

test("una característica con unidad se llena con la unidad", async () => {
  const { conUnidades } = await import("./DatoEquipo.ts");
  const catalogoTecle = [{ tipo_equipo: "Tecle", campos: [{ name: "capacidad", label: "Capacidad", unidad: "t" }, { name: "color", label: "Color" }] }];
  const [tecle, otro] = conUnidades(
    [{ codigo: "210HS01", tipo_equipo: "Tecle", especificaciones: { capacidad: 2, color: "Amarillo" } }, { codigo: "X", tipo_equipo: "Escalera" }],
    catalogoTecle,
  );
  assert.equal(valorDatoEquipo("espec:capacidad", tecle), "2 t");
  assert.equal(valorDatoEquipo("espec:color", tecle), "Amarillo");
  assert.equal(otro.unidades, undefined);
  assert.equal(valorDatoEquipo("espec:capacidad", { ...tecle, especificaciones: { capacidad: "2 t" } }), "2 t");
  assert.equal(valorDatoEquipo("espec:capacidad", { ...tecle, especificaciones: {} }), "");
});
