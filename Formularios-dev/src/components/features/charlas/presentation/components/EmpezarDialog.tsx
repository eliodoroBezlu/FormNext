"use client";

import React, { useState } from "react";
import {
  Alert,
  Autocomplete,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { ultimoLugarYOrganizador, useEmpezarLista } from "../../application/hooks/useEmpezarLista";
import { useBuscarPersonas } from "../../application/hooks/useBuscarPersonas";
import { mesYAnio, NOMBRE_TIPO, type Mes, type TipoCharla } from "../../domain/models/charla";

export interface CharlaPorEmpezar extends Mes {
  tipo: TipoCharla;
  charlaId?: string;
  tema: string;
  notas?: string;
  /** Si es de un mes que ya terminó, se avisa. */
  deOtroMes?: boolean;
}

/** Dónde es la charla y quién la da, antes de pasar a las firmas. */
export function EmpezarDialog({
  area,
  charla,
  onCerrar,
}: {
  area: string;
  charla: CharlaPorEmpezar;
  onCerrar: () => void;
}) {
  const [{ lugar, organizador, organizadorPersona }, setDatos] = useState(ultimoLugarYOrganizador);
  const { personas } = useBuscarPersonas(organizador);
  const { empezar, empezando, error } = useEmpezarLista();
  const delPadron = personas.filter((p) => p.persona.startsWith("t:"));
  // Escribió el nombre completo sin tocar la sugerencia: es la misma persona.
  const mismoNombre = delPadron.filter((p) => p.nombre.toLowerCase() === organizador.trim().toLowerCase());
  const persona = organizadorPersona ?? (mismoNombre.length === 1 ? mismoNombre[0].persona : undefined);
  const listo = lugar.trim() !== "" && organizador.trim() !== "";

  return (
    <Dialog open onClose={empezando ? undefined : onCerrar} fullWidth maxWidth="sm">
      <DialogTitle>{charla.tema}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {NOMBRE_TIPO[charla.tipo]} · {area}
        </Typography>
        {charla.deOtroMes && (
          <Alert severity="warning">
            Contará para {mesYAnio(charla).toLowerCase()} y quedará marcada como dada con atraso.
          </Alert>
        )}
        <Autocomplete
          freeSolo
          options={delPadron}
          filterOptions={(o) => o}
          getOptionLabel={(o) => (typeof o === "string" ? o : o.nombre)}
          getOptionKey={(o) => (typeof o === "string" ? o : o.persona)}
          inputValue={organizador}
          onInputChange={(_, v, motivo) => {
            // Al escribir deja de ser la persona elegida; al elegirla, la pone `onChange`.
            if (motivo === "input" || motivo === "clear")
              setDatos((d) => ({ ...d, organizador: v, organizadorPersona: undefined }));
          }}
          onChange={(_, o) => {
            if (o && typeof o !== "string")
              setDatos((d) => ({ ...d, organizador: o.nombre, organizadorPersona: o.persona }));
          }}
          renderInput={(props) => (
            <TextField
              {...props}
              label="¿Quién da la charla?"
              required
              helperText={
                persona
                  ? "Firma una sola vez: vale como organizador y como asistente."
                  : "Elíjalo de la lista. Si es de afuera, escriba su nombre."
              }
            />
          )}
        />
        <TextField
          label="¿Dónde?"
          placeholder="Sala de charlas"
          value={lugar}
          onChange={(e) => setDatos((d) => ({ ...d, lugar: e.target.value }))}
          required
          inputProps={{ maxLength: 200 }}
        />
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button type="button" onClick={onCerrar} disabled={empezando}>
          Cancelar
        </Button>
        <Button
          type="button"
          variant="contained"
          disabled={!listo}
          loading={empezando}
          onClick={() =>
            empezar({
              tipo: charla.tipo,
              charlaId: charla.charlaId,
              tema: charla.tema,
              notas: charla.notas,
              anio: charla.anio,
              mes: charla.mes,
              area,
              lugar,
              organizador,
              organizadorPersona: persona,
            })
          }
        >
          {empezando ? "Abriendo la lista…" : "Pasar a las firmas"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
