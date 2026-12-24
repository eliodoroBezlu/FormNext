"use client";

import { Controller, type Control } from "react-hook-form";
import {
  Box,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControl,
  FormHelperText,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import type { FormBuilderDataHerraEquipos } from "../../../domain/models/BuilderTypes";
import type { TipoParaDato } from "../../../domain/models/DatoEquipo";

interface Props {
  control: Control<FormBuilderDataHerraEquipos>;
  catalogo: TipoParaDato[];
  /** Mientras carga, un tipo que todavía no está no es un error. */
  catalogoCargado: boolean;
  disabled: boolean;
}

const nombre = (t: TipoParaDato) => t.nombre?.trim() || t.tipo_equipo;

/**
 * «Equipos del inventario»: qué tipos de equipo ofrece el selector de la
 * plantilla. Con tipos elegidos, cada campo de la cabecera puede decir de qué
 * dato del equipo se llena.
 */
export function EquiposDePlantillaCard({ control, catalogo, catalogoCargado, disabled }: Props) {
  const porClave = new Map(catalogo.map((t) => [t.tipo_equipo, t]));
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" mb={0.5}>
          Equipos del inventario
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Qué equipos ofrece el formulario para elegir. Al elegir uno, los campos de la cabecera se llenan con sus
          datos.
        </Typography>
        <Controller
          name="tiposEquipo"
          control={control}
          render={({ field }) => {
            const valor = field.value ?? [];
            return (
              <FormControl fullWidth size="small" disabled={disabled}>
                <InputLabel>Tipos de equipo</InputLabel>
                <Select
                  multiple
                  label="Tipos de equipo"
                  value={valor}
                  onChange={(e) => {
                    const v = e.target.value;
                    field.onChange(typeof v === "string" ? v.split(",") : v);
                  }}
                  renderValue={(sel) => (
                    <Box display="flex" gap={0.5} flexWrap="wrap">
                      {(sel as string[]).map((clave) => {
                        const falta = catalogoCargado && !porClave.has(clave);
                        return (
                          <Chip
                            key={clave}
                            size="small"
                            label={
                              porClave.has(clave)
                                ? nombre(porClave.get(clave)!)
                                : falta
                                  ? `${clave} (no está en el catálogo)`
                                  : clave
                            }
                            color={falta ? "warning" : "default"}
                          />
                        );
                      })}
                    </Box>
                  )}
                >
                  {catalogo.map((t) => (
                    <MenuItem key={t.tipo_equipo} value={t.tipo_equipo}>
                      <Checkbox checked={valor.includes(t.tipo_equipo)} size="small" />
                      <ListItemText primary={nombre(t)} />
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {valor.length === 0
                    ? "Sin tipos, el formulario no ofrece equipos del inventario."
                    : "Se crean y editan en Configuración › Inventario equipos › Tipos de equipo."}
                </FormHelperText>
              </FormControl>
            );
          }}
        />
      </CardContent>
    </Card>
  );
}
