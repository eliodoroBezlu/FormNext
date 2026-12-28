import { test } from "node:test";
import assert from "node:assert/strict";
import {
  areaElegible,
  cumplimiento,
  cuandoSeDio,
  cuantasFaltan,
  dadasDe,
  diaCorto,
  filasDeLaLista,
  hoyEnBolivia,
  moverMes,
  personasQueCoinciden,
  recomendaciones,
  resumenDelMes,
  yaEstaEnElPgr,
  yaEstaProgramada,
} from "./charla.ts";

const charla = (extra) => ({
  charlaId: "x",
  titulo: "X",
  grupo: "",
  total: 10,
  alcanzados: 0,
  otrasEmpresas: 0,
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

const ana = { persona: "t:1", nombre: "Huayllani Pérez Ana", ci: "123" };
const beto = { persona: "t:2", nombre: "Choque Beto", ci: "456" };

test("quien firma no se mueve de lugar, y los de afuera van al final", () => {
  const firmaDeBeto = { ...beto, _id: "f1" };
  const deAfuera = { persona: "c:9", nombre: "Aguilar Zoe", ci: "9", _id: "f2" };
  const filas = filasDeLaLista([ana, beto], [deAfuera, firmaDeBeto]);
  assert.deepEqual(
    filas.map((f) => [f.persona.nombre, f.firma?._id]),
    [
      ["Huayllani Pérez Ana", undefined],
      ["Choque Beto", "f1"],
      ["Aguilar Zoe", "f2"],
    ],
  );
});

test("el total es fijo y lo cubre cualquiera de MSC, no los de otras empresas", () => {
  const del = (n, empresa, desde = 0) => Array.from({ length: n }, (_, i) => ({ persona: `t:${desde + i}`, empresa }));
  const grupo = Array.from({ length: 10 }, (_, i) => ({ trabajadorId: String(i) }));
  const contar = (asistencias, personal = []) => cumplimiento({ difusion: { grupo }, personal, asistencias });

  const nueve = [...del(7, "MSC"), ...del(2, "MSC", 50), { persona: "c:1", empresa: "TESA" }];
  assert.deepEqual(contar(nueve), { firmaron: 9, total: 10, otrasEmpresas: 1 });
  assert.deepEqual(contar(nueve, del(10, "MSC")), { firmaron: 9, total: 10, otrasEmpresas: 1 });
  assert.equal(contar([...del(10, "MSC"), ...del(3, "MSC", 50)]).firmaron, 10);
  assert.deepEqual(cumplimiento({ difusion: { grupo: [] }, personal: [], asistencias: del(4, "MSC") }), {
    firmaron: 4,
    total: 0,
    otrasEmpresas: 0,
  });
});

test("una lista cerrada muestra solo a quienes firmaron", () => {
  assert.equal(filasDeLaLista([], [{ ...beto, _id: "f1" }]).length, 1);
});

test("se busca por partes del nombre, en cualquier orden y sin tildes", () => {
  assert.deepEqual(personasQueCoinciden([ana, beto], "perez huaylla"), [ana]);
  assert.deepEqual(personasQueCoinciden([ana, beto], "456"), [beto]);
  assert.equal(personasQueCoinciden([ana, beto], "").length, 2);
});

test("un área que va junto con otra lleva al nombre de las dos", () => {
  const areas = [{ nombre: "Lubricación y Maq. Herramientas", incluye: ["Lubricacion", "Maq Herramientas"] }];
  assert.equal(areaElegible(areas, "Lubricacion"), "Lubricación y Maq. Herramientas");
  assert.equal(areaElegible(areas, "Chancado"), "");
  assert.equal(areaElegible(areas, undefined), "");
});

test("de una charla repetida se dice cuántas veces y la última", () => {
  assert.equal(cuandoSeDio(["2027-01-05"]), "Dada el 05/01");
  assert.equal(cuandoSeDio(["2027-01-05", "2027-01-12"]), "Dada 2 veces, la última el 12/01");
});

test("un tema programado se reconoce aunque se escriba distinto", () => {
  const programadas = [{ tema: "Segregación de residuos" }];
  assert.ok(yaEstaProgramada(" segregacion de residuos ", programadas));
  assert.ok(!yaEstaProgramada("Residuos", programadas));
});
