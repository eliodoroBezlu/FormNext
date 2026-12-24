"use client";

import React, { useState } from "react";
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";

/** Pide el motivo de algo que no se puede deshacer y que debe quedar explicado. */
export function MotivoDialog({
  titulo,
  explicacion,
  textoConfirmar,
  ocupado,
  onConfirmar,
  onCancelar,
}: {
  titulo: string;
  explicacion: string;
  textoConfirmar: string;
  ocupado: boolean;
  onConfirmar: (motivo: string) => Promise<string | null>;
  onCancelar: () => void;
}) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog open onClose={ocupado ? undefined : onCancelar} fullWidth maxWidth="sm">
      <DialogTitle>{titulo}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography>{explicacion}</Typography>
        <TextField
          label="Motivo"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          autoFocus
          required
          multiline
          minRows={2}
          inputProps={{ maxLength: 500 }}
        />
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button type="button" onClick={onCancelar} disabled={ocupado}>
          Cancelar
        </Button>
        <Button
          type="button"
          variant="contained"
          color="error"
          disabled={motivo.trim() === ""}
          loading={ocupado}
          onClick={async () => setError(await onConfirmar(motivo.trim()))}
        >
          {textoConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
