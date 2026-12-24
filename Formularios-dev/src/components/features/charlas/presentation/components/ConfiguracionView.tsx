"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Checkbox,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { Add, ChevronLeft, ChevronRight, Remove } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/buttons/Button";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import { useMetasDelArea } from "../../application/hooks/useMetasDelArea";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { usePuedeGestionarCharlas } from "../../application/hooks/usePuedeGestionarCharlas";
import { mesYAnio, moverMes, type Mes } from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";

const TODO_EL_AREA = "todo";

/** Qué charlas debe dar cada área en un mes. */
export function ConfiguracionView() {
  const gestiona = usePuedeGestionarCharlas();
  const { mes } = useMesDeLaDireccion();
  return (
    <MarcoCharlas titulo="¿Qué charlas debe dar el área?" volverA="/dashboard/charlas">
      {(area) =>
        gestiona ? (
          <Contenido area={area} mes={mes} />
        ) : (
          <Alert severity="info">Las metas las pone un administrador o el superintendente.</Alert>
        )
      }
    </MarcoCharlas>
  );
}

function Contenido({ area, mes }: { area: string; mes: Mes }) {
  const router = useRouter();
  const confirmar = useConfirmar();
  const m = useMetasDelArea(area, mes);
  const [aviso, setAviso] = useState<{ tipo: "success" | "error"; texto: string } | null>(null);

  const ir = async (n: number) => {
    if (
      m.hayCambios &&
      !(await confirmar({
        titulo: "Hay cambios sin guardar",
        mensaje: "Si cambia de mes se pierden.",
        textoConfirmar: "Cambiar de mes",
      }))
    )
      return;
    const nuevo = moverMes(mes, n);
    router.replace(`/dashboard/charlas/configuracion?anio=${nuevo.anio}&mes=${nuevo.mes}`);
  };

  const guardar = async (restoDelAnio: boolean) => {
    if (
      restoDelAnio &&
      !(await confirmar({
        titulo: "Copiar al resto del año",
        mensaje: `Estas metas reemplazarán las de todos los meses desde ${mesYAnio(mes).toLowerCase()} hasta diciembre, también las que ya estén puestas.`,
        textoConfirmar: "Copiar",
      }))
    )
      return;
    const fallo = await m.guardar(restoDelAnio);
    setAviso(
      fallo
        ? { tipo: "error", texto: fallo }
        : { tipo: "success", texto: restoDelAnio ? "Metas guardadas hasta diciembre." : "Metas guardadas." },
    );
  };

  if (m.cargando) return <Skeleton variant="rounded" height={480} />;
  if (m.error) return <Alert severity="error">{m.error}</Alert>;

  const elegidas = new Map(m.metas.pgr.map((c) => [c.charlaId, c]));
  const alternar = (charlaId: string) =>
    m.cambiar({
      pgr: elegidas.has(charlaId) ? m.metas.pgr.filter((c) => c.charlaId !== charlaId) : [...m.metas.pgr, { charlaId }],
    });
  const ponerGrupo = (charlaId: string, grupoId: string) =>
    m.cambiar({
      pgr: m.metas.pgr.map((c) =>
        c.charlaId === charlaId ? { charlaId, grupoId: grupoId === TODO_EL_AREA ? undefined : grupoId } : c,
      ),
    });

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <IconButton onClick={() => ir(-1)} aria-label="Mes anterior">
          <ChevronLeft />
        </IconButton>
        <Typography variant="h5" component="h2">
          {mesYAnio(mes)}
        </Typography>
        <IconButton onClick={() => ir(1)} aria-label="Mes siguiente">
          <ChevronRight />
        </IconButton>
      </Box>
      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "1fr 420px" }, alignItems: "start" }}>
        <Paper sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" component="h3">
            PGR: se elige cuáles
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Cada charla marcada se da dos veces en el mes, con una semana entre una y otra.
          </Typography>
          {m.charlas.length === 0 ? (
            <Alert severity="info">Todavía no hay charlas del PGR cargadas.</Alert>
          ) : (
            m.charlas.map((c, i) => {
              const elegida = elegidas.get(c._id);
              return (
                <Box
                  key={c._id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    flexWrap: "wrap",
                    py: 1.25,
                    borderTop: i ? "1px solid" : "none",
                    borderColor: "divider",
                  }}
                >
                  <FormControlLabel
                    control={<Checkbox checked={!!elegida} onChange={() => alternar(c._id)} />}
                    label={c.titulo}
                    sx={{ flex: 1, minWidth: 240, "& .MuiFormControlLabel-label": { fontWeight: elegida ? 700 : 400 } }}
                  />
                  {elegida && (
                    <TextField
                      select
                      size="small"
                      label="Debe llegar a"
                      value={elegida.grupoId ?? TODO_EL_AREA}
                      onChange={(e) => ponerGrupo(c._id, e.target.value)}
                      sx={{ minWidth: 220 }}
                    >
                      <MenuItem value={TODO_EL_AREA}>Todo el personal del área</MenuItem>
                      {m.grupos.map((g) => (
                        <MenuItem key={g._id} value={g._id}>
                          {g.nombre}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                  {!c.material && (
                    <Typography variant="body2" color="warning.main" fontWeight={600}>
                      Falta el material
                    </Typography>
                  )}
                </Box>
              );
            })
          )}
          <Button component={Link} href="/dashboard/charlas/material?tipo=pgr" variant="outlined" sx={{ mt: 2 }}>
            Charlas y su material
          </Button>
        </Paper>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Cantidad
            titulo="HSDMS: se elige cuántas"
            nombre="HSDMS"
            valor={m.metas.hsdms}
            onCambio={(hsdms) => m.cambiar({ hsdms })}
            nota={`El facilitador elige entre las hojas de seguridad cargadas: ${m.hojasCargadas}.`}
          >
            <Button component={Link} href="/dashboard/charlas/material?tipo=hsdms" variant="outlined" size="small">
              Cargar hojas
            </Button>
          </Cantidad>
          <Cantidad
            titulo="Medio ambiente: se elige cuántas"
            nombre="medio ambiente"
            valor={m.metas.ambiente}
            onCambio={(ambiente) => m.cambiar({ ambiente })}
            nota="El tema lo escribe el facilitador."
          />
          <Paper sx={{ p: 2.5 }}>
            <Typography variant="h6" component="h3">
              Libre: no se configura
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sin meta. El área registra las que haga.
            </Typography>
          </Paper>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button
              type="button"
              variant="outlined"
              sx={{ flex: 1 }}
              loading={m.guardando}
              onClick={() => guardar(true)}
            >
              Copiar al resto del año
            </Button>
            <Button
              type="button"
              variant="contained"
              sx={{ flex: 1 }}
              disabled={!m.hayCambios}
              loading={m.guardando}
              onClick={() => guardar(false)}
            >
              {m.guardando ? "Guardando…" : "Guardar"}
            </Button>
          </Box>
        </Box>
      </Box>
      <Snackbar open={aviso !== null} autoHideDuration={4000} onClose={() => setAviso(null)}>
        {aviso ? (
          <Alert severity={aviso.tipo} variant="filled" onClose={() => setAviso(null)}>
            {aviso.texto}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}

function Cantidad({
  titulo,
  nombre,
  valor,
  onCambio,
  nota,
  children,
}: {
  titulo: string;
  nombre: string;
  valor: number;
  onCambio: (n: number) => void;
  nota: string;
  children?: React.ReactNode;
}) {
  const boton = { width: 48, height: 48, border: "1px solid", borderColor: "secondary.main", borderRadius: "12px" };
  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography variant="h6" component="h3" sx={{ mb: 1.5 }}>
        {titulo}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <IconButton
          onClick={() => onCambio(Math.max(0, valor - 1))}
          disabled={valor === 0}
          aria-label={`Quitar una charla de ${nombre}`}
          sx={boton}
        >
          <Remove />
        </IconButton>
        <Typography variant="h3" component="p" fontWeight={800} sx={{ minWidth: 44, textAlign: "center" }} aria-live="polite">
          {valor}
        </Typography>
        <IconButton
          onClick={() => onCambio(Math.min(31, valor + 1))}
          aria-label={`Agregar una charla de ${nombre}`}
          sx={boton}
        >
          <Add />
        </IconButton>
        <Typography color="text.secondary">charlas por mes</Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 1.5 }}>
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {nota}
        </Typography>
        {children}
      </Box>
    </Paper>
  );
}
