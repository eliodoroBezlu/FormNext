"use client";

import { useState } from "react";
import { Accordion, AccordionDetails, AccordionSummary, Box, Grid, TextField, Typography } from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FotosEquipo } from "@/components/features/herra-equipos/presentation/components/management/FotosEquipo";
import { numero, type ValoresEquipo } from "../../domain/formularioEquipo";
import { ETIQUETA_DE_FRECUENCIA, FRECUENCIAS_DE_INSPECCION } from "@/lib/inventario/estadoEquipo";
import { ESTADOS_AL_CARGAR } from "../../domain/models/Equipo";
import { CampoSelect, CampoTexto } from "./CamposEquipo";

const CAMPOS_DE_LA_SECCION = ["cantidad", "costo", "estado", "codigo_antiguo", "frecuencia_inspeccion", "observaciones"] as const;

/**
 * 4. Lo opcional, plegado: casi nunca cambia al cargar. Se abre solo si tiene
 * un error, para que el envío pueda llevar hasta él.
 */
export function SeccionMasDatos({ editando }: { editando: boolean }) {
  const { control, formState } = useFormContext<ValoresEquipo>();
  const [abierta, setAbierta] = useState(false);
  const conError = CAMPOS_DE_LA_SECCION.some((c) => formState.errors[c]);
  const [estado, cantidad, fotos] = useWatch({ control, name: ["estado", "cantidad", "fotos"] });

  // Una vez definida se puede cambiar, pero no volver a dejarla sin definir.
  const sinDefinir = !formState.defaultValues?.frecuencia_inspeccion;

  const resumen = [
    estado || "Operativo",
    `${cantidad || 1} ${Number(cantidad) === 1 || !cantidad ? "unidad" : "unidades"}`,
    fotos?.length ? `${fotos.length} foto${fotos.length === 1 ? "" : "s"}` : "sin fotos",
  ].join(" · ");

  return (
    <Accordion
      expanded={abierta || conError}
      onChange={(_, v) => setAbierta(v)}
      disableGutters
      variant="outlined"
      sx={{ borderRadius: 1, "&::before": { display: "none" } }}
    >
      <AccordionSummary expandIcon={<ExpandMore />}>
        <Box>
          <Typography variant="subtitle1" fontWeight={700} component="h3">
            Más datos (opcional)
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {resumen} — estado, cantidad, frecuencia de inspección, código antiguo, costo, observaciones y fotos
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            {editando ? (
              <TextField
                label="Estado"
                value={estado || "Operativo"}
                disabled
                fullWidth
                helperText="Se cambia con «Cambiar estado», en la lista."
              />
            ) : (
              <CampoSelect
                nombre="estado"
                label="Estado"
                opciones={ESTADOS_AL_CARGAR.map((e) => ({ valor: e, etiqueta: e }))}
              />
            )}
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <CampoTexto
              nombre="cantidad"
              label="Cantidad"
              reglas={{
                validate: (v) => {
                  const n = numero(String(v ?? ""));
                  return (n !== undefined && Number.isInteger(n) && n >= 1) || "Un número entero, 1 o más.";
                },
              }}
              slotProps={{ htmlInput: { inputMode: "numeric" } }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <CampoTexto
              nombre="costo"
              label="Costo"
              reglas={{
                validate: (v) => {
                  const t = String(v ?? "").trim();
                  if (!t) return true;
                  const n = numero(t);
                  return (n !== undefined && n >= 0) || "Un número, o déjelo vacío.";
                },
              }}
              ayuda="Déjelo vacío si no lo sabe."
              slotProps={{ htmlInput: { inputMode: "decimal" } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelect
              nombre="frecuencia_inspeccion"
              label="Frecuencia de inspección"
              ayuda="Uso continuo: todo el año. Parada: solo en los meses de parada de planta."
              opciones={[
                ...(sinDefinir ? [{ valor: "", etiqueta: "Sin definir" }] : []),
                ...FRECUENCIAS_DE_INSPECCION.map((f) => ({ valor: f, etiqueta: ETIQUETA_DE_FRECUENCIA[f] })),
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto nombre="codigo_antiguo" label="Código antiguo" ayuda="El código que tenía antes, si lo hay." />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <CampoTexto nombre="observaciones" label="Observaciones" multiline minRows={2} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Controller
              name="fotos"
              control={control}
              render={({ field }) => <FotosEquipo fotos={field.value ?? []} onChange={field.onChange} />}
            />
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
}
