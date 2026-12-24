import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cuantasFaltan,
  dadasDe,
  diaCorto,
  hoyEnBolivia,
  moverMes,
  recomendaciones,
  resumenDelMes,
  yaEstaEnElPgr,
} from "./charla.ts";

const charla = (extra) => ({
  charlaId: "x",
  titulo: "X",
  grupo: "",
  total: 10,
  alcanzados: 0,
  sinContar: 0,
  difusiones: [],
  segundaDesde: null,
  ...extra,
});

test("dadas sobre la meta: la atrasada también se dio", () => {
  assert.equal(dadasDe(["dada", "atrasada", "falta"]), "2 de 3");
  assert.equal(cuantasFaltan(["dada", "pendiente", "por-venir"]), 2);
});

test("primero lo que se puede dar hoy, y antes la 2ª difusión; una completa no se recomienda", () => {
  const r = recomendaciones({
    dia: "2027-01-13",
    limite: "2027-01-24",
    pgr: [
      charla({ charlaId: "altura" }),
      charla({ charlaId: "extintores", difusiones: [{}], segundaDesde: "2027-01-15" }),
      charla({ charlaId: "loto", difusiones: [{}], segundaDesde: "2027-01-13" }),
      charla({ charlaId: "5s", difusiones: [{}, {}] }),
    ],
  });
  assert.deepEqual(
    r.map((x) => [x.charlaId, x.vez, x.paraHoy]),
    [
      ["loto", 2, true],
      ["altura", 1, true],
      ["extintores", 2, false],
    ],
  );
});

test("avisa si la 2ª ya no entra en el mes", () => {
  const [r] = recomendaciones({ dia: "2027-01-28", limite: "2027-01-24", pgr: [charla({})] });
  assert.match(r.motivo, /atrasada/);
});

test("reconoce un tema que ya está en el PGR", () => {
  const pgr = [{ titulo: "Uso de extintores" }, { titulo: "Bloqueo y etiquetado de energías (LOTO)" }];
  assert.equal(yaEstaEnElPgr("uso de EXTINTORES en el taller", pgr)?.titulo, "Uso de extintores");
  assert.equal(yaEstaEnElPgr("bloqueo y etiquetado", pgr)?.titulo, pgr[1].titulo);
  assert.equal(yaEstaEnElPgr("Hidratación durante el turno", pgr), null);
  assert.equal(yaEstaEnElPgr("uso de radio", pgr), null);
  assert.equal(yaEstaEnElPgr("", pgr), null);
});

test("mover meses cruza de año", () => {
  assert.deepEqual(moverMes({ anio: 2027, mes: 1 }, -1), { anio: 2026, mes: 12 });
  assert.deepEqual(moverMes({ anio: 2026, mes: 12 }, 1), { anio: 2027, mes: 1 });
});

test("fechas legibles y en hora de Bolivia", () => {
  assert.equal(diaCorto("2027-01-14"), "jueves 14");
  assert.equal(hoyEnBolivia(new Date("2027-02-01T01:00:00Z")), "2027-01-31");
});

test("el resumen de un mes", () => {
  assert.deepEqual(resumenDelMes({ situacion: "incompleto", faltan: 1 }), { texto: "Faltó 1", tono: "mal" });
  assert.equal(resumenDelMes({ situacion: "incompleto", faltan: 3 }).texto, "Faltaron 3");
  assert.equal(resumenDelMes({ situacion: "completo", faltan: 0 }).tono, "bien");
});
