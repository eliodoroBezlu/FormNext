"use client";

import React, { useRef, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Card,
  CardActionArea,
  Dialog,
  IconButton,
  LinearProgress,
  Paper,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useBuscarPersonas } from "../../application/hooks/useBuscarPersonas";
import { useUltimaFirma } from "../../application/hooks/useVistasDeCharlas";
import type { DatosContratista, Difusion, Persona } from "../../domain/models/charla";
import { PadFirma, type PadFirmaRef } from "./PadFirma";

interface FirmarDialogProps {
  difusion: Difusion;
  /** Las que ya firmaron, para avisar antes de que firmen otra vez. */
  yaFirmaron: ReadonlySet<string>;
  ocupado: boolean;
  onFirmar: (datos: { persona?: string; contratista?: DatosContratista; firma: string }) => Promise<string | null>;
  onCerrar: () => void;
}

const VACIO: DatosContratista = { ci: "", nombre: "", empresa: "", gerencia: "", cargo: "" };

/** Una persona busca su nombre, revisa sus datos y firma. */
export function FirmarDialog({ difusion, yaFirmaron, ocupado, onFirmar, onCerrar }: FirmarDialogProps) {
  const [texto, setTexto] = useState("");
  const [elegida, setElegida] = useState<Persona | null>(null);
  const [contratista, setContratista] = useState<DatosContratista | null>(null);
  const [hayFirma, setHayFirma] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pad = useRef<PadFirmaRef>(null);
  const { personas, buscando, sinResultados, error: errorBusqueda } = useBuscarPersonas(texto);

  const elegir = (p: Persona) => {
    setElegida(p);
    setContratista(null);
    setHayFirma(false);
    setError(null);
  };
  const registrar = (datos: DatosContratista) => {
    setContratista(datos);
    setElegida(null);
    setHayFirma(false);
    setError(null);
  };

  const datosCompletos =
    contratista === null
      ? elegida !== null && !yaFirmaron.has(elegida.persona)
      : [contratista.ci, contratista.nombre, contratista.empresa, contratista.cargo].every((v) => v.trim() !== "");

  const firmar = async () => {
    const firma = pad.current?.leer();
    if (!firma) return setError("Falta la firma.");
    const fallo = await onFirmar(contratista ? { contratista, firma } : { persona: elegida?.persona, firma });
    if (fallo) return setError(fallo);
    onCerrar();
  };

  return (
    <Dialog open fullScreen onClose={ocupado ? undefined : onCerrar} aria-labelledby="titulo-firmar">
      <AppBar position="sticky">
        <Toolbar sx={{ gap: 1 }}>
          <IconButton edge="start" color="inherit" onClick={onCerrar} disabled={ocupado} aria-label="Volver a la lista">
            <Close />
          </IconButton>
          <Typography id="titulo-firmar" variant="h6" component="h1" noWrap>
            Firmar · {difusion.tema}
          </Typography>
        </Toolbar>
      </AppBar>
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "400px 1fr" },
          alignItems: "start",
          bgcolor: "background.default",
          minHeight: "100%",
        }}
      >
        <Paper sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
          <TextField
            label="Escriba su carnet o su nombre"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            autoFocus
            autoComplete="off"
            slotProps={{ htmlInput: { style: { fontSize: 22 } } }}
          />
          <Box sx={{ height: 4 }}>{buscando && <LinearProgress />}</Box>
          {errorBusqueda && <Alert severity="error">{errorBusqueda}</Alert>}
          {personas.map((p) => (
            <Card key={p.persona} variant="outlined" sx={{ boxShadow: "none" }}>
              <CardActionArea
                onClick={() => elegir(p)}
                aria-pressed={elegida?.persona === p.persona}
                sx={{
                  p: 1.75,
                  borderRadius: "inherit",
                  bgcolor: elegida?.persona === p.persona ? "action.selected" : undefined,
                }}
              >
                <Typography fontWeight={700}>{p.nombre}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {[p.ci, p.empresa, p.cargo].filter(Boolean).join(" · ")}
                </Typography>
              </CardActionArea>
            </Card>
          ))}
          {sinResultados && <Typography color="text.secondary">No aparece nadie con «{texto.trim()}».</Typography>}
          <Button
            type="button"
            variant="outlined"
            onClick={() => registrar({ ...VACIO, ci: /^\d[\d\s.]*[a-z]{0,2}$/i.test(texto.trim()) ? texto.trim() : "" })}
          >
            No aparezco: registrarme
          </Button>
        </Paper>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          {elegida && !contratista && (
            <DatosDePersona
              persona={elegida}
              difusion={difusion}
              yaFirmo={yaFirmaron.has(elegida.persona)}
              onCorregir={
                elegida.persona.startsWith("c:")
                  ? () =>
                      registrar({
                        ci: elegida.ci,
                        nombre: elegida.nombre,
                        empresa: elegida.empresa,
                        gerencia: elegida.gerencia,
                        cargo: elegida.cargo,
                      })
                  : undefined
              }
            />
          )}
          {contratista && <FormularioContratista datos={contratista} onCambio={setContratista} />}
          {!elegida && !contratista && (
            <Paper sx={{ p: 4, textAlign: "center" }}>
              <Typography color="text.secondary">Busque su nombre para firmar.</Typography>
            </Paper>
          )}

          {(contratista || (elegida && !yaFirmaron.has(elegida.persona))) && (
            <Paper sx={{ p: 2.5 }}>
              <PadFirma key={elegida?.persona ?? "nuevo"} ref={pad} onCambio={setHayFirma} />
              {error && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {error}
                </Alert>
              )}
              <Button
                type="button"
                variant="contained"
                size="large"
                fullWidth
                sx={{ mt: 2 }}
                disabled={!hayFirma || !datosCompletos}
                loading={ocupado}
                onClick={firmar}
              >
                {ocupado ? "Guardando…" : contratista ? "Guardar mis datos y firmar" : "Firmar"}
              </Button>
            </Paper>
          )}
        </Box>
      </Box>
    </Dialog>
  );
}

function DatosDePersona({
  persona,
  difusion,
  yaFirmo,
  onCorregir,
}: {
  persona: Persona;
  difusion: Difusion;
  yaFirmo: boolean;
  onCorregir?: () => void;
}) {
  const { datos } = useUltimaFirma(persona.persona);
  const anterior = datos?.firma;
  const cuenta = difusion.grupo.some((m) => `t:${m.trabajadorId}` === persona.persona);
  const campos = [
    ["Empresa", persona.empresa],
    ["Carnet", persona.ci || "Sin carnet registrado"],
    ["Gerencia / Depto.", persona.gerencia],
    ["Cargo", persona.cargo],
  ];
  return (
    <Paper sx={{ p: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h5" component="h2" sx={{ flex: 1 }}>
          {persona.nombre}
        </Typography>
        {difusion.tipo === "pgr" && (
          <EstadoChip
            etiqueta={cuenta ? "Cuenta para el alcance" : "Firma, pero no cuenta"}
            color={cuenta ? "success" : "default"}
          />
        )}
        {onCorregir && !yaFirmo && (
          <Button type="button" onClick={onCorregir}>
            Cambié de empresa o cargo
          </Button>
        )}
      </Box>
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        <Box sx={{ flex: 1, minWidth: 260, display: "grid", gap: 1.5, gridTemplateColumns: "1fr 1fr" }}>
          {campos.map(([nombre, valor]) => (
            <Box key={nombre}>
              <Typography variant="body2" color="text.secondary">
                {nombre}
              </Typography>
              <Typography fontWeight={600}>{valor || "—"}</Typography>
            </Box>
          ))}
        </Box>
        {anterior && (
          <Box sx={{ width: 180 }}>
            <Typography variant="body2" color="text.secondary">
              Su firma anterior, para comparar
            </Typography>
            <Box
              component="img"
              src={anterior.imagen}
              alt="Firma anterior"
              sx={{ width: "100%", height: 72, objectFit: "contain", bgcolor: "#fff", borderRadius: "8px", mt: 0.5 }}
            />
          </Box>
        )}
      </Box>
      {yaFirmo && (
        <Alert severity="info" sx={{ mt: 2 }}>
          Ya firmó esta lista. No hace falta firmar otra vez.
        </Alert>
      )}
    </Paper>
  );
}

function FormularioContratista({
  datos,
  onCambio,
}: {
  datos: DatosContratista;
  onCambio: (d: DatosContratista) => void;
}) {
  const campo = (clave: keyof DatosContratista, label: string, obligatorio = true) => (
    <TextField
      label={label}
      value={datos[clave] ?? ""}
      onChange={(e) => onCambio({ ...datos, [clave]: e.target.value })}
      required={obligatorio}
      autoComplete="off"
      inputProps={{ maxLength: clave === "ci" ? 20 : 200 }}
    />
  );
  return (
    <Paper sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
      <Box>
        <Typography variant="h5" component="h2">
          Trabajador de otra empresa
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Llene estos datos una sola vez: en la próxima charla solo escribe su carnet y firma.
        </Typography>
      </Box>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        {campo("ci", "Carnet de identidad")}
        {campo("nombre", "Nombre completo")}
        {campo("empresa", "Empresa")}
        {campo("cargo", "Cargo")}
        {campo("gerencia", "Gerencia o departamento donde trabaja", false)}
      </Box>
    </Paper>
  );
}
