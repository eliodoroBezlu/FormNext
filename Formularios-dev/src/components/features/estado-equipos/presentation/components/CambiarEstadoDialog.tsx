"use client";

import { useState } from "react";
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { claseDeEstado } from "@/lib/inventario/estadoEquipo";
import { useCambiarEstado } from "../../application/hooks/useEstadoEquipos";
import {
  ESTADOS_ELEGIBLES,
  faltaEnElPedido,
  MOTIVOS_DE,
  type EstadoElegible,
  type MotivoDeCambio,
} from "../../domain/models/cambioEstado";

interface Props {
  equipo: { id: string; codigo: string; descripcion?: string; estado?: string };
  onCerrar: () => void;
  onCambiado: (estado: EstadoElegible) => void;
}

/** El estado nuevo y por qué: sin motivo no se guarda. */
export function CambiarEstadoDialog({ equipo, onCerrar, onCambiado }: Props) {
  const [estado, setEstado] = useState<EstadoElegible | "">("");
  const [motivo, setMotivo] = useState<MotivoDeCambio | "">("");
  const [detalle, setDetalle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { cambiar, guardando } = useCambiarEstado();
  const actual = equipo.estado || "Operativo";
  const opciones = ESTADOS_ELEGIBLES.filter((e) => claseDeEstado(e) !== claseDeEstado(actual));

  const elegirEstado = (nuevo: EstadoElegible) => {
    setEstado(nuevo);
    setError(null);
    if (motivo && !MOTIVOS_DE[nuevo].includes(motivo)) setMotivo("");
  };

  const guardar = async () => {
    const falta = faltaEnElPedido({ estado, motivo, detalle });
    if (falta || !estado || !motivo) return setError(falta);
    const fallo = await cambiar(equipo.id, { estado, motivo, detalle: detalle.trim() || undefined });
    if (fallo) return setError(fallo);
    onCambiado(estado);
  };

  return (
    <Dialog open onClose={guardando ? undefined : onCerrar} fullWidth maxWidth="sm" aria-labelledby="titulo-cambiar-estado">
      <DialogTitle id="titulo-cambiar-estado">Cambiar el estado de {equipo.codigo}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <Typography variant="body2" color="text.secondary">
          {[equipo.descripcion, `Ahora está ${actual}`].filter(Boolean).join(" · ")}
        </Typography>
        <FormControl>
          <FormLabel id="estado-nuevo">Estado nuevo</FormLabel>
          <RadioGroup
            row
            aria-labelledby="estado-nuevo"
            value={estado}
            onChange={(e) => elegirEstado(e.target.value as EstadoElegible)}
          >
            {opciones.map((e) => (
              <FormControlLabel key={e} value={e} control={<Radio />} label={e} />
            ))}
          </RadioGroup>
        </FormControl>
        {estado && (
          <FormControl>
            <FormLabel id="motivo-cambio">¿Por qué?</FormLabel>
            <RadioGroup
              row
              aria-labelledby="motivo-cambio"
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value as MotivoDeCambio);
                setError(null);
              }}
            >
              {MOTIVOS_DE[estado].map((m) => (
                <FormControlLabel key={m} value={m} control={<Radio />} label={m} />
              ))}
            </RadioGroup>
          </FormControl>
        )}
        {motivo && (
          <TextField
            label={motivo === "Otro" ? "Explique el motivo" : "Detalle (opcional)"}
            placeholder="Se cambió el gancho inferior"
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            required={motivo === "Otro"}
            multiline
            minRows={2}
            slotProps={{ htmlInput: { maxLength: 500 } }}
          />
        )}
        {estado === "De Baja" && (
          <Alert severity="warning">De Baja es para un equipo que ya no se va a usar más. No se vuelve a inspeccionar.</Alert>
        )}
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button type="button" onClick={onCerrar} disabled={guardando}>
          Cancelar
        </Button>
        <Button
          type="button"
          variant="contained"
          color={estado === "De Baja" ? "error" : "primary"}
          disabled={!estado || !motivo}
          loading={guardando}
          onClick={guardar}
        >
          {estado ? `Pasar a ${estado}` : "Cambiar estado"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
