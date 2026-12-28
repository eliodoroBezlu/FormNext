"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  IconButton,
  LinearProgress,
  Link as Enlace,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { useMes } from "../../application/hooks/useVistasDeCharlas";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { usePuedeGestionarCharlas } from "../../application/hooks/usePuedeGestionarCharlas";
import { charlasDescargas } from "../../application/descargas";
import {
  cuantasFaltan,
  dadasDe,
  diaYMes,
  mesYAnio,
  moverMes,
  NOMBRE_TIPO,
  type CharlaDelPgr,
  type EstadoCharla,
  type Mes,
  type VistaMes,
} from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { CambiarVista } from "./CambiarVista";
import { TablaProgramadas } from "./TablaProgramadas";
import { BotonDescargar } from "@/components/ui/buttons/BotonDescargar";

/** Todas las charlas de un mes, por tipo. */
export function MesView() {
  const router = useRouter();
  const { mes } = useMesDeLaDireccion();
  const gestiona = usePuedeGestionarCharlas();
  const ir = (m: Mes) => router.push(`/dashboard/charlas/mes?anio=${m.anio}&mes=${m.mes}`);

  return (
    <MarcoCharlas
      volverA="/dashboard/charlas"
      titulo={
        <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
          <IconButton onClick={() => ir(moverMes(mes, -1))} aria-label="Mes anterior">
            <ChevronLeft />
          </IconButton>
          {mesYAnio(mes)}
          <IconButton onClick={() => ir(moverMes(mes, 1))} aria-label="Mes siguiente">
            <ChevronRight />
          </IconButton>
        </Box>
      }
      acciones={(area) => (
        <>
          <CambiarVista activa="mes" mes={mes} />
          {gestiona && (
            <Button
              component={Link}
              href={`/dashboard/charlas/configuracion?anio=${mes.anio}&mes=${mes.mes}`}
              variant="outlined"
            >
              Configurar
            </Button>
          )}
          <BotonDescargar texto="Exportar el mes" descargar={() => charlasDescargas.mes(area, mes)} />
        </>
      )}
    >
      {(area) => <Contenido area={area} mes={mes} />}
    </MarcoCharlas>
  );
}

function Contenido({ area, mes }: { area: string; mes: Mes }) {
  const { datos, error, cargando, recargar } = useMes(area, mes);
  if (cargando) return <Skeleton variant="rounded" height={480} />;
  if (!datos)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );
  const { avance } = datos;
  const total = datos.pgr.reduce((n, c) => n + c.total, 0);
  const alcanzados = datos.pgr.reduce((n, c) => n + Math.min(c.alcanzados, c.total), 0);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box
        sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" } }}
      >
        <Cifra
          titulo="PGR"
          cifra={avance.pgr.length ? dadasDe(avance.pgr) : "–"}
          nota={
            avance.pgr.length
              ? `completas · llegaron al ${total ? Math.round((alcanzados / total) * 100) : 0} % del personal`
              : "sin charlas configuradas"
          }
        />
        <CifraPorNumero titulo="HSDMS" estados={avance.hsdms} />
        <CifraPorNumero titulo="Medio ambiente" estados={avance.ambiente} />
        <Cifra titulo="Libres" cifra={String(avance.libres)} nota="registradas, sin meta" />
      </Box>

      {datos.abiertas.length > 0 && (
        <Alert severity="warning">
          {datos.abiertas.length === 1
            ? "Hay una lista abierta que todavía no cuenta: "
            : `Hay ${datos.abiertas.length} listas abiertas que todavía no cuentan: `}
          {datos.abiertas.map((l, i) => (
            <React.Fragment key={l.id}>
              {i > 0 && ", "}
              <Enlace component={Link} href={`/dashboard/charlas/${l.id}`} color="inherit">
                {l.tema}
              </Enlace>
            </React.Fragment>
          ))}
        </Alert>
      )}

      {datos.pgr.length > 0 && <TablaPgr charlas={datos.pgr} />}
      {datos.programadas.length > 0 && <TablaProgramadas programadas={datos.programadas} />}
      <TablaOtras otras={datos.otras} />
    </Box>
  );
}

function CifraPorNumero({ titulo, estados }: { titulo: string; estados: readonly EstadoCharla[] }) {
  const faltan = cuantasFaltan(estados);
  return (
    <Cifra
      titulo={titulo}
      cifra={estados.length ? dadasDe(estados) : "–"}
      nota={!estados.length ? "sin cantidad configurada" : faltan ? `charlas dadas · faltan ${faltan}` : "completo"}
    />
  );
}

function Cifra({ titulo, cifra, nota }: { titulo: string; cifra: string; nota: string }) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography fontWeight={700}>{titulo}</Typography>
      <Typography variant="h3" component="p" fontWeight={800}>
        {cifra}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {nota}
      </Typography>
    </Paper>
  );
}

const Encabezado = ({ columnas }: { columnas: string[] }) => (
  <TableHead sx={{ bgcolor: "background.default" }}>
    <TableRow>
      {columnas.map((c) => (
        <TableCell key={c} sx={{ fontWeight: 700 }}>
          {c}
        </TableCell>
      ))}
    </TableRow>
  </TableHead>
);

function TablaPgr({ charlas }: { charlas: CharlaDelPgr[] }) {
  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
        Charlas del PGR: a cuántos llegó cada una
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <Encabezado columnas={["Charla", "Grupo", "Alcance", "1ª difusión", "2ª difusión", "De otras empresas"]} />
          <TableBody>
            {charlas.map((c) => (
              <TableRow key={c.charlaId}>
                <TableCell sx={{ fontWeight: 600 }}>{c.titulo}</TableCell>
                <TableCell>
                  {c.grupo} ({c.total})
                </TableCell>
                <TableCell sx={{ minWidth: 200 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      color="success"
                      value={c.total ? Math.min(100, (c.alcanzados / c.total) * 100) : 0}
                      aria-label={`Llegó a ${c.alcanzados} de ${c.total}`}
                      sx={{ flex: 1, height: 8, borderRadius: "8px" }}
                    />
                    <Typography variant="body2" fontWeight={700} noWrap>
                      {c.alcanzados} de {c.total}
                    </Typography>
                  </Box>
                </TableCell>
                {[0, 1].map((i) => (
                  <TableCell key={i}>
                    {c.difusiones[i] ? (
                      <Enlace component={Link} href={`/dashboard/charlas/${c.difusiones[i].id}`}>
                        {diaYMes(c.difusiones[i].dia)}
                      </Enlace>
                    ) : (
                      <Typography variant="body2" color="warning.main" fontWeight={600}>
                        Falta
                      </Typography>
                    )}
                  </TableCell>
                ))}
                <TableCell>{c.otrasEmpresas}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Una charla queda completa con sus dos difusiones. En el alcance suma cualquiera de MSC, aunque sea de otra área, y
        cada persona una sola vez aunque haya firmado las dos.
      </Typography>
    </Box>
  );
}

function TablaOtras({ otras }: { otras: VistaMes["otras"] }) {
  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
        Las demás charlas del mes
      </Typography>
      {otras.length === 0 ? (
        <Typography color="text.secondary">Todavía no hay charlas de HSDMS, medio ambiente ni libres.</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <Encabezado columnas={["Fecha", "Tipo", "Tema", "Organizador", "Firmas", "Lista"]} />
            <TableBody>
              {otras.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>{diaYMes(o.dia)}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{NOMBRE_TIPO[o.tipo]}</TableCell>
                  <TableCell>{o.tema}</TableCell>
                  <TableCell>{o.organizador}</TableCell>
                  <TableCell>{o.firmas}</TableCell>
                  <TableCell>
                    <Enlace component={Link} href={`/dashboard/charlas/${o.id}`} aria-label={`Abrir la lista de ${o.tema}`}>
                      Abrir
                    </Enlace>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
