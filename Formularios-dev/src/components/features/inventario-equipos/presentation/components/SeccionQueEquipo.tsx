"use client";

import { Autocomplete, Box, Grid, TextField, Typography } from "@mui/material";
import { Controller, useFormContext } from "react-hook-form";
import type { ValoresEquipo } from "../../domain/formularioEquipo";
import type { CampoEspecificacion, ConfigTipoEquipo } from "../../domain/models/Equipo";
import {
  caracteristicasVigentes,
  etiquetaCaracteristica,
  validarCaracteristica,
} from "../../domain/especificaciones";
import { nombreDeTipo, type OpcionTipo } from "../../domain/tiposEquipo";
import { CampoSelect, CampoTexto } from "./CamposEquipo";
import { TituloSeccion } from "./TituloSeccion";

interface Props {
  tipos: OpcionTipo[];
  configActiva: ConfigTipoEquipo | null;
  cambiarTipo: (tipo: string) => void;
}

/** Una característica del tipo, con el control que le corresponde. */
function CampoCaracteristica({ campo }: { campo: CampoEspecificacion }) {
  const nombre = `especificaciones.${campo.name}` as const;
  const label = etiquetaCaracteristica(campo);
  const reglas = { validate: (v: unknown) => validarCaracteristica(campo, v) };
  if (campo.type === "select" || campo.type === "boolean") {
    const opciones =
      campo.type === "boolean"
        ? [
            { valor: "true", etiqueta: "Sí" },
            { valor: "false", etiqueta: "No" },
          ]
        : (campo.options ?? []).map((o) => ({ valor: o, etiqueta: o }));
    return (
      <CampoSelect
        nombre={nombre}
        label={label}
        reglas={reglas}
        ayuda={campo.ayuda}
        opciones={opciones}
        requerido={campo.required}
      />
    );
  }
  return (
    <CampoTexto
      nombre={nombre}
      label={label}
      reglas={reglas}
      ayuda={campo.ayuda}
      size="small"
      required={campo.required}
      type={campo.type === "date" ? "date" : "text"}
      slotProps={{
        ...(campo.type === "date" && { inputLabel: { shrink: true } }),
        ...(campo.type === "number" && { htmlInput: { inputMode: "decimal" } }),
      }}
    />
  );
}

/** 1. Qué equipo es: el tipo (del catálogo) decide qué características se piden. */
export function SeccionQueEquipo({ tipos, configActiva, cambiarTipo }: Props) {
  const {
    control,
    formState: { errors },
  } = useFormContext<ValoresEquipo>();
  const campos = caracteristicasVigentes(configActiva);

  return (
    <Box>
      <TituloSeccion numero={1} titulo="¿Qué equipo es?" />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="tipo_equipo"
            control={control}
            rules={{ required: "Elija el tipo de equipo." }}
            render={({ field }) => (
              <Box data-question-error={errors.tipo_equipo ? "true" : undefined}>
                <Autocomplete
                  options={tipos}
                  value={tipos.find((t) => t.valor === field.value) ?? null}
                  onChange={(_, opcion) => cambiarTipo(opcion?.valor ?? "")}
                  onBlur={field.onBlur}
                  getOptionLabel={(o) => o.etiqueta}
                  isOptionEqualToValue={(o, v) => o.valor === v.valor}
                  autoHighlight
                  noOptionsText="No hay un tipo con ese nombre. Créelo en «Tipos de equipo»."
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Tipo de equipo"
                      name={field.name}
                      inputRef={field.ref}
                      required
                      autoFocus
                      placeholder="Amoladora, Esmeril, Escalera…"
                      error={!!errors.tipo_equipo}
                      helperText={errors.tipo_equipo?.message}
                    />
                  )}
                />
              </Box>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoTexto
            nombre="descripcion"
            label="Descripción"
            reglas={{ validate: (v) => !!String(v).trim() || "Escriba una descripción." }}
            ayuda="Se llena con el tipo; agregue detalle si hace falta."
          />
        </Grid>
      </Grid>

      {campos.length > 0 && configActiva && (
        <Box mt={2} p={2} sx={{ bgcolor: "action.hover", borderRadius: 1 }}>
          <Typography variant="body2" fontWeight={600} mb={1.5}>
            Características de {nombreDeTipo(configActiva)}
          </Typography>
          <Grid container spacing={2}>
            {campos.map((campo) => (
              <Grid key={campo.name} size={{ xs: 12, sm: 6, md: 4 }}>
                <CampoCaracteristica campo={campo} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
}
