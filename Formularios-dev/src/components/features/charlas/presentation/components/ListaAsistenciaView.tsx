"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Container,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add, ArrowBack, DeleteOutline, Download } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useListaDeAsistencia } from "../../application/hooks/useListaDeAsistencia";
import { usePuedeAnularListas } from "../../application/hooks/usePuedeGestionarCharlas";
import { diaYMes, horaEnBolivia, NOMBRE_TIPO, type Difusion, type FirmaEnLista } from "../../domain/models/charla";
import { FirmarDialog } from "./FirmarDialog";
import { CerrarListaDialog } from "./CerrarListaDialog";
import { MotivoDialog } from "./MotivoDialog";

type Abierto = "firmar" | "cerrar" | "anular" | { quitar: FirmaEnLista } | null;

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

  const { difusion, asistencias } = lista.lista;
  const estaAbierta = difusion.estado === "abierta";
  const esPgr = difusion.tipo === "pgr";
  const cuentan = asistencias.filter((a) => a.cuenta).length;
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
        {esPgr && (
          <Dato nombre="Del grupo firmaron" valor={`${cuentan} de ${difusion.grupo.length} · ${difusion.grupoNombre}`} />
        )}
        {lista.urlDelQr && <Qr url={lista.urlDelQr()} />}
      </Paper>

      {estaAbierta && (
        <Button
          type="button"
          variant="contained"
          size="large"
          startIcon={<Add />}
          onClick={() => setAbierto("firmar")}
          sx={{ py: 2, fontSize: "1.1rem" }}
        >
          Firmar: escriba su carnet o su nombre
        </Button>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ bgcolor: "background.default" }}>
            <TableRow>
              {["N°", "Nombre", "Empresa", "C.I.", "Gerencia / Depto.", "Cargo", "Firma"].map((t) => (
                <TableCell key={t} sx={{ fontWeight: 700 }}>
                  {t}
                </TableCell>
              ))}
              {esPgr && <TableCell sx={{ fontWeight: 700 }}>¿Cuenta?</TableCell>}
              {estaAbierta && <TableCell />}
            </TableRow>
          </TableHead>
          <TableBody>
            {asistencias.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} sx={{ py: 5, textAlign: "center", color: "text.secondary" }}>
                  Todavía no firmó nadie.
                </TableCell>
              </TableRow>
            )}
            {asistencias.map((a, i) => (
              <TableRow key={a._id}>
                <TableCell>{i + 1}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{a.nombre}</TableCell>
                <TableCell>{a.empresa}</TableCell>
                <TableCell>{a.ci}</TableCell>
                <TableCell>{a.gerencia}</TableCell>
                <TableCell>{a.cargo}</TableCell>
                <TableCell>
                  <Box
                    component="img"
                    src={a.firma.imagen}
                    alt={`Firma de ${a.nombre}`}
                    sx={{ width: 100, height: 34, objectFit: "contain", bgcolor: "#fff", borderRadius: "6px", display: "block" }}
                  />
                </TableCell>
                {esPgr && (
                  <TableCell>
                    <EstadoChip etiqueta={a.cuenta ? "Cuenta" : "No cuenta"} color={a.cuenta ? "success" : "default"} />
                  </TableCell>
                )}
                {estaAbierta && (
                  <TableCell padding="checkbox">
                    <Tooltip title={`Quitar la firma de ${a.nombre}`}>
                      <IconButton onClick={() => setAbierto({ quitar: a })} aria-label={`Quitar la firma de ${a.nombre}`}>
                        <DeleteOutline />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {abierto === "firmar" && (
        <FirmarDialog
          difusion={difusion}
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
      {abierto !== null && typeof abierto === "object" && (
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

function Qr({ url }: { url: string }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Box component="img" src={url} alt="QR para ver la charla" sx={{ width: 104, height: 104, borderRadius: "8px" }} />
      <Typography variant="body2" color="text.secondary" sx={{ width: 150 }}>
        <strong>Ver la charla.</strong> El QR abre el material. No registra asistencia.
      </Typography>
    </Box>
  );
}
