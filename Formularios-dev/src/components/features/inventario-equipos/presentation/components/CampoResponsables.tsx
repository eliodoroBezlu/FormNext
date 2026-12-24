"use client";

import { useState } from "react";
import { Autocomplete, Box, Chip, TextField, Typography } from "@mui/material";
import { Badge as BadgeIcon, EditNote as EditNoteIcon } from "@mui/icons-material";
import { Controller } from "react-hook-form";
import type { ResponsableEquipo } from "../../domain/models/Equipo";
import {
  comoOpciones,
  mismoResponsable,
  type OpcionResponsable,
} from "../../domain/responsables";
import { useCampo } from "./CamposEquipo";

interface Props {
  label: string;
  ayuda?: string;
  opciones: OpcionResponsable[];
}

/**
 * Los responsables del equipo: personas del padrón (quedan vinculadas, con su
 * puesto a la vista para no confundir a dos parecidas) o un nombre que no está
 * («GEO AGUAS»), que se agrega con Enter **o al salir del campo** —así no se
 * pierde si se guarda sin presionar Enter—. Lo escrito que coincide con alguien
 * del padrón se vincula solo.
 */
export function CampoResponsables({ label, ayuda, opciones }: Props) {
  const { control, error } = useCampo("responsables");
  const [escrito, setEscrito] = useState("");

  return (
    <Controller
      name="responsables"
      control={control}
      render={({ field }) => {
        const valores = (field.value as ResponsableEquipo[] | undefined) ?? [];
        const cambiar = (nuevos: readonly (ResponsableEquipo | string)[]) =>
          field.onChange(comoOpciones(nuevos, opciones));
        return (
          <Box data-question-error={error ? "true" : undefined}>
            <Autocomplete<OpcionResponsable, true, false, true>
              multiple
              freeSolo
              autoHighlight
              filterSelectedOptions
              options={opciones}
              value={valores}
              onChange={(_, nuevos) => cambiar(nuevos)}
              inputValue={escrito}
              onInputChange={(_, texto) => setEscrito(texto)}
              onBlur={() => {
                // Con freeSolo, MUI deja a la vista lo escrito sin Enter pero no lo agrega.
                if (escrito.trim()) cambiar([...valores, escrito]);
                setEscrito("");
                field.onBlur();
              }}
              getOptionLabel={(o) => (typeof o === "string" ? o : o.nombre)}
              isOptionEqualToValue={(o, v) => mismoResponsable(o, v)}
              getOptionKey={(o) => (typeof o === "string" ? o : (o.trabajador_id ?? `texto:${o.nombre}`))}
              renderOption={({ key, ...props }, o) => (
                <Box component="li" key={key} {...props} sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start !important" }}>
                  <Typography variant="body2">{o.nombre}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {o.trabajador_id ? (o.detalle ?? "Padrón") : "Escrito a mano (no está en el padrón)"}
                  </Typography>
                </Box>
              )}
              renderValue={(chips, getItemProps) =>
                chips.map((r, i) => {
                  const { key, ...props } = getItemProps({ index: i });
                  const responsable = typeof r === "string" ? { nombre: r } : r;
                  return (
                    <Chip
                      key={key}
                      size="small"
                      label={responsable.nombre}
                      icon={responsable.trabajador_id ? <BadgeIcon /> : <EditNoteIcon />}
                      title={responsable.trabajador_id ? "Del padrón" : "Escrito a mano"}
                      {...props}
                    />
                  );
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={label}
                  name={field.name}
                  inputRef={field.ref}
                  error={!!error}
                  helperText={error?.message ?? ayuda}
                />
              )}
            />
          </Box>
        );
      }}
    />
  );
}
