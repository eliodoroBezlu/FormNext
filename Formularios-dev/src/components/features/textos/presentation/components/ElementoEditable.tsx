"use client";

import type { ReactNode } from "react";
import { Box, Paper } from "@mui/material";
import type { CambioDeTexto, ClaveDeTexto, Elemento } from "../../domain/models/textos";
import { CampoTexto } from "./CampoTexto";

interface Props {
  elemento: Elemento;
  /** Cómo queda, con lo que se está escribiendo. Los que no tienen se ven con el lápiz. */
  muestra?: ReactNode;
  anchoMuestra?: number;
  valor: (clave: ClaveDeTexto) => string;
  historial: (clave: ClaveDeTexto) => CambioDeTexto[];
  onCambiar: (clave: ClaveDeTexto, texto: string) => void;
}

/** Un título y su explicación y, si es una burbuja o una tarjeta, cómo queda. */
export function ElementoEditable({ elemento, muestra, anchoMuestra, valor, historial, onCambiar }: Props) {
  const campo = (nombre: string, clave: ClaveDeTexto) => (
    <CampoTexto nombre={nombre} clave={clave} valor={valor(clave)} historial={historial(clave)} onCambiar={onCambiar} />
  );
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" }}>
      {muestra && (
        <Box sx={{ width: anchoMuestra, maxWidth: "100%", flexShrink: 0 }} aria-hidden>
          {muestra}
        </Box>
      )}
      <Box sx={{ flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        {campo("Título", elemento.titulo)}
        {elemento.detalle && campo("Texto de abajo", elemento.detalle)}
      </Box>
    </Paper>
  );
}
