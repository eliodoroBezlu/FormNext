"use client";

import {
  Box,
  Checkbox,
  Chip,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ArrowDownward as ArrowDownwardIcon,
  ArrowUpward as ArrowUpwardIcon,
  Delete as DeleteIcon,
  Restore as RestoreIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { claveDesdeEtiqueta, TIPOS_CARACTERISTICA, type TipoForm } from "../../domain/tiposEquipo";

interface Props {
  indice: number;
  total: number;
  onMover: (desde: number, hasta: number) => void;
  onQuitar: (indice: number) => void;
}

/**
 * Una característica del tipo. La clave se muestra pero no se edita: es con
 * la que se guardan los valores. Lo que se corrige es la etiqueta.
 */
export function FilaCaracteristica({ indice, total, onMover, onQuitar }: Props) {
  const { control } = useFormContext<TipoForm>();
  const [tipo, obsoleto, guardada, clave, etiqueta] = useWatch({
    control,
    name: [
      `campos.${indice}.type`,
      `campos.${indice}.obsoleto`,
      `campos.${indice}.guardada`,
      `campos.${indice}.name`,
      `campos.${indice}.label`,
    ],
  });
  const n = (campo: "unidad" | "opciones" | "min" | "max" | "ayuda") => `campos.${indice}.${campo}` as const;

  return (
    <Paper variant="outlined" sx={{ p: 1.5, opacity: obsoleto ? 0.6 : 1 }}>
      <Grid container spacing={1.5} alignItems="center">
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name={`campos.${indice}.label`}
            control={control}
            rules={{ validate: (v) => !!String(v ?? "").trim() || "Escriba el nombre de la característica." }}
            render={({ field, fieldState }) => (
              <Box data-question-error={fieldState.error ? "true" : undefined}>
                <TextField
                  {...field}
                  inputRef={field.ref}
                  label="Característica"
                  size="small"
                  fullWidth
                  required
                  disabled={obsoleto}
                  error={!!fieldState.error}
                  helperText={
                    fieldState.error?.message ??
                    (clave ? `Clave: ${clave}` : etiqueta?.trim() ? `Clave nueva: ${claveDesdeEtiqueta(etiqueta)}` : " ")
                  }
                />
              </Box>
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2.5 }}>
          <Controller
            name={`campos.${indice}.type`}
            control={control}
            render={({ field }) => (
              <TextField {...field} inputRef={field.ref} select label="Tipo de dato" size="small" fullWidth disabled={obsoleto} helperText=" ">
                {TIPOS_CARACTERISTICA.map((t) => (
                  <MenuItem key={t.valor} value={t.valor}>
                    {t.etiqueta}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 1.5 }}>
          <Controller
            name={n("unidad")}
            control={control}
            render={({ field }) => (
              <TextField {...field} inputRef={field.ref} label="Unidad" placeholder="V, kg…" size="small" fullWidth disabled={obsoleto} helperText=" " />
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <Controller
            name={`campos.${indice}.required`}
            control={control}
            render={({ field }) => (
              <FormControlLabel
                sx={{ mb: 2.5 }}
                control={<Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} disabled={obsoleto} />}
                label="Obligatoria"
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }} sx={{ display: "flex", justifyContent: "flex-end", mb: 2.5 }}>
          <Tooltip title="Subir">
            <span>
              <IconButton type="button" size="small" onClick={() => onMover(indice, indice - 1)} disabled={indice === 0}>
                <ArrowUpwardIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Bajar">
            <span>
              <IconButton type="button" size="small" onClick={() => onMover(indice, indice + 1)} disabled={indice === total - 1}>
                <ArrowDownwardIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip
            title={
              !guardada
                ? "Quitar (todavía no se guardó)"
                : obsoleto
                  ? "Volver a pedirla"
                  : "Dejar de pedirla (los valores cargados se conservan)"
            }
          >
            <IconButton type="button" size="small" onClick={() => onQuitar(indice)} color={obsoleto ? "primary" : "default"}>
              {!guardada ? <DeleteIcon fontSize="small" /> : obsoleto ? <RestoreIcon fontSize="small" /> : <VisibilityOffIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Grid>

        {!obsoleto && tipo === "select" && (
          <Grid size={{ xs: 12, md: 8 }}>
            <Controller
              name={n("opciones")}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  inputRef={field.ref}
                  label="Opciones"
                  placeholder="Tijera, Extensión, Recta"
                  helperText="Separadas por coma."
                  size="small"
                  fullWidth
                />
              )}
            />
          </Grid>
        )}
        {!obsoleto && tipo === "number" && (
          <>
            <Grid size={{ xs: 6, md: 2 }}>
              <Controller
                name={n("min")}
                control={control}
                render={({ field }) => (
                  <TextField {...field} inputRef={field.ref} label="Mínimo" size="small" fullWidth slotProps={{ htmlInput: { inputMode: "decimal" } }} />
                )}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <Controller
                name={n("max")}
                control={control}
                render={({ field }) => (
                  <TextField {...field} inputRef={field.ref} label="Máximo" size="small" fullWidth slotProps={{ htmlInput: { inputMode: "decimal" } }} />
                )}
              />
            </Grid>
          </>
        )}
        {!obsoleto && (
          <Grid size={{ xs: 12, md: tipo === "select" ? 4 : tipo === "number" ? 8 : 12 }}>
            <Controller
              name={n("ayuda")}
              control={control}
              render={({ field }) => (
                <TextField {...field} inputRef={field.ref} label="Ayuda (opcional)" placeholder="Lo que dice la placa del equipo" size="small" fullWidth />
              )}
            />
          </Grid>
        )}
        {obsoleto && (
          <Grid size={12}>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip size="small" label="Obsoleta" />
              <Typography variant="caption" color="text.secondary">
                Ya no se pide al cargar equipos; los valores que tienen se conservan.
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Paper>
  );
}
