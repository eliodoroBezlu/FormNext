import { test } from "node:test";
import assert from "node:assert/strict";
import { problemaDeControlDeUsos } from "./ControlDeUsos.ts";

const regla = { activo: true, usos: 6, plantillaSiguiente: "3.04.P37.F25" };

test("una regla inactiva o ausente no tiene problema", () => {
  assert.equal(problemaDeControlDeUsos(undefined, "F24"), null);
  assert.equal(problemaDeControlDeUsos({ ...regla, activo: false, usos: 0 }, "F24"), null);
});

test("pide usos enteros entre 1 y 100", () => {
  assert.match(problemaDeControlDeUsos({ ...regla, usos: 0 }, "F24"), /usos/);
  assert.match(problemaDeControlDeUsos({ ...regla, usos: 1.5 }, "F24"), /usos/);
  assert.match(problemaDeControlDeUsos({ ...regla, usos: 101 }, "F24"), /usos/);
});

test("pide la plantilla siguiente y que no sea la misma", () => {
  assert.match(problemaDeControlDeUsos({ ...regla, plantillaSiguiente: "" }, "F24"), /plantilla/);
  assert.match(problemaDeControlDeUsos({ ...regla, plantillaSiguiente: "F24" }, "F24"), /misma/);
  assert.equal(problemaDeControlDeUsos(regla, "3.04.P37.F24"), null);
});
