"use client";

import React, { useState } from "react";
import {
  Alert,
  Box,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { DeleteOutline, EventBusy } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import { useParadasPlanta } from "../../application/hooks/useParadasPlanta";
import { FrecuenciaDeInspeccionCard } from "./FrecuenciaDeInspeccionCard";
import {
  añosParaAnotar,
  esEsteMes,
  NOMBRES_MES,
  nombreDeParada,
  paradasPorAño,
  yaPaso,
} from "../../domain/models/paradaPlanta";

type Aviso = { tipo: "success" | "error"; texto: string } | null;

/** Calendario de paradas de planta (Configuración → Paradas de planta). */
export function ParadasPlantaView() {
  const { paradas, cargando, error, guardando, anotar, quitar } = useParadasPlanta();
  const confirmar = useConfirmar();
  const hoy = new Date();
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [nota, setNota] = useState("");
  const [aviso, setAviso] = useState<Aviso>(null);

  const agregar = async () => {
    const fallo = await anotar({ anio, mes, nota: nota.trim() || undefined });
    if (fallo) return setAviso({ tipo: "error", texto: fallo });
    setNota("");
    setAviso({ tipo: "success", texto: `${nombreDeParada({ anio, mes })} quedó anotado como parada de planta.` });
  };

  const borrar = async (id: string, nombre: string) => {
    const ok = await confirmar({
      titulo: "Quitar parada de planta",
      mensaje: `${nombre} dejará de ser mes de parada: sus equipos de «Parada de planta» ya no se exigirán ese mes. Se puede volver a anotar.`,
      textoConfirmar: "Quitar parada",
      peligro: true,
    });
    if (!ok) return;
    const fallo = await quitar(id);
    setAviso(fallo ? { tipo: "error", texto: fallo } : { tipo: "success", texto: `Se quitó ${nombre}.` });
  };

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        La parada es de <strong>toda la planta</strong> y se anota por mes. En un mes de parada, los equipos en estado
        «Parada de planta» se inspeccionan sin excepción y la Carpeta virtual los cuenta como pendientes. Los demás
        meses quedan reservados: no se ofrecen para inspeccionar ni cuentan como faltantes.
      </Alert>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
          Anotar una parada
        </Typography>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "flex-start" }}>
          <TextField
            select
            size="small"
            label="Año"
            value={anio}
            onChange={(e) => setAnio(Number(e.target.value))}
            sx={{ minWidth: 120 }}
          >
            {añosParaAnotar(hoy).map((a) => (
              <MenuItem key={a} value={a}>
                {a}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Mes"
            value={mes}
            onChange={(e) => setMes(Number(e.target.value))}
            sx={{ minWidth: 160 }}
          >
            {NOMBRES_MES.map((nombre, i) => (
              <MenuItem key={nombre} value={i + 1}>
                {nombre}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            label="Nota (opcional)"
            placeholder="Parada general de planta"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            inputProps={{ maxLength: 200 }}
            sx={{ flex: 1, minWidth: 220 }}
          />
          <Button type="button" variant="contained" onClick={agregar} loading={guardando}>
            Anotar parada
          </Button>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <Skeleton variant="rounded" height={96} />
      ) : paradas.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5, color: "text.secondary" }}>
          <EventBusy sx={{ fontSize: 40, mb: 1, opacity: 0.6 }} />
          <Typography variant="body2">
            No hay paradas anotadas. Mientras no haya una, los equipos en «Parada de planta» no se inspeccionan.
          </Typography>
        </Box>
      ) : (
        paradasPorAño(paradas).map((grupo) => (
          <Box key={grupo.anio} sx={{ mb: 3 }}>
            <Typography variant="overline" color="text.secondary" fontWeight={700}>
              {grupo.anio}
            </Typography>
            <Paper variant="outlined" sx={{ borderRadius: 2 }}>
              {grupo.paradas.map((p, i) => {
                const nombre = nombreDeParada(p);
                return (
                  <Box
                    key={p._id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      px: 2,
                      py: 1.5,
                      borderTop: i === 0 ? "none" : "1px solid",
                      borderColor: "divider",
                      opacity: yaPaso(p, hoy) ? 0.6 : 1,
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600}>
                        {nombre}
                      </Typography>
                      {p.nota && (
                        <Typography variant="caption" color="text.secondary">
                          {p.nota}
                        </Typography>
                      )}
                    </Box>
                    {esEsteMes(p, hoy) && <EstadoChip etiqueta="Este mes" color="warning" />}
                    {yaPaso(p, hoy) && <EstadoChip etiqueta="Pasada" color="default" />}
                    <Tooltip title={`Quitar ${nombre}`}>
                      <IconButton size="small" aria-label={`Quitar ${nombre}`} onClick={() => borrar(p._id, nombre)}>
                        <DeleteOutline fontSize="small" color="error" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                );
              })}
            </Paper>
          </Box>
        ))
      )}

      <FrecuenciaDeInspeccionCard />

      <Snackbar
        open={aviso !== null}
        autoHideDuration={5000}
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
