"use client";

import { useState, type ReactNode } from "react";
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { Button } from "@/components/ui/buttons/Button";
import {
  largoMaximo,
  ORIGINALES,
  type CambioDeTexto,
  type ClaveDeTexto,
  type Elemento,
} from "../../domain/models/textos";

interface Props {
  elemento: Elemento;
  /** Cómo queda, con lo que se está escribiendo. */
  muestra: ReactNode;
  anchoMuestra: number;
  valor: (clave: ClaveDeTexto) => string;
  historial: (clave: ClaveDeTexto) => CambioDeTexto[];
  onCambiar: (clave: ClaveDeTexto, texto: string) => void;
}

/** Una burbuja o una tarjeta: sus dos textos y, al lado, cómo queda. */
export function ElementoEditable({ elemento, muestra, anchoMuestra, valor, historial, onCambiar }: Props) {
  const campos = { valor, historial, onCambiar };
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" }}>
      <Box sx={{ width: anchoMuestra, maxWidth: "100%", flexShrink: 0 }} aria-hidden>
        {muestra}
      </Box>
      <Box sx={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <CampoTexto nombre="Título" clave={elemento.titulo} {...campos} />
        <CampoTexto nombre="Texto de abajo" clave={elemento.detalle} {...campos} />
      </Box>
    </Paper>
  );
}

function CampoTexto({
  nombre,
  clave,
  valor,
  historial,
  onCambiar,
}: { nombre: string; clave: ClaveDeTexto } & Pick<Props, "valor" | "historial" | "onCambiar">) {
  const [verCambios, setVerCambios] = useState(false);
  const texto = valor(clave);
  const original = ORIGINALES[clave];
  const maximo = largoMaximo(clave);
  const cambios = historial(clave);
  const cambiado = texto.trim() !== original;

  return (
    <Box>
      <TextField
        label={nombre}
        size="small"
        fullWidth
        multiline={maximo > 60}
        value={texto}
        onChange={(e) => onCambiar(clave, e.target.value)}
        helperText={
          <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
            <span>{cambiado ? `Original: ${original}` : "Es el original"}</span>
            <span>
              {texto.length}/{maximo}
            </span>
          </Box>
        }
        slotProps={{ htmlInput: { maxLength: maximo }, formHelperText: { component: "div" } }}
      />
      {(cambiado || cambios.length > 0) && (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {cambiado && (
            <Button type="button" size="small" onClick={() => onCambiar(clave, original)}>
              Volver al original
            </Button>
          )}
          {cambios.length > 0 && (
            <Button type="button" size="small" onClick={() => setVerCambios(true)}>
              Cambios anteriores
            </Button>
          )}
        </Box>
      )}

      {verCambios && (
        <Dialog open onClose={() => setVerCambios(false)} fullWidth maxWidth="sm">
          <DialogTitle>Lo que decía antes</DialogTitle>
          <DialogContent>
            {cambios.map((c, i) => (
              <Box
                key={`${c.fecha}-${i}`}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  py: 1.5,
                  "& + &": { borderTop: "1px solid", borderColor: "divider" },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography>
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
          </DialogContent>
          <DialogActions>
            <Button type="button" onClick={() => setVerCambios(false)}>
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}
