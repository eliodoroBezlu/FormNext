import { test } from "node:test";
import assert from "node:assert/strict";
import { ESTADOS_ELEGIBLES, faltaEnElPedido, MOTIVOS_DE } from "./cambioEstado.ts";

test("sin motivo no se guarda, y «Otro» obliga a explicar", () => {
  assert.match(faltaEnElPedido({ estado: "", motivo: "", detalle: "" }), /estado/);
  assert.match(faltaEnElPedido({ estado: "Operativo", motivo: "", detalle: "" }), /motivo/);
  assert.match(faltaEnElPedido({ estado: "Operativo", motivo: "Otro", detalle: "  " }), /Escriba/);
  assert.equal(faltaEnElPedido({ estado: "Operativo", motivo: "Reparado", detalle: "" }), null);
});

test("cada estado ofrece sus motivos, y siempre «Otro»", () => {
  for (const e of ESTADOS_ELEGIBLES) assert.ok(MOTIVOS_DE[e].includes("Otro"));
  assert.ok(!MOTIVOS_DE.Inoperativo.includes("Reparado"));
});
