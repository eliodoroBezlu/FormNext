"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Skeleton,
  Typography,
} from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { useEditarTextos } from "../../application/hooks/useEditarTextos";
import { abrirEditor, activarEdicion, useModoEdicion } from "../../application/hooks/useModoEdicion";
import { actualizarTextos } from "../../application/hooks/useTextos";
import type { ClaveDeTexto } from "../../domain/models/textos";
import { CampoTexto } from "./CampoTexto";

/**
 * Lo que el panel necesita para los textos: los mantiene al día y, con «Editar
 * textos» activo, muestra el aviso y el cuadro para cambiarlos. Va una sola vez,
 * en la plantilla del panel.
 */
export function EdicionDeTextos({ puedeEditar }: { puedeEditar: boolean }) {
  const ruta = usePathname();
  const { activo, abierto } = useModoEdicion();

  useEffect(() => actualizarTextos(), [ruta]);

  // Si en esta misma pestaña entra otra persona, el modo no se hereda.
  useEffect(() => {
    if (!puedeEditar) activarEdicion(false);
    return () => activarEdicion(false);
  }, [puedeEditar]);

  if (!activo || !puedeEditar) return null;
  return (
    <>
      <Paper
        elevation={8}
        role="status"
        sx={{
          position: "fixed",
          left: "50%",
          bottom: 20,
          transform: "translateX(-50%)",
          zIndex: (theme) => theme.zIndex.drawer + 3,
          display: "flex",
          alignItems: "center",
          gap: 2,
          px: 2.5,
          py: 1.25,
          borderRadius: 3,
          width: "max-content",
          maxWidth: "calc(100vw - 32px)",
          border: "2px solid",
          borderColor: "warning.main",
        }}
      >
        <Typography variant="body2" fontWeight={600}>
          Editando textos: toque un lápiz para cambiarlo.
        </Typography>
        <Button type="button" variant="contained" size="small" onClick={() => activarEdicion(false)}>
          Terminar
        </Button>
      </Paper>
      {abierto && <Editor key={abierto} clave={abierto} />}
    </>
  );
}

function Editor({ clave }: { clave: ClaveDeTexto }) {
  const t = useEditarTextos();
  const [fallo, setFallo] = useState<string | null>(null);
  const cerrar = () => abrirEditor(null);

  const guardar = async () => {
    const error = await t.guardar();
    if (error) setFallo(error);
    else cerrar();
  };

  return (
    <Dialog open onClose={t.guardando ? undefined : cerrar} fullWidth maxWidth="sm">
      <DialogTitle>Cambiar el texto</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          {t.error ? (
            <Alert severity="error" action={<Button onClick={t.recargar}>Reintentar</Button>}>
              {t.error}
            </Alert>
          ) : t.cargando ? (
            <Skeleton variant="rounded" height={64} />
          ) : (
            <CampoTexto
              nombre={clave.endsWith(".titulo") ? "Título" : "Explicación"}
              clave={clave}
              valor={t.valor(clave)}
              historial={t.historial(clave)}
              onCambiar={t.cambiar}
              autoFocus
            />
          )}
          {fallo && <Alert severity="error">{fallo}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button type="button" onClick={cerrar} disabled={t.guardando}>
          Cancelar
        </Button>
        <Button
          type="button"
          variant="contained"
          onClick={guardar}
          disabled={t.pendientes === 0}
          loading={t.guardando}
        >
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
