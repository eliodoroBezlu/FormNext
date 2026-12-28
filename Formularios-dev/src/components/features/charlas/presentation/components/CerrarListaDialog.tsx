"use client";

import React, { useRef, useState } from "react";
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { TIPOS_REUNION, type CierreDeLista, type Lista, type TipoReunion } from "../../domain/models/charla";
import { PadFirma, type PadFirmaRef } from "./PadFirma";

/** El facilitador revisa el resumen, firma como organizador y cierra. */
export function CerrarListaDialog({
  lista: { difusion, asistencias, personal },
  ocupado,
  onCerrarLista,
  onCancelar,
}: {
  lista: Lista;
  ocupado: boolean;
  onCerrarLista: (cierre: CierreDeLista) => Promise<string | null>;
  onCancelar: () => void;
}) {
  const [tipoReunion, setTipoReunion] = useState<TipoReunion>("informativa");
  const [observaciones, setObservaciones] = useState("");
  const [hayFirma, setHayFirma] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pad = useRef<PadFirmaRef>(null);
  // El organizador firma una sola vez: si ya está en la lista, vale esa firma.
  const suFirma = difusion.organizadorPersona
    ? asistencias.find((a) => a.persona === difusion.organizadorPersona)?.firma
    : undefined;

  const firmaron = new Set(asistencias.map((a) => a.persona));
  const faltan = personal.filter((p) => !firmaron.has(p.persona)).length;

  const cerrar = async () => {
    const firma = suFirma ? undefined : (pad.current?.leer() ?? undefined);
    if (!suFirma && !firma) return setError("Falta la firma del organizador.");
    const fallo = await onCerrarLista({ tipoReunion, observaciones: observaciones.trim() || undefined, firma });
    if (fallo) setError(fallo);
  };

  return (
    <Dialog open onClose={ocupado ? undefined : onCancelar} fullWidth maxWidth="md">
      <DialogTitle>Cerrar la lista</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <Typography>
          {asistencias.length === 1 ? "Firmó 1 persona" : `Firmaron ${asistencias.length} personas`}
          {faltan > 0 && (faltan === 1 ? " y falta 1 de la lista" : ` y faltan ${faltan} de la lista`)}. Después de cerrar ya no
          se puede firmar ni cambiar.
        </Typography>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }} id="tipo-reunion">
            Tipo de reunión
          </Typography>
          <ToggleButtonGroup
            exclusive
            value={tipoReunion}
            onChange={(_, v: TipoReunion | null) => v && setTipoReunion(v)}
            aria-labelledby="tipo-reunion"
            sx={{ flexWrap: "wrap" }}
          >
            {TIPOS_REUNION.map((t) => (
              <ToggleButton key={t.valor} value={t.valor} sx={{ textTransform: "none", px: 2.5 }}>
                {t.nombre}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <TextField
          label="Observaciones (opcional)"
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          multiline
          minRows={2}
          inputProps={{ maxLength: 1000 }}
        />
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Firma del organizador: {difusion.organizador}
          </Typography>
          {suFirma ? (
            <>
              <Box
                component="img"
                src={suFirma.imagen}
                alt={`Firma de ${difusion.organizador}`}
                sx={{ width: 220, height: 80, objectFit: "contain", bgcolor: "#fff", borderRadius: "8px", display: "block" }}
              />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Ya firmó en la lista. Se usa esa misma firma.
              </Typography>
            </>
          ) : (
            <>
              <PadFirma ref={pad} alto={180} onCambio={setHayFirma} />
              {difusion.organizadorPersona && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Con esta firma también queda en la lista de asistencia.
                </Typography>
              )}
            </>
          )}
        </Box>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button type="button" onClick={onCancelar} disabled={ocupado}>
          Seguir registrando
        </Button>
        <Button type="button" variant="contained" onClick={cerrar} disabled={!suFirma && !hayFirma} loading={ocupado}>
          {ocupado ? "Cerrando…" : "Cerrar la lista"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
