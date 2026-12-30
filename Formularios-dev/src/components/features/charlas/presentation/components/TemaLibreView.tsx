"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Alert, Box, Paper, Skeleton, TextField, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { useMes } from "../../application/hooks/useVistasDeCharlas";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { diaYMes, yaEstaEnElPgr } from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { AvisoMesFuturo, TituloDelMes } from "./TituloDelMes";
import { Contador } from "./Contador";
import { EmpezarDialog } from "./EmpezarDialog";
import { ProgramadasDelMes } from "./ProgramadasDelMes";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

type TipoLibre = "ambiente" | "libre";

/**
 * Charlas cuyo tema escribe el facilitador. Medio ambiente tiene una cantidad
 * por mes; la libre no.
 */
export function TemaLibreView({ tipo }: { tipo: TipoLibre }) {
  return (
    <MarcoCharlas
      titulo={tipo === "ambiente" ? <TituloDelMes texto={<TextoEditable clave="pagina.charlas-ambiente.titulo" />} /> : <TextoEditable clave="pagina.charlas-libre.titulo" />}
      subtitulo={
        tipo === "libre" ? (
          <TextoEditable clave="pagina.charlas-libre.detalle" />
        ) : undefined
      }
      volverA="/dashboard/charlas"
    >
      {(area) => <Contenido key={area} area={area} tipo={tipo} />}
    </MarcoCharlas>
  );
}

function Contenido({ area, tipo }: { area: string; tipo: TipoLibre }) {
  const { mes, esElActual, esFuturo } = useMesDeLaDireccion();
  const { datos, error, cargando, recargar } = useMes(area, mes);
  const [tema, setTema] = useState("");
  const [notas, setNotas] = useState("");
  const [esOtro, setEsOtro] = useState(false);
  /** El tema con el que se pasa a las firmas: el escrito, uno programado o uno que se repite. */
  const [porEmpezar, setPorEmpezar] = useState<string | null>(null);

  if (cargando) return <Skeleton variant="rounded" height={360} />;
  if (!datos)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );

  const repetida = esOtro ? null : yaEstaEnElPgr(tema, datos.pgr);
  const anteriores = datos.otras.filter((o) => o.tipo === tipo);
  const programadas = tipo === "ambiente" ? datos.programadas.filter((p) => p.tipo === "ambiente") : [];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {tipo === "ambiente" && (
        <Contador
          estados={datos.avance.ambiente}
          mes={mes.mes}
          nota="El mismo tema se puede repetir. Si da más de las pedidas, también quedan registradas."
        />
      )}
      {programadas.length > 0 && (
        <ProgramadasDelMes
          mes={mes.mes}
          programadas={programadas}
          onDar={esFuturo ? undefined : (p) => setPorEmpezar(p.tema)}
        />
      )}
      {esFuturo ? (
        <AvisoMesFuturo mes={mes} />
      ) : (
        <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 340px" }, alignItems: "start" }}>
          <Paper sx={{ p: { xs: 2, sm: 3 }, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Typography variant="h5" component="h2" id="tema-libre">
              {tipo === "libre"
                ? <TextoEditable clave="pagina.charlas-libre-tema.titulo" />
                : programadas.length > 0
                  ? <TextoEditable clave="pagina.charlas-ambiente-otro.titulo" />
                  : <TextoEditable clave="pagina.charlas-ambiente-tema.titulo" />}
            </Typography>
            <TextField
              value={tema}
              onChange={(e) => {
                setTema(e.target.value);
                setEsOtro(false);
              }}
              autoFocus={programadas.length === 0}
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
              onClick={() => setPorEmpezar(tema.trim())}
            >
              Pasar a las firmas
            </Button>
          </Paper>

          <Paper sx={{ p: 2.5 }}>
            <Typography variant="h6" component="h2">
              <TextoEditable clave="pagina.charlas-hablados.titulo" />
            </Typography>
            {anteriores.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Todavía ninguno.
              </Typography>
            ) : (
              anteriores.map((o) => (
                <Box
                  key={o.id}
                  sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1.25, borderTop: "1px solid", borderColor: "divider", mt: 1 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {diaYMes(o.dia)}
                  </Typography>
                  <Typography variant="body2" sx={{ flex: 1 }}>
                    {o.tema}
                  </Typography>
                  <Button
                    type="button"
                    size="small"
                    onClick={() => setPorEmpezar(o.tema)}
                    aria-label={`Repetir: ${o.tema}`}
                  >
                    Repetir
                  </Button>
                </Box>
              ))
            )}
          </Paper>
        </Box>
      )}
      {porEmpezar && (
        <EmpezarDialog
          area={area}
          charla={{ tipo, tema: porEmpezar, notas: notas.trim() || undefined, ...mes, deOtroMes: !esElActual }}
          onCerrar={() => setPorEmpezar(null)}
        />
      )}
    </Box>
  );
}
