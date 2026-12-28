"use client";

import { useState } from "react";
import { Alert, Box, Chip, Paper, Skeleton, Snackbar, Typography } from "@mui/material";
import { Add } from "@mui/icons-material";
import dayjs from "dayjs";
import { Button } from "@/components/ui/buttons/Button";
import { StickyBar } from "@/components/ui/buttons/StickyBar";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import { useMatriz } from "../../application/hooks/useMatriz";
import {
  agregarColumna,
  alternar,
  cambiarColumna,
  claveDeFila,
  marcarEnTodas,
  ponerArea,
  type Columna,
  type Fila,
} from "../../domain/models/matriz";
import { ColumnaDialog } from "./ColumnaDialog";
import { DiferenciasInventario } from "./DiferenciasInventario";
import { TablaMatriz } from "./TablaMatriz";

type Aviso = { tipo: "success" | "error"; texto: string } | null;

/** Qué inspecciona cada área (Configuración › Matriz de inspecciones). */
export function MatrizView() {
  const { guardada, edicion, error, guardando, cambios, revisar, editar, guardar, deshacer, recargar } = useMatriz();
  const confirmar = useConfirmar();
  const [dialogo, setDialogo] = useState<Columna | "nueva" | null>(null);
  const [aviso, setAviso] = useState<Aviso>(null);

  if (error && !guardada)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );
  if (!guardada || !edicion) return <Skeleton variant="rounded" height={560} />;

  const primeraVez = guardada.version === 0;
  const quitadas = edicion.columnas.filter((c) => c.oculta);
  const fuera = edicion.filas.filter((f) => !f.enLaMatriz);
  const elegida = dialogo === "nueva" ? undefined : (dialogo ?? undefined);

  const quitarArea = async (fila: Fila) => {
    const ok = await confirmar({
      titulo: `Quitar ${fila.nombre} de la matriz`,
      mensaje: "No cambia sus equipos ni sus inspecciones. Se puede volver a agregar abajo.",
      textoConfirmar: "Quitar área",
      peligro: true,
    });
    if (ok) editar((e) => ponerArea(e, fila, false));
  };

  const alGuardar = async () => {
    const fallo = await guardar();
    setAviso(fallo ? { tipo: "error", texto: fallo } : { tipo: "success", texto: "La matriz quedó guardada." });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {primeraVez && (
        <Alert severity="info">
          Todavía no se guardó. Lo que ve es lo que dice el control en Excel: revíselo y presione <strong>Guardar</strong>.
        </Alert>
      )}

      <Box>
        <TablaMatriz
          matriz={guardada}
          edicion={edicion}
          revisar={revisar}
          onAlternar={(fila, columna) => editar((e) => alternar(e, fila, columna))}
          onColumna={setDialogo}
          onArea={quitarArea}
        />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          «eq.» son los equipos del área en el inventario, sin los dados de baja.
          {guardada.actualizadoEn &&
            ` Último cambio: ${dayjs(guardada.actualizadoEn).format("DD/MM/YYYY HH:mm")}, ${guardada.actualizadoPor}.`}
        </Typography>
      </Box>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "3fr 2fr" }, alignItems: "start" }}>
        <DiferenciasInventario
          diferencias={revisar}
          onAlternar={(d) => editar((e) => alternar(e, d.fila, d.columna))}
          onConfirmar={(d) => editar((e) => ({ ...e, confirmadas: [...e.confirmadas, d.clave] }))}
        />
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Typography variant="h6" component="h2">
            Agregar a la matriz
          </Typography>
          <Button
            type="button"
            variant="outlined"
            startIcon={<Add />}
            onClick={() => setDialogo("nueva")}
            sx={{ alignSelf: "flex-start" }}
          >
            Agregar una columna
          </Button>
          {quitadas.length > 0 && (
            <Agregar
              titulo="Columnas que quitó"
              opciones={quitadas.map((c) => ({
                clave: c.clave,
                nombre: c.nombre,
                poner: () => editar((e) => cambiarColumna(e, c.clave, { oculta: false })),
              }))}
            />
          )}
          {fuera.length > 0 && (
            <Agregar
              titulo="Áreas que no están"
              opciones={fuera.map((f) => ({
                clave: claveDeFila(f),
                nombre: f.nombre,
                poner: () => editar((e) => ponerArea(e, f, true)),
              }))}
            />
          )}
        </Paper>
      </Box>

      {(cambios > 0 || primeraVez) && (
        <StickyBar>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, px: 2 }}>
            <Typography sx={{ flex: "1 1 120px" }}>
              {cambios === 0 ? "Sin guardar" : `${cambios} ${cambios === 1 ? "cambio" : "cambios"} sin guardar`}
            </Typography>
            {cambios > 0 && (
              <Button type="button" onClick={deshacer} disabled={guardando}>
                Deshacer
              </Button>
            )}
            <Button type="button" variant="contained" onClick={alGuardar} loading={guardando}>
              Guardar
            </Button>
          </Box>
        </StickyBar>
      )}

      {dialogo && (
        <ColumnaDialog
          columna={elegida}
          columnas={edicion.columnas}
          formatos={guardada.formatos}
          onCancelar={() => setDialogo(null)}
          onListo={(nombre, formatos) => {
            editar((e) =>
              elegida ? cambiarColumna(e, elegida.clave, { nombre, formatos }) : agregarColumna(e, nombre, formatos),
            );
            setDialogo(null);
          }}
          onMarcarEnTodas={
            elegida &&
            (() => {
              editar((e) => marcarEnTodas(e, elegida.clave));
              setDialogo(null);
            })
          }
          onQuitar={
            elegida &&
            (() => {
              editar((e) => cambiarColumna(e, elegida.clave, { oculta: true }));
              setDialogo(null);
            })
          }
        />
      )}

      <Snackbar
        open={aviso !== null}
        autoHideDuration={6000}
        onClose={() => setAviso(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {aviso ? (
          <Alert severity={aviso.tipo} onClose={() => setAviso(null)} variant="filled">
            {aviso.texto}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}

function Agregar({ titulo, opciones }: { titulo: string; opciones: { clave: string; nombre: string; poner: () => void }[] }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {titulo}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {opciones.map((o) => (
          <Chip key={o.clave} icon={<Add />} label={o.nombre} variant="outlined" onClick={o.poner} />
        ))}
      </Box>
    </Box>
  );
}
