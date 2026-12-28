"use client";

import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { Mes, TipoConCatalogo } from "../../domain/models/charla";
import { useConsulta } from "@/hooks/useConsulta";

export const useInicio = (area: string) =>
  useConsulta(area && `inicio|${area}`, () => charlasAdapter.obtenerInicio(area));

export const useMes = (area: string, { anio, mes }: Mes) =>
  useConsulta(area && `mes|${area}|${anio}|${mes}`, () => charlasAdapter.obtenerMes(area, anio, mes));

export const useGestion = (area: string, anio: number) =>
  useConsulta(area && `gestion|${area}|${anio}`, () => charlasAdapter.obtenerGestion(area, anio));

export const useCatalogo = (tipo: TipoConCatalogo) =>
  useConsulta(`catalogo|${tipo}`, () => charlasAdapter.listarCharlas(tipo));

export const useMetas = (area: string, anio: number) =>
  useConsulta(area && `metas|${area}|${anio}`, () => charlasAdapter.listarMetas(area, anio));

export const useLista = (id: string) => useConsulta(id, () => charlasAdapter.obtenerLista(id));

export const usePersonal = (area: string) =>
  useConsulta(area && `personal|${area}`, () => charlasAdapter.obtenerPersonal(area));

export const useUltimaFirma = (persona: string) =>
  useConsulta(persona, () => charlasAdapter.obtenerUltimaFirma(persona));
