import { test } from "node:test";
import assert from "node:assert/strict";
import { rebuildVerification, verificationFieldPath } from "./Verificacion.ts";

const campos = [{ label: "AREA" }, { label: "AÑO VEH./EQU." }];
const lector = (valores) => (ruta) => valores[ruta];

test("el código de color y el trimestre se guardan, después de los campos de la plantilla", () => {
  const verificacion = rebuildVerification(
    lector({
      [verificationFieldPath("AREA")]: "Mina",
      [verificationFieldPath("AÑO VEH./EQU.")]: "2011",
      "verification.codigoColor": "blanco",
      "verification.trimestre": "4",
    }),
    campos,
  );
  assert.deepEqual(Object.entries(verificacion), [
    ["AREA", "Mina"],
    ["AÑO VEH./EQU.", "2011"],
    ["codigoColor", "blanco"],
    ["trimestre", "4"],
  ]);
});

test("un formulario sin código de color no agrega nada", () => {
  assert.deepEqual(rebuildVerification(lector({}), campos), { AREA: "", "AÑO VEH./EQU.": "" });
});
