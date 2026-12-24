"use client";

import React, { useState } from "react";
import { Alert, Snackbar } from "@mui/material";
import { Download } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";

interface BotonDescargarProps {
  texto: string;
  descargar: () => Promise<void>;
  variant?: "contained" | "outlined" | "text";
}

/** Descarga un documento y avisa si falla. */
export function BotonDescargar({ texto, descargar, variant = "contained" }: BotonDescargarProps) {
  const [descargando, setDescargando] = useState(false);
  const [fallo, setFallo] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant={variant}
        startIcon={<Download />}
        loading={descargando}
        onClick={async () => {
          setDescargando(true);
          await descargar().catch(() => setFallo(true));
          setDescargando(false);
        }}
      >
        {texto}
      </Button>
      <Snackbar open={fallo} autoHideDuration={5000} onClose={() => setFallo(false)}>
        <Alert severity="error" variant="filled" onClose={() => setFallo(false)}>
          No se pudo descargar. Intente de nuevo.
        </Alert>
      </Snackbar>
    </>
  );
}
