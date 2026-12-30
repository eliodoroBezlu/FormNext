"use client";

import type { SyntheticEvent } from "react";
import { Box } from "@mui/material";
import { Edit } from "@mui/icons-material";
import type { ClaveDeTexto } from "../../domain/models/textos";
import { useTextos } from "../../application/hooks/useTextos";
import { abrirEditor, useModoEdicion } from "../../application/hooks/useModoEdicion";

/**
 * Un texto que administración puede cambiar. Con «Editar textos» activo lleva un
 * lápiz; sin eso es solo el texto.
 */
export function TextoEditable({ clave }: { clave: ClaveDeTexto }) {
  const t = useTextos();
  const { activo } = useModoEdicion();
  if (!activo) return t(clave);

  // El texto puede estar dentro de un enlace o de una tarjeta: el lápiz no los abre.
  const frenar = (e: SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <>
      {t(clave)}
      <Box
        component="span"
        role="button"
        tabIndex={0}
        aria-label={`Cambiar el texto: ${t(clave)}`}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => {
          frenar(e);
          abrirEditor(clave);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          frenar(e);
          abrirEditor(clave);
        }}
        sx={{
          display: "inline-grid",
          placeItems: "center",
          verticalAlign: "middle",
          width: 28,
          height: 28,
          ml: 0.5,
          borderRadius: "50%",
          bgcolor: "warning.main",
          color: "warning.contrastText",
          cursor: "pointer",
          "& svg": { width: "16px !important", height: "16px !important" },
          "&:hover": { bgcolor: "warning.dark" },
          "&:focus-visible": { outline: "3px solid", outlineColor: "info.main", outlineOffset: 2 },
        }}
      >
        <Edit />
      </Box>
    </>
  );
}
