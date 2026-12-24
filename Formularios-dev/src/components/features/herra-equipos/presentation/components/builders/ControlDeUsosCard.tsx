"use client";

import { useWatch, type Control, type UseFormSetValue } from "react-hook-form";
import {
  Alert,
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import type { FormBuilderDataHerraEquipos } from "../../../domain/models/BuilderTypes";
import { problemaDeControlDeUsos } from "../../../domain/models/ControlDeUsos";
import type { PlantillaResumen } from "../../../infrastructure/adapters/controlDeUsosAdapter";

interface Props {
  control: Control<FormBuilderDataHerraEquipos>;
  setValue: UseFormSetValue<FormBuilderDataHerraEquipos>;
  disabled: boolean;
  plantillas: PlantillaResumen[];
}

const USOS_POR_DEFECTO = 6;

/**
 * «Cada N inspecciones de esta plantilla, el equipo exige otra»: los tecles
 * hacen 6 pre-usos y luego la inspección frecuente, que pone la cuenta en
 * cero. La cuenta va por equipo, así que la plantilla tiene que ofrecer
 * equipos del inventario.
 */
export function ControlDeUsosCard({ control, setValue, disabled, plantillas }: Props) {
  const [controlDeUsos, codigo, tiposEquipo] = useWatch({
    control,
    name: ["controlDeUsos", "code", "tiposEquipo"],
  });
  const activo = !!controlDeUsos?.activo;
  const problema = problemaDeControlDeUsos(controlDeUsos, codigo ?? "");
  const opciones = plantillas.filter((p) => p.code !== codigo);
  const siguienteFalta =
    !!controlDeUsos?.plantillaSiguiente && !plantillas.some((p) => p.code === controlDeUsos.plantillaSiguiente);

  const cambiar = (cambios: Partial<NonNullable<FormBuilderDataHerraEquipos["controlDeUsos"]>>) =>
    setValue(
      "controlDeUsos",
      {
        activo,
        usos: controlDeUsos?.usos ?? USOS_POR_DEFECTO,
        plantillaSiguiente: controlDeUsos?.plantillaSiguiente ?? "",
        ...cambios,
      },
      { shouldDirty: true },
    );

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Control de usos
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Cada cierto número de inspecciones de esta plantilla, el equipo exige otra (por ejemplo, 6 pre-usos del
          tecle y luego la inspección frecuente). Al llegar al número, el formulario lleva al inspector a la otra; al
          completarla, la cuenta vuelve a cero.
        </Typography>
        <Grid container spacing={3} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={activo}
                  onChange={(e) => cambiar({ activo: e.target.checked })}
                  disabled={disabled}
                />
              }
              label="Controlar usos"
            />
          </Grid>
          {activo && (
            <>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Usos antes de exigirla"
                  type="number"
                  fullWidth
                  disabled={disabled}
                  value={controlDeUsos?.usos ?? ""}
                  onChange={(e) => cambiar({ usos: e.target.value === "" ? 0 : Number(e.target.value) })}
                  slotProps={{ htmlInput: { min: 1, max: 100, step: 1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 5 }}>
                <FormControl fullWidth disabled={disabled}>
                  <InputLabel>Plantilla que se exige</InputLabel>
                  <Select
                    label="Plantilla que se exige"
                    value={siguienteFalta ? "" : (controlDeUsos?.plantillaSiguiente ?? "")}
                    onChange={(e) => cambiar({ plantillaSiguiente: String(e.target.value) })}
                  >
                    {opciones.map((p) => (
                      <MenuItem key={p.code} value={p.code}>
                        {p.code} — {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </>
          )}
        </Grid>
        {activo && problema && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {problema}
          </Alert>
        )}
        {activo && (tiposEquipo?.length ?? 0) === 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            La cuenta va por equipo: elija en «Equipos del inventario» qué equipos ofrece esta plantilla.
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
