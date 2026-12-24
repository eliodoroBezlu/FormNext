import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aNumero,
  caracteristicasVigentes,
  datosTecnicos,
  etiquetaCaracteristica,
  textoDeCaracteristica,
  validarCaracteristica,
} from "./especificaciones.ts";
import {
  claveDesdeEtiqueta,
  moverCaracteristica,
  nombreDeClave,
  opcionesDeTipo,
  problemasDeCaracteristicas,
} from "./tiposEquipo.ts";

const voltaje = { name: "voltaje", label: "Voltaje", type: "number", required: true, unidad: "V", min: 0, max: 1000, orden: 1 };
const disco = { name: "Diametro de disco", label: "Diámetro de disco", type: "text", required: false, orden: 0 };
const viejo = { name: "rpm", label: "RPM", type: "text", required: true, obsoleto: true, orden: 2 };
const amoladora = { tipo_equipo: "Amoladora", nombre: "Amoladora", campos: [voltaje, viejo, disco] };

test("se piden las vigentes, en su orden", () => {
  assert.deepEqual(caracteristicasVigentes(amoladora).map((c) => c.name), ["Diametro de disco", "voltaje"]);
  assert.equal(etiquetaCaracteristica(voltaje), "Voltaje (V)");
});

test("valida números, rangos, fechas, listas y obligatorios como el backend", () => {
  assert.equal(aNumero("3,5"), 3.5);
  assert.equal(validarCaracteristica(voltaje, "220"), true);
  assert.equal(validarCaracteristica(voltaje, "220V"), "«Voltaje» tiene que ser un número.");
  assert.equal(validarCaracteristica(voltaje, "1200"), "«Voltaje» no puede ser mayor que 1000.");
  assert.equal(validarCaracteristica(voltaje, ""), "Falta: Voltaje.");
  assert.equal(validarCaracteristica(viejo, ""), true);
  const fecha = { name: "vence", label: "Vence", type: "date", required: false };
  assert.equal(validarCaracteristica(fecha, "2026-02-30"), "«Vence» no es una fecha válida.");
  assert.equal(validarCaracteristica(fecha, "2026-12-31"), true);
  const lista = { name: "tipo", label: "Tipo", type: "select", required: false, options: ["Tijera"] };
  assert.equal(validarCaracteristica(lista, "Recta"), "«Recta» no es una opción de «Tipo».");
});

test("los datos técnicos se leen con etiqueta y unidad; los que el tipo ya no pide van al final", () => {
  const filas = datosTecnicos({ voltaje: 220, rpm: "8500", color: "rojo", "Diametro de disco": "" }, amoladora);
  assert.deepEqual(filas, [
    { clave: "voltaje", etiqueta: "Voltaje", valor: "220 V", obsoleta: false },
    { clave: "rpm", etiqueta: "RPM", valor: "8500", obsoleta: true },
    { clave: "color", etiqueta: "color", valor: "rojo", obsoleta: true },
  ]);
  assert.equal(textoDeCaracteristica({ type: "date" }, "2026-12-31"), "31/12/2026");
  assert.equal(textoDeCaracteristica(undefined, true), "Sí");
});

test("el catálogo muestra nombres y se ordena por ellos", () => {
  const tipos = [amoladora, { tipo_equipo: "EquiposSoldar", nombre: "Equipos de soldar", campos: [] }, { tipo_equipo: "TALADRO", campos: [] }];
  assert.deepEqual(opcionesDeTipo(tipos), [
    { valor: "Amoladora", etiqueta: "Amoladora" },
    { valor: "EquiposSoldar", etiqueta: "Equipos de soldar" },
    { valor: "TALADRO", etiqueta: "TALADRO" },
  ]);
  assert.equal(nombreDeClave(tipos, "EquiposSoldar"), "Equipos de soldar");
  assert.equal(nombreDeClave(tipos, "Tecle"), "Tecle");
});

test("editar características: clave desde la etiqueta, mover y revisar antes de guardar", () => {
  assert.equal(claveDesdeEtiqueta("Diámetro de disco (pulg)"), "diametro_de_disco_pulg");
  const movidas = moverCaracteristica([disco, voltaje], 1, 0);
  assert.deepEqual(movidas.map((c) => [c.name, c.orden]), [["voltaje", 0], ["Diametro de disco", 1]]);
  assert.deepEqual(
    problemasDeCaracteristicas([
      { name: "", label: "Carga máxima", type: "text", required: false },
      { name: "carga_maxima", label: "Carga", type: "text", required: false },
      { name: "", label: "Norma", type: "select", required: false, options: [" "] },
      { name: "", label: " ", type: "text", required: false },
    ]),
    [
      "«Carga» y «Carga máxima» terminan con la misma clave (carga_maxima).",
      "«Norma» es una lista y no tiene opciones.",
      "Hay una característica sin nombre.",
    ],
  );
});

test("el formulario de un tipo va y vuelve sin perder nada", async () => {
  const { formDesdeTipo, tipoDesdeForm, caracteristicaFormNueva } = await import("./tiposEquipo.ts");
  const escalera = {
    tipo_equipo: "Escalera",
    nombre: "Escalera",
    campos: [
      { name: "Tipo de escalera", label: "Tipo de escalera", type: "select", required: true, options: ["Tijera", "Recta"], orden: 0 },
      { name: "carga", label: "Carga", type: "number", required: false, unidad: "kg", min: 0, orden: 1 },
      { name: "viejo", label: "Viejo", type: "text", required: false, obsoleto: true, orden: 0 },
    ],
  };
  const f = formDesdeTipo(escalera);
  assert.deepEqual(f.campos.map((c) => [c.name, c.obsoleto, c.guardada]), [
    ["Tipo de escalera", false, true],
    ["carga", false, true],
    ["viejo", true, true],
  ]);
  assert.equal(f.campos[0].opciones, "Tijera, Recta");
  f.campos.push({ ...caracteristicaFormNueva(), label: " Largo ", type: "number", min: "1,5" });
  const t = tipoDesdeForm(f);
  assert.deepEqual(t.campos[0].options, ["Tijera", "Recta"]);
  assert.equal(t.campos[1].min, 0);
  assert.equal(t.campos[1].unidad, "kg");
  assert.equal(t.campos[2].required, false);
  assert.deepEqual(t.campos[3], {
    name: "", label: "Largo", type: "number", required: false, obsoleto: false, orden: 3,
    unidad: undefined, ayuda: undefined, options: undefined, min: 1.5, max: undefined,
  });
});
