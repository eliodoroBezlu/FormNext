"use client";

import { useState } from "react";
import { Box, TextField, Typography } from "@mui/material";
import dayjs from "dayjs";
import { Button } from "@/components/ui/buttons/Button";
import { largoMaximo, ORIGINALES, type CambioDeTexto, type ClaveDeTexto } from "../../domain/models/textos";

interface Props {
  nombre: string;
  clave: ClaveDeTexto;
  valor: string;
  historial: readonly CambioDeTexto[];
  onCambiar: (clave: ClaveDeTexto, texto: string) => void;
  autoFocus?: boolean;
}

/** Un texto por cambiar, con su largo, el original y lo que decía antes. */
export function CampoTexto({ nombre, clave, valor, historial, onCambiar, autoFocus }: Props) {
  const [verCambios, setVerCambios] = useState(false);
  const original = ORIGINALES[clave];
  const maximo = largoMaximo(clave);
  const cambiado = valor.trim() !== original;

  return (
    <Box>
      <TextField
        label={nombre}
        size="small"
        fullWidth
        autoFocus={autoFocus}
        multiline={maximo > 60}
        value={valor}
        onChange={(e) => onCambiar(clave, e.target.value)}
        helperText={
          <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
            <span>{cambiado ? `Original: ${original}` : "Es el original"}</span>
            <span>
              {valor.length}/{maximo}
            </span>
          </Box>
        }
        slotProps={{ htmlInput: { maxLength: maximo }, formHelperText: { component: "div" } }}
      />
      {(cambiado || historial.length > 0) && (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {cambiado && (
            <Button type="button" size="small" onClick={() => onCambiar(clave, original)}>
              Volver al original
            </Button>
          )}
          {historial.length > 0 && (
            <Button type="button" size="small" onClick={() => setVerCambios((v) => !v)} aria-expanded={verCambios}>
              {verCambios ? "Ocultar cambios anteriores" : "Cambios anteriores"}
            </Button>
          )}
        </Box>
      )}

      {verCambios && (
        <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, maxHeight: 260, overflowY: "auto" }}>
          {historial.map((c, i) => (
            <Box
              component="li"
              key={`${c.fecha}-${i}`}
              sx={{ display: "flex", alignItems: "center", gap: 2, py: 1, borderTop: "1px solid", borderColor: "divider" }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600}>
                  {c.antes ?? original}
                  {c.antes === null && " (original)"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Lo cambió {c.usuario} el {dayjs(c.fecha).format("DD/MM/YYYY HH:mm")}
                </Typography>
              </Box>
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={() => {
                  onCambiar(clave, c.antes ?? original);
                  setVerCambios(false);
                }}
              >
                Usar este
              </Button>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
