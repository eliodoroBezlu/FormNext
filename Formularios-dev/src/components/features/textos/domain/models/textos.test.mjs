import { test } from "node:test";
import assert from "node:assert/strict";
import { elementosDe, largoMaximo, ORIGINALES, porGuardar, soloCambiados, textoDe } from "./textos.ts";

const CLAVE = "inicio.charlas.detalle";

test("ningún original pasa de su propio largo máximo", () => {
  for (const [clave, texto] of Object.entries(ORIGINALES)) assert.ok(texto.length <= largoMaximo(clave), clave);
});

test("cada burbuja y cada tarjeta tiene título y detalle", () => {
  assert.equal(elementosDe("inicio").length, 14);
  assert.equal(elementosDe("charlas").length, 4);
  for (const e of [...elementosDe("inicio"), ...elementosDe("charlas")]) assert.ok(ORIGINALES[e.titulo] && ORIGINALES[e.detalle]);
});

test("sin cambio, o borrado, se muestra el original", () => {
  assert.equal(textoDe({}, CLAVE), ORIGINALES[CLAVE]);
  assert.equal(textoDe({ [CLAVE]: "" }, CLAVE), ORIGINALES[CLAVE]);
  assert.equal(textoDe({ [CLAVE]: "Hola" }, CLAVE), "Hola");
  assert.deepEqual(soloCambiados([{ clave: CLAVE, texto: null, historial: [] }]), {});
});

test("solo se guarda lo que cambia algo", () => {
  assert.deepEqual(porGuardar({}, { [CLAVE]: ` ${ORIGINALES[CLAVE]} ` }), []);
  assert.deepEqual(porGuardar({}, { [CLAVE]: "" }), []);
  assert.deepEqual(porGuardar({}, { [CLAVE]: "Firmas  y temas " }), [{ clave: CLAVE, texto: "Firmas y temas" }]);
  assert.deepEqual(porGuardar({ [CLAVE]: "Otro" }, { [CLAVE]: ORIGINALES[CLAVE] }), [{ clave: CLAVE, texto: "" }]);
});
