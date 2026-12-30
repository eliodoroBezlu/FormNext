"use client";

import { useEffect, useRef } from "react";
import { Alert, Box, Grid, Link, Skeleton, Typography, useTheme } from "@mui/material";
import NextLink from "next/link";
import { BotonDescargar } from "@/components/ui/buttons/BotonDescargar";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { COLOR_DE_ESTADO } from "@/lib/inventario/estadoEquipo";
import { useGraficosHerramientas } from "../../application/hooks/useGraficosHerramientas";
import { ETIQUETA_DE_ESTADO, nombreDeMes, porcentaje } from "../../domain/models/graficos";
import { BarrasConNombre } from "./BarrasConNombre";
import { Bloque, Dato, SinDatos } from "./Bloque";
import { CumplimientoPorArea } from "./CumplimientoPorArea";
import { DetalleDelArea } from "./DetalleDelArea";
import { FiltrosGraficos } from "./FiltrosGraficos";
import { TendenciaAnual } from "./TendenciaAnual";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

/** Gráficos › Herramientas y equipos: cumplimiento, fallas y estado del mes elegido. */
export function GraficosHerramientasView() {
  const vm = useGraficosHerramientas();
  const { palette } = useTheme();
  const { filtros, graficos, detalle, areaDetalle } = vm;
  const g = graficos.datos;
  const mes = nombreDeMes(`${filtros.anio}-${String(filtros.mes).padStart(2, "0")}`, true);

  // Al elegir un área su tabla queda abajo: se lleva hasta ella.
  const refDetalle = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (areaDetalle) refDetalle.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [areaDetalle, detalle.cargando]);

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h4" component="h1">
          <TextoEditable clave="pagina.graficos-herramientas.titulo" />
        </Typography>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <BotonDescargar texto="Historial en Excel" variant="outlined" descargar={vm.descargarExcel} />
          <BotonDescargar texto="Reporte en PDF" descargar={vm.descargarPdf} />
        </Box>
      </Box>

      <FiltrosGraficos key={filtros.codigo} filtros={filtros} opciones={g?.opciones} onCambiar={vm.filtrar} />

      {graficos.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {graficos.error}
        </Alert>
      )}
      {graficos.cargando && <Skeleton variant="rounded" height={420} />}

      {g && (
        <Grid container spacing={2}>
          <Grid size={12}>
            <Box
              sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(5, minmax(0, 1fr))" } }}
            >
              <Dato etiqueta="Inspecciones" valor={g.resumen.inspecciones} nota={mes} />
              <Dato
                etiqueta="Herramientas al día"
                valor={
                  g.resumen.esperadas > 0 ? `${porcentaje(g.resumen.alDia, g.resumen.esperadas)} %` : "—"
                }
                nota={`${g.resumen.alDia} de ${g.resumen.esperadas}`}
              />
              <Dato etiqueta="Atrasadas en inspección" valor={g.resumen.atrasadas} nota="Tocaban y no se inspeccionaron" />
              <Dato
                etiqueta="Quedaron inoperativas"
                valor={g.resumen.inoperativas}
                nota="Por una pregunta crítica"
              />
              <Dato
                etiqueta="Sin equipo reconocido"
                valor={g.resumen.sinEquipoReconocido}
                nota="Su código no está en el inventario"
              />
            </Box>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <Bloque titulo="Cumplimiento por área" nota="Toque un área para ver sus herramientas.">
              <CumplimientoPorArea areas={g.porArea} elegida={areaDetalle} onElegir={vm.abrirArea} />
            </Bloque>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Bloque
              titulo="Herramientas al día en los últimos 12 meses"
              nota={g.primerMes ? `Sin datos digitales antes de ${nombreDeMes(g.primerMes, true).toLowerCase()}.` : undefined}
            >
              <TendenciaAnual puntos={g.tendencia} />
            </Bloque>
          </Grid>

          {areaDetalle && (
            <Grid size={12} ref={refDetalle}>
              <Bloque titulo={`Detalle de ${areaDetalle}`} nota={`${mes}. Toque el código para ver su historial.`}>
                <DetalleDelArea
                  filas={detalle.datos}
                  error={detalle.error}
                  descargarInspeccion={vm.descargarInspeccion}
                />
              </Bloque>
            </Grid>
          )}

          <Grid size={{ xs: 12, md: 6 }}>
            <Bloque titulo="Estado de las herramientas" nota="Como están hoy en el inventario.">
              <BarrasConNombre
                barras={g.estados.map((e) => {
                  const color = COLOR_DE_ESTADO[e.clase];
                  return {
                    clave: e.clase,
                    nombre: <EstadoChip etiqueta={ETIQUETA_DE_ESTADO[e.clase]} color={color} />,
                    valor: e.cantidad,
                    color: color === "default" ? palette.secondary.main : palette[color].main,
                  };
                })}
              />
            </Bloque>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Bloque titulo="Preguntas que más fallan" nota={`Preguntas críticas que no cumplieron en ${mes.toLowerCase()}.`}>
              {g.preguntas.length > 0 ? (
                <BarrasConNombre
                  barras={g.preguntas.map((p) => ({ clave: p.pregunta, nombre: p.pregunta, valor: p.veces }))}
                />
              ) : (
                <SinDatos>Ninguna pregunta crítica falló.</SinDatos>
              )}
            </Bloque>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Bloque titulo="Reincidentes" nota="Quedaron inoperativas 2 o más veces en 6 meses. Candidatas a reposición.">
              {g.reincidentes.length > 0 ? (
                <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
                  {g.reincidentes.map((r) => (
                    <Box
                      component="li"
                      key={r.id}
                      sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 0.75 }}
                    >
                      <Link component={NextLink} href={`/dashboard/graphics/herramientas/${r.id}`} fontWeight={700}>
                        {r.codigo}
                      </Link>
                      <Typography variant="body2">{r.veces} en 6 meses</Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <SinDatos>Ninguna herramienta reincide.</SinDatos>
              )}
            </Bloque>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Bloque titulo="Certificaciones por vencer" nota="De los tecles, contando desde hoy.">
              <BarrasConNombre
                barras={[
                  { clave: "v", nombre: "Ya vencidas", valor: g.certificaciones.vencidas, color: palette.error.main },
                  { clave: "30", nombre: "En los próximos 30 días", valor: g.certificaciones.en30 },
                  { clave: "60", nombre: "En los próximos 60 días", valor: g.certificaciones.en60 },
                  { clave: "90", nombre: "En los próximos 90 días", valor: g.certificaciones.en90 },
                ]}
              />
            </Bloque>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Bloque titulo="Actividad por inspector" nota={`Inspecciones de ${mes.toLowerCase()}.`}>
              {g.inspectores.length > 0 ? (
                <BarrasConNombre
                  barras={g.inspectores.map((i) => ({
                    clave: i.inspector,
                    nombre: i.inspector,
                    valor: i.inspecciones,
                  }))}
                />
              ) : (
                <SinDatos>No hubo inspecciones.</SinDatos>
              )}
            </Bloque>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
