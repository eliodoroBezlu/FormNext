"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, Box, Card, CardActionArea, IconButton, Skeleton, Typography } from "@mui/material";
import { Check, ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { useGestion } from "../../application/hooks/useVistasDeCharlas";
import { charlasDescargas } from "../../application/descargas";
import {
  hoyEnBolivia,
  mesDeDia,
  nombreDelMes,
  resumenDelMes,
  type AvanceMes,
  type EstadoCharla,
} from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { CambiarVista } from "./CambiarVista";
import { BotonDescargar } from "@/components/ui/buttons/BotonDescargar";

/** Los 12 meses en tarjetas: cada casilla es una charla. */
export function GestionView() {
  const router = useRouter();
  const hoy = mesDeDia(hoyEnBolivia());
  const pedido = Number(useSearchParams().get("anio"));
  const anio = Number.isInteger(pedido) && pedido >= 2020 && pedido <= 2100 ? pedido : hoy.anio;
  const ir = (a: number) => router.push(`/dashboard/charlas/gestion?anio=${a}`);

  return (
    <MarcoCharlas
      volverA="/dashboard/charlas"
      titulo={
        <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
          <IconButton onClick={() => ir(anio - 1)} aria-label="Gestión anterior">
            <ChevronLeft />
          </IconButton>
          Gestión {anio}
          <IconButton onClick={() => ir(anio + 1)} aria-label="Gestión siguiente">
            <ChevronRight />
          </IconButton>
        </Box>
      }
      acciones={(area) => (
        <>
          <CambiarVista activa="gestion" mes={{ anio, mes: anio === hoy.anio ? hoy.mes : 1 }} />
          <BotonDescargar texto="Exportar la gestión" descargar={() => charlasDescargas.gestion(area, anio)} />
        </>
      )}
    >
      {(area) => <Contenido area={area} anio={anio} />}
    </MarcoCharlas>
  );
}

function Contenido({ area, anio }: { area: string; anio: number }) {
  const { datos, error, cargando, recargar } = useGestion(area, anio);
  if (cargando) return <Skeleton variant="rounded" height={560} />;
  if (!datos)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );
  const { dadas, debian } = datos.resumen;
  return (
    <>
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", alignItems: "center", mb: 2 }}>
        {debian > 0 && (
          <Typography fontWeight={700}>
            {dadas === debian
              ? "Todo al día en los meses terminados."
              : `Se dieron ${dadas} de ${debian} en los meses terminados.`}
          </Typography>
        )}
        {LEYENDA.map(([estado, texto]) => (
          <Box key={estado} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Casilla estado={estado} chica />
            <Typography variant="body2" color="text.secondary">
              {texto}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", xl: "repeat(4, 1fr)" },
        }}
      >
        {datos.meses.map((m) => (
          <TarjetaMes key={m.mes} avance={m} />
        ))}
      </Box>
    </>
  );
}

const LEYENDA: [EstadoCharla, string][] = [
  ["dada", "Charla dada"],
  ["atrasada", "Dada con atraso"],
  ["falta", "No se dio"],
  ["pendiente", "Por dar"],
];

const TONO = { bien: "success.main", mal: "warning.main", neutro: "text.secondary" } as const;

function TarjetaMes({ avance }: { avance: AvanceMes }) {
  const resumen = resumenDelMes(avance);
  const futuro = avance.situacion === "por-venir";
  const filas = [
    ["PGR", avance.pgr],
    ["HSDMS", avance.hsdms],
    ["Medio ambiente", avance.ambiente],
  ] as const;
  return (
    <Card
      sx={{
        border: "2px solid",
        borderColor: resumen.tono === "mal" ? "warning.main" : "transparent",
        bgcolor: futuro ? "action.hover" : "background.paper",
        boxShadow: futuro ? "none" : undefined,
      }}
    >
      <CardActionArea
        component={Link}
        href={`/dashboard/charlas/mes?anio=${avance.anio}&mes=${avance.mes}`}
        sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 1.25 }}
      >
        <Box sx={{ display: "flex", alignItems: "baseline" }}>
          <Typography variant="h5" component="h2" sx={{ flex: 1 }}>
            {nombreDelMes(avance.mes)}
          </Typography>
          <Typography variant="body2" fontWeight={700} color={TONO[resumen.tono]}>
            {resumen.texto}
          </Typography>
        </Box>
        {filas.map(([nombre, estados]) => (
          <Box key={nombre} sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", minHeight: 30 }}>
            <Typography variant="body2" color="text.secondary" sx={{ width: 112 }}>
              {nombre}
            </Typography>
            {estados.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                —
              </Typography>
            ) : (
              estados.map((e, i) => <Casilla key={i} estado={e} />)
            )}
          </Box>
        ))}
        <Typography variant="body2" color="text.secondary" sx={{ mt: "auto" }}>
          Libres: {avance.libres}
        </Typography>
      </CardActionArea>
    </Card>
  );
}

const LECTURA: Record<EstadoCharla, string> = {
  dada: "Dada",
  atrasada: "Dada con atraso",
  falta: "No se dio",
  pendiente: "Por dar",
  "por-venir": "Por venir",
};

/** Una charla. El color nunca va solo: lo acompañan el visto, el «!» o el borde. */
function Casilla({ estado, chica = false }: { estado: EstadoCharla; chica?: boolean }) {
  const lado = chica ? 24 : 30;
  const estilo = {
    dada: { bgcolor: "success.main", color: "success.contrastText", border: "none" },
    atrasada: { bgcolor: "transparent", color: "success.main", border: "2px solid", borderColor: "success.main" },
    falta: { bgcolor: "warning.main", color: "warning.contrastText", border: "none" },
    pendiente: { border: "2px dashed", borderColor: "secondary.main" },
    "por-venir": { border: "2px dashed", borderColor: "divider" },
  }[estado];
  return (
    <Box
      role="img"
      aria-label={LECTURA[estado]}
      title={LECTURA[estado]}
      sx={{
        width: lado,
        height: lado,
        borderRadius: "7px",
        display: "grid",
        placeItems: "center",
        fontWeight: 800,
        ...estilo,
      }}
    >
      {(estado === "dada" || estado === "atrasada") && <Check sx={{ fontSize: chica ? 16 : 20 }} />}
      {estado === "falta" && "!"}
    </Box>
  );
}
