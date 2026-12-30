import { test } from "node:test";
import assert from "node:assert/strict";
import { buscarElementos, elementosDe, largoMaximo, LUGARES, ORIGINALES, porGuardar, soloCambiados, textoDe } from "./textos.ts";

const CLAVE = "inicio.charlas.detalle";

test("ningún original pasa de su propio largo máximo", () => {
  for (const [clave, texto] of Object.entries(ORIGINALES)) assert.ok(texto.length <= largoMaximo(clave), clave);
});

test("cada burbuja y cada tarjeta tiene título y detalle", () => {
  assert.equal(elementosDe("inicio").length, 14);
  assert.equal(elementosDe("charlas").length, 4);
  for (const e of [...elementosDe("inicio"), ...elementosDe("charlas")]) assert.ok(ORIGINALES[e.titulo] && ORIGINALES[e.detalle]);
  assert.ok(elementosDe("menu").every((e) => e.detalle === undefined));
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

test("todas las claves tienen la forma que acepta el servidor y salen en alguna pestaña", () => {
  const claves = Object.keys(ORIGINALES);
  for (const c of claves) assert.match(c, /^(inicio|charlas|menu|configuracion|pagina)\.[a-z0-9-]{1,60}\.(titulo|detalle)$/);
  const visibles = LUGARES.flatMap((l) => elementosDe(l.id)).flatMap((e) => [e.titulo, e.detalle ?? []].flat());
  assert.equal(visibles.length, claves.length);
});

test("se busca por lo que dice hoy o por lo que decía el original, sin tildes", () => {
  const vista = (c) => (c === "menu.reports.titulo" ? "Informes" : ORIGINALES[c]);
  assert.deepEqual(buscarElementos("menu", "informes", vista).map((e) => e.id), ["reports"]);
  assert.deepEqual(buscarElementos("menu", "REPORTES", vista).map((e) => e.id), ["reports"]);
  assert.equal(buscarElementos("menu", "graficos", vista).length, 1);
  assert.equal(buscarElementos("inicio", "", vista).length, 14);
});
