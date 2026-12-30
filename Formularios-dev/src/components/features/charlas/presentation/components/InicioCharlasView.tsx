"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Alert, Box, Paper, Skeleton, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { useInicio } from "../../application/hooks/useVistasDeCharlas";
import { usePuedeGestionarCharlas } from "../../application/hooks/usePuedeGestionarCharlas";
import {
  dadasDe,
  diaCorto,
  mesDeDia,
  mesYAnio,
  NOMBRE_TIPO,
  nombreDelMes,
  recomendaciones,
  type Pendiente,
  type TipoCharla,
  type VistaInicio,
} from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { TarjetaDeTipo } from "./TarjetaDeTipo";
import { ProgramadasDelMes } from "./ProgramadasDelMes";
import { EmpezarDialog, type CharlaPorEmpezar } from "./EmpezarDialog";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export function InicioCharlasView() {
  const gestiona = usePuedeGestionarCharlas();
  return (
    <MarcoCharlas
      titulo={<TextoEditable clave="pagina.charlas.titulo" />}
      acciones={() => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button component={Link} href="/dashboard/charlas/gestion" variant="outlined">
            Ver la gestión
          </Button>
          {gestiona && (
            <Button component={Link} href="/dashboard/charlas/configuracion" variant="outlined">
              Configurar
            </Button>
          )}
        </Box>
      )}
    >
      {(area) => <Contenido key={area} area={area} />}
    </MarcoCharlas>
  );
}

function Contenido({ area }: { area: string }) {
  const { datos, error, cargando, recargar } = useInicio(area);
  const [porEmpezar, setPorEmpezar] = useState<CharlaPorEmpezar | null>(null);

  if (cargando) return <Skeleton variant="rounded" height={420} />;
  if (!datos)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );

  const mes = mesDeDia(datos.dia);
  const sugeridas = recomendaciones(datos).slice(0, 4);
  const programadas = datos.programadas.filter((p) => p.dias.length === 0);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {datos.abiertas.map((l) => (
        <Alert
          key={l.id}
          severity="warning"
          action={
            <Button component={Link} href={`/dashboard/charlas/${l.id}`} variant="contained" size="small">
              Seguir
            </Button>
          }
        >
          <strong>{l.tema}</strong> quedó con la lista abierta ({diaCorto(l.dia)}). Ciérrela para que cuente.
        </Alert>
      ))}

      <Box>
        <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
          <TextoEditable clave="pagina.charlas-tipos.titulo" />
        </Typography>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
          }}
        >
          {(["pgr", "hsdms", "ambiente", "libre"] as const).map((tipo) => (
            <TarjetaTipo key={tipo} tipo={tipo} datos={datos} mes={mes.mes} />
          ))}
        </Box>
      </Box>

      {datos.pgr.length > 0 && (
        <Box>
          <Typography variant="h5" component="h2">
            <TextoEditable clave="pagina.charlas-recomendadas.titulo" />
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            <TextoEditable clave="pagina.charlas-recomendadas.detalle" />
          </Typography>
          <Paper sx={{ px: { xs: 2, sm: 3 } }}>
            {sugeridas.length === 0 ? (
              <Typography sx={{ py: 3 }}>
                <TextoEditable clave="pagina.charlas-recomendadas-listo.titulo" />
              </Typography>
            ) : (
              sugeridas.map((r, i) => (
                <Fila key={r.charlaId} primera={i === 0}>
                  <Typography fontWeight={700} sx={{ width: 130 }}>
                    {r.paraHoy ? "Hoy" : diaCorto(r.desde ?? datos.dia)}
                  </Typography>
                  <Box sx={{ flex: 1, minWidth: 220 }}>
                    <Typography fontWeight={700}>{r.titulo}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {r.vez}ª difusión. {r.motivo}
                    </Typography>
                  </Box>
                  <Button
                    type="button"
                    variant={r.paraHoy && i === 0 ? "contained" : "outlined"}
                    onClick={() => setPorEmpezar({ tipo: "pgr", charlaId: r.charlaId, tema: r.titulo, ...mes })}
                    sx={{ minWidth: 130, minHeight: 44 }}
                  >
                    Dar ahora
                  </Button>
                </Fila>
              ))
            )}
          </Paper>
        </Box>
      )}

      {programadas.length > 0 && (
        <ProgramadasDelMes
          mes={mes.mes}
          nota={<TextoEditable clave="pagina.charlas-programadas.detalle" />}
          conTipo
          programadas={programadas}
          onDar={({ tipo, charlaId, tema }) => setPorEmpezar({ tipo, charlaId, tema, ...mes })}
        />
      )}

      {datos.pendientes.length > 0 && (
        <Box>
          <Typography variant="h5" component="h2">
            <TextoEditable clave="pagina.charlas-atrasadas.titulo" />
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            <TextoEditable clave="pagina.charlas-atrasadas.detalle" />
          </Typography>
          <Paper sx={{ px: { xs: 2, sm: 3 } }}>
            {datos.pendientes.map((p, i) => (
              <Fila key={`${p.anio}-${p.mes}-${p.tipo}-${p.charlaId ?? p.tema ?? ""}`} primera={i === 0}>
                <Typography fontWeight={700} sx={{ width: 130 }}>
                  {nombreDelMes(p.mes)}
                </Typography>
                <Box sx={{ flex: 1, minWidth: 220 }}>
                  <Typography fontWeight={700}>{p.tema ?? NOMBRE_TIPO[p.tipo]}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {textoPendiente(p)}
                  </Typography>
                </Box>
                <Button
                  component={Link}
                  href={`/dashboard/charlas/${p.tipo}?anio=${p.anio}&mes=${p.mes}`}
                  variant="outlined"
                  aria-label={`Ver lo que faltó en ${mesYAnio(p)}`}
                  sx={{ minWidth: 130, minHeight: 44 }}
                >
                  Ver
                </Button>
              </Fila>
            ))}
          </Paper>
        </Box>
      )}

      {porEmpezar && <EmpezarDialog area={area} charla={porEmpezar} onCerrar={() => setPorEmpezar(null)} />}
    </Box>
  );
}

const textoPendiente = (p: Pendiente): string =>
  p.tipo === "pgr"
    ? p.cantidad === 1
      ? "Falta la 2ª difusión."
      : "Faltan las dos difusiones."
    : p.tema
      ? `${NOMBRE_TIPO[p.tipo]}. Estaba programada y no se dio.`
    : p.cantidad === 1
      ? "Faltó 1 charla."
      : `Faltaron ${p.cantidad} charlas.`;

function Fila({ primera, children }: { primera: boolean; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        flexWrap: "wrap",
        py: 2,
        borderTop: primera ? "none" : "1px solid",
        borderColor: "divider",
      }}
    >
      {children}
    </Box>
  );
}

function TarjetaTipo({ tipo, datos, mes }: { tipo: TipoCharla; datos: VistaInicio; mes: number }) {
  const { avance } = datos;
  const nombreMes = nombreDelMes(mes).toLowerCase();
  const [cifra, detalle] =
    tipo === "libre"
      ? [String(avance.libres), `registradas en ${nombreMes}, sin meta`]
      : avance[tipo].length === 0
        ? ["–", "sin metas este mes"]
        : [dadasDe(avance[tipo]), tipo === "pgr" ? `completas en ${nombreMes}` : `charlas dadas en ${nombreMes}`];
  return (
    <TarjetaDeTipo
      titulo={<TextoEditable clave={`charlas.${tipo}.titulo`} />}
      texto={<TextoEditable clave={`charlas.${tipo}.detalle`} />}
      cifra={cifra}
      detalle={detalle}
      principal={tipo === "pgr"}
      href={`/dashboard/charlas/${tipo}`}
    />
  );
}
