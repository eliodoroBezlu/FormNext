"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import SignatureCanvas from "react-signature-canvas";

export interface PadFirmaRef {
  /** La firma como imagen, o `null` si no se dibujó nada. */
  leer: () => string | null;
}

/** Recuadro para firmar con el dedo. La tinta es negra, así que el fondo es siempre claro. */
export const PadFirma = forwardRef<PadFirmaRef, { alto?: number; onCambio?: (hayFirma: boolean) => void }>(
  function PadFirma({ alto = 240, onCambio }, ref) {
    const caja = useRef<HTMLDivElement>(null);
    const lienzo = useRef<SignatureCanvas>(null);
    const [ancho, setAncho] = useState(0);
    const [hayFirma, setHayFirma] = useState(false);

    const marcar = (hay: boolean) => {
      setHayFirma(hay);
      onCambio?.(hay);
    };

    // El lienzo necesita su ancho en píxeles. Cambiarlo borra lo dibujado, así que
    // solo se ajusta mientras está vacío.
    useEffect(() => {
      const nodo = caja.current;
      if (!nodo) return;
      const observador = new ResizeObserver(([e]) => {
        const nuevo = Math.floor(e.contentRect.width);
        setAncho((previo) => (lienzo.current && !lienzo.current.isEmpty() ? previo : nuevo));
      });
      observador.observe(nodo);
      return () => observador.disconnect();
    }, []);

    useImperativeHandle(ref, () => ({
      leer: () =>
        lienzo.current && !lienzo.current.isEmpty() ? lienzo.current.getTrimmedCanvas().toDataURL("image/png") : null,
    }));

    return (
      <Box>
        <Box
          ref={caja}
          sx={{
            position: "relative",
            height: alto,
            border: "2px dashed",
            borderColor: "secondary.main",
            borderRadius: "12px",
            bgcolor: "#fff",
            overflow: "hidden",
          }}
        >
          {!hayFirma && (
            <Typography
              aria-hidden
              sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#3E6175" }}
            >
              Firme aquí con el dedo
            </Typography>
          )}
          {ancho > 0 && (
            <SignatureCanvas
              ref={lienzo}
              penColor="#0F1E29"
              minWidth={1}
              maxWidth={3}
              onEnd={() => marcar(true)}
              canvasProps={{
                width: ancho,
                height: alto - 4,
                "aria-label": "Recuadro para firmar",
                style: { position: "relative", touchAction: "none", display: "block" },
              }}
            />
          )}
        </Box>
        <Button
          type="button"
          onClick={() => {
            lienzo.current?.clear();
            marcar(false);
          }}
          disabled={!hayFirma}
          sx={{ mt: 1 }}
        >
          Borrar firma
        </Button>
      </Box>
    );
  },
);
