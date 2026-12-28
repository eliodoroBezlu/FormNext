"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button as MuiButton,
  Container,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Typography,
} from "@mui/material";
import { ArrowBack, Download, OpenInNew, PersonAdd } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useListaDeAsistencia } from "../../application/hooks/useListaDeAsistencia";
import { usePuedeAnularListas } from "../../application/hooks/usePuedeGestionarCharlas";
import {
  diaYMes,
  filasDeLaLista,
  horaEnBolivia,
  NOMBRE_TIPO,
  type Difusion,
  type FirmaEnLista,
  type Persona,
} from "../../domain/models/charla";
import { FirmarDialog } from "./FirmarDialog";
import { CerrarListaDialog } from "./CerrarListaDialog";
import { MotivoDialog } from "./MotivoDialog";
import { TablaDeAsistencia } from "./TablaDeAsistencia";

type Abierto = "cerrar" | "anular" | { firmar: Persona | null } | { quitar: FirmaEnLista } | null;

/** La lista de asistencia 1.01.P02.F03 en la tablet. */
export function ListaAsistenciaView({ id }: { id: string }) {
  const lista = useListaDeAsistencia(id);
  const tieneAutoridad = usePuedeAnularListas();
  const [abierto, setAbierto] = useState<Abierto>(null);
  const [aviso, setAviso] = useState<{ tipo: "success" | "error"; texto: string } | null>(null);
  const [descargando, setDescargando] = useState<"excel" | "pdf" | null>(null);

  if (lista.cargando)
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Skeleton variant="rounded" height={480} />
      </Container>
    );
  if (!lista.lista)
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Alert severity="error" action={<Button onClick={lista.recargar}>Reintentar</Button>}>
          {lista.error}
        </Alert>
      </Container>
    );

  const { difusion, asistencias, personal } = lista.lista;
  const estaAbierta = difusion.estado === "abierta";
  const filas = filasDeLaLista(personal, asistencias);
  const firmaron = personal.filter((p) => asistencias.some((a) => a.persona === p.persona)).length;
  const deAfuera = asistencias.length - firmaron;
  // Vacía, la descarta quien la abrió por error; con firmas, un supervisor.
  const puedeAnular = difusion.estado !== "anulada" && (tieneAutoridad || (estaAbierta && asistencias.length === 0));

  const descargar = async (formato: "excel" | "pdf") => {
    setDescargando(formato);
    const fallo = await lista.descargar(formato);
    setDescargando(null);
    if (fallo) setAviso({ tipo: "error", texto: fallo });
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 }, display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
        <IconButton component={Link} href="/dashboard/charlas" aria-label="Volver a charlas" sx={{ width: 44, height: 44 }}>
          <ArrowBack />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography variant="h4" component="h1">
            {difusion.tema}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Lista de asistencia 1.01.P02.F03 · {NOMBRE_TIPO[difusion.tipo]}
            {difusion.vez ? ` · ${difusion.vez}ª difusión` : ""}
          </Typography>
        </Box>
        <ChipDeEstado difusion={difusion} />
        {difusion.estado === "cerrada" &&
          (["excel", "pdf"] as const).map((f) => (
            <Button
              key={f}
              type="button"
              variant="outlined"
              startIcon={<Download />}
              loading={descargando === f}
              onClick={() => descargar(f)}
            >
              {f === "excel" ? "Excel" : "PDF"}
            </Button>
          ))}
        {puedeAnular && (
          <Button type="button" color="error" onClick={() => setAbierto("anular")}>
            Anular
          </Button>
        )}
        {estaAbierta && (
          <Button
            type="button"
            variant="outlined"
            disabled={asistencias.length === 0}
            onClick={() => setAbierto("cerrar")}
          >
            Cerrar la lista
          </Button>
        )}
      </Box>

      {difusion.estado === "anulada" && (
        <Alert severity="error">Esta lista está anulada y no cuenta. Motivo: {difusion.motivoAnulacion}</Alert>
      )}

      <Paper sx={{ p: 2.5, display: "flex", gap: 3, flexWrap: "wrap", alignItems: "center" }}>
        <Dato
          nombre="Fecha y horario"
          valor={`${diaYMes(difusion.dia)}/${difusion.dia.slice(0, 4)} · ${horaEnBolivia(difusion.inicio)}${difusion.fin ? ` a ${horaEnBolivia(difusion.fin)}` : ""}`}
        />
        <Dato nombre="Lugar" valor={difusion.lugar} />
        <Dato nombre="Organizador" valor={difusion.organizador} />
        {personal.length > 0 ? (
          <Dato nombre="Firmaron" valor={`${firmaron} de ${personal.length}${deAfuera > 0 ? ` y ${deAfuera} de afuera` : ""}`} />
        ) : (
          <Dato nombre="Firmaron" valor={String(asistencias.length)} />
        )}
        {lista.urlDelMaterial && (
          <MuiButton
            href={lista.urlDelMaterial}
            target="_blank"
            rel="noopener"
            variant="outlined"
            size="large"
            startIcon={<OpenInNew />}
          >
            Ver la charla
          </MuiButton>
        )}
      </Paper>

      <TablaDeAsistencia
        filas={filas}
        abierta={estaAbierta}
        onFirmar={(persona) => setAbierto({ firmar: persona })}
        onQuitar={(firma) => setAbierto({ quitar: firma })}
      />

      {estaAbierta && (
        <Button
          type="button"
          variant="outlined"
          size="large"
          startIcon={<PersonAdd />}
          onClick={() => setAbierto({ firmar: null })}
          sx={{ py: 1.75, bgcolor: "background.paper" }}
        >
          Firmar alguien que no está en la lista
        </Button>
      )}

      {abierto !== null && typeof abierto === "object" && "firmar" in abierto && (
        <FirmarDialog
          difusion={difusion}
          persona={abierto.firmar ?? undefined}
          yaFirmaron={new Set(asistencias.map((a) => a.persona))}
          ocupado={lista.ocupado}
          onFirmar={async (datos) => {
            const fallo = await lista.firmar(datos);
            if (!fallo) setAviso({ tipo: "success", texto: "Firma registrada." });
            return fallo;
          }}
          onCerrar={() => setAbierto(null)}
        />
      )}
      {abierto === "cerrar" && (
        <CerrarListaDialog
          lista={lista.lista}
          ocupado={lista.ocupado}
          onCerrarLista={async (cierre) => {
            const fallo = await lista.cerrar(cierre);
            if (!fallo) {
              setAbierto(null);
              setAviso({ tipo: "success", texto: "Lista cerrada. Ya se puede descargar." });
            }
            return fallo;
          }}
          onCancelar={() => setAbierto(null)}
        />
      )}
      {abierto === "anular" && (
        <MotivoDialog
          titulo="Anular la lista"
          explicacion="La charla deja de contar. La lista no se borra: queda guardada con el motivo."
          textoConfirmar="Anular la lista"
          ocupado={lista.ocupado}
          onConfirmar={async (motivo) => {
            const fallo = await lista.anular(motivo);
            if (!fallo) setAbierto(null);
            return fallo;
          }}
          onCancelar={() => setAbierto(null)}
        />
      )}
      {abierto !== null && typeof abierto === "object" && "quitar" in abierto && (
        <MotivoDialog
          titulo={`Quitar la firma de ${abierto.quitar.nombre}`}
          explicacion="Sale de la lista y queda anotado quién la quitó y por qué. Después puede volver a firmar."
          textoConfirmar="Quitar la firma"
          ocupado={lista.ocupado}
          onConfirmar={async (motivo) => {
            const fallo = await lista.quitar(abierto.quitar._id, motivo);
            if (!fallo) setAbierto(null);
            return fallo;
          }}
          onCancelar={() => setAbierto(null)}
        />
      )}
      <Snackbar
        open={aviso !== null}
        autoHideDuration={4000}
        onClose={() => setAviso(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {aviso ? (
          <Alert severity={aviso.tipo} variant="filled" onClose={() => setAviso(null)}>
            {aviso.texto}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Container>
  );
}

function ChipDeEstado({ difusion }: { difusion: Difusion }) {
  const estado = { abierta: ["Abierta", "warning"], cerrada: ["Cerrada", "success"], anulada: ["Anulada", "error"] } as const;
  const [etiqueta, color] = estado[difusion.estado];
  return <EstadoChip etiqueta={etiqueta} color={color} size="medium" />;
}

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <Box sx={{ flex: 1, minWidth: 170 }}>
      <Typography variant="body2" color="text.secondary">
        {nombre}
      </Typography>
      <Typography fontWeight={600}>{valor}</Typography>
    </Box>
  );
}
