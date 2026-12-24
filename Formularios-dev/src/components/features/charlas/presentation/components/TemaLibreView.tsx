"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Alert, Box, Paper, Skeleton, TextField, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { useMes } from "../../application/hooks/useVistasDeCharlas";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { diaYMes, mesYAnio, yaEstaEnElPgr } from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { Contador } from "./Contador";
import { EmpezarDialog } from "./EmpezarDialog";

type TipoLibre = "ambiente" | "libre";

/**
 * Charlas cuyo tema escribe el facilitador. Medio ambiente tiene una cantidad
 * por mes; la libre no.
 */
export function TemaLibreView({ tipo }: { tipo: TipoLibre }) {
  const { mes } = useMesDeLaDireccion();
  return (
    <MarcoCharlas
      titulo={tipo === "ambiente" ? `Medio ambiente · ${mesYAnio(mes)}` : "Charla libre"}
      subtitulo={
        tipo === "libre" ? "Sin meta ni recomendaciones: deja constancia del tema y de quiénes estuvieron." : undefined
      }
      volverA="/dashboard/charlas"
    >
      {(area) => <Contenido key={area} area={area} tipo={tipo} />}
    </MarcoCharlas>
  );
}

function Contenido({ area, tipo }: { area: string; tipo: TipoLibre }) {
  const { mes, esElActual } = useMesDeLaDireccion();
  const { datos, error, cargando, recargar } = useMes(area, mes);
  const [tema, setTema] = useState("");
  const [notas, setNotas] = useState("");
  const [esOtro, setEsOtro] = useState(false);
  const [empezando, setEmpezando] = useState(false);

  if (cargando) return <Skeleton variant="rounded" height={360} />;
  if (!datos)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );

  const repetida = esOtro ? null : yaEstaEnElPgr(tema, datos.pgr);
  const anteriores = datos.otras.filter((o) => o.tipo === tipo);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {tipo === "ambiente" && (
        <Contador
          estados={datos.avance.ambiente}
          mes={mes.mes}
          nota="Usted decide el tema. Si da más de las pedidas, también quedan registradas."
        />
      )}
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 340px" }, alignItems: "start" }}>
        <Paper sx={{ p: { xs: 2, sm: 3 }, display: "flex", flexDirection: "column", gap: 2.5 }}>
          <Typography variant="h5" component="h2" id="tema-libre">
            {tipo === "ambiente" ? "¿De qué tema ambiental hablaron?" : "¿De qué conversaron?"}
          </Typography>
          <TextField
            value={tema}
            onChange={(e) => {
              setTema(e.target.value);
              setEsOtro(false);
            }}
            autoFocus
            fullWidth
            inputProps={{ maxLength: 300, "aria-labelledby": "tema-libre" }}
          />
          {repetida && (
            <Alert severity="warning">
              <strong>«{repetida.titulo}» ya está en las charlas del PGR.</strong> Si es la misma, regístrela ahí para que
              cuente y no quede dos veces.
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
                <Button component={Link} href="/dashboard/charlas/pgr" variant="contained">
                  Ir a la del PGR
                </Button>
                <Button type="button" onClick={() => setEsOtro(true)}>
                  Es otro tema, seguir
                </Button>
              </Box>
            </Alert>
          )}
          <TextField
            label="Notas (opcional)"
            placeholder="Acuerdos, dudas o lo que haya que recordar"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            multiline
            minRows={3}
            inputProps={{ maxLength: 1000 }}
          />
          <Button
            type="button"
            variant="contained"
            size="large"
            disabled={tema.trim() === ""}
            onClick={() => setEmpezando(true)}
          >
            Pasar a las firmas
          </Button>
        </Paper>

        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h6" component="h2">
            Ya hablados este mes
          </Typography>
          {anteriores.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Todavía ninguno.
            </Typography>
          ) : (
            anteriores.map((o) => (
              <Box
                key={o.id}
                sx={{ display: "flex", gap: 1.5, py: 1.25, borderTop: "1px solid", borderColor: "divider", mt: 1 }}
              >
                <Typography variant="body2" color="text.secondary">
                  {diaYMes(o.dia)}
                </Typography>
                <Typography variant="body2">{o.tema}</Typography>
              </Box>
            ))
          )}
        </Paper>
      </Box>
      {empezando && (
        <EmpezarDialog
          area={area}
          charla={{ tipo, tema: tema.trim(), notas: notas.trim() || undefined, ...mes, deOtroMes: !esElActual }}
          onCerrar={() => setEmpezando(false)}
        />
      )}
    </Box>
  );
}
