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
import { useActividadesPgr } from "../../application/hooks/useActividadesPgr";
import type { ActividadPgr, TipoConCatalogo } from "../../domain/models/charla";

/** Agrega una hoja HSDMS o una charla del PGR, traída del programa si se quiere. */
export function AgregarCharlaDialog({
  tipo,
  ocupado,
  onAgregar,
  onCerrar,
}: {
  tipo: TipoConCatalogo;
  ocupado: boolean;
  onAgregar: (datos: {
    titulo: string;
    detalle?: string;
    pgrId?: string;
    actividadId?: string;
  }) => Promise<string | null>;
  onCerrar: () => void;
}) {
  const esPgr = tipo === "pgr";
  const [titulo, setTitulo] = useState("");
  const [detalle, setDetalle] = useState("");
  const [buscado, setBuscado] = useState("");
  const [actividad, setActividad] = useState<ActividadPgr | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { actividades, cargando, anio } = useActividadesPgr(buscado, esPgr);

  const agregar = async () => {
    const fallo = await onAgregar({
      titulo: titulo.trim(),
      detalle: detalle.trim() || undefined,
      pgrId: actividad?.pgrId,
      actividadId: actividad?.actividadId,
    });
    if (fallo) return setError(fallo);
    onCerrar();
  };

  return (
    <Dialog open onClose={ocupado ? undefined : onCerrar} fullWidth maxWidth="sm">
      <DialogTitle>{esPgr ? "Agregar una charla del PGR" : "Agregar una hoja de seguridad"}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: "8px !important" }}>
        {esPgr && (
          <Autocomplete
            options={actividades}
            value={actividad}
            loading={cargando}
            filterOptions={(o) => o}
            getOptionLabel={(a) => a.descripcion}
            isOptionEqualToValue={(a, b) => a.actividadId === b.actividadId}
            getOptionKey={(a) => a.actividadId}
            onInputChange={(_, v, motivo) => motivo === "input" && setBuscado(v)}
            onChange={(_, a) => {
              setActividad(a);
              if (a) setTitulo(a.descripcion.slice(0, 300));
            }}
            noOptionsText={`Ningún PGR aprobado de ${anio} tiene esa actividad`}
            loadingText="Buscando…"
            renderInput={(p) => (
              <TextField {...p} label="Traer de una actividad del PGR (opcional)" helperText={`PGR aprobados de ${anio}`} />
            )}
          />
        )}
        <TextField
          label={esPgr ? "Nombre de la charla" : "Sustancia"}
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
          multiline={esPgr}
          inputProps={{ maxLength: 300 }}
        />
        {!esPgr && (
          <TextField
            label="Dónde se usa (opcional)"
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            inputProps={{ maxLength: 300 }}
          />
        )}
        <Typography variant="body2" color="text.secondary">
          Después podrá subir el PDF o pegar el enlace.
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button type="button" onClick={onCerrar} disabled={ocupado}>
          Cancelar
        </Button>
        <Button type="button" variant="contained" disabled={titulo.trim() === ""} loading={ocupado} onClick={agregar}>
          {ocupado ? "Agregando…" : "Agregar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
