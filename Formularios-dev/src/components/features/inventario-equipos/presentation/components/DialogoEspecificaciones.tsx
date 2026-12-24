"use client";

import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Typography,
} from "@mui/material";
import type { ConfigTipoEquipo, Equipo } from "../../domain/models/Equipo";
import { datosTecnicos } from "../../domain/especificaciones";
import { nombreDeTipo } from "../../domain/tiposEquipo";

interface Props {
  equipo: Equipo | null;
  /** El tipo del equipo, para mostrar etiquetas y unidades. */
  config: ConfigTipoEquipo | null;
  onCerrar: () => void;
}

const fecha = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("es-BO", { dateStyle: "short", timeStyle: "short" }) : "";

function Fila({ etiqueta, valor, apagada }: { etiqueta: string; valor: string; apagada?: boolean }) {
  return (
    <Box display="flex" justifyContent="space-between" gap={2} sx={apagada ? { opacity: 0.6 } : undefined}>
      <Typography variant="body2" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography variant="body2" fontWeight={600} textAlign="right">
        {valor}
      </Typography>
    </Box>
  );
}

/**
 * Los datos técnicos de un equipo, de solo lectura: sus características (las
 * que el tipo ya no pide, apagadas al final), sus responsables y quién lo
 * cargó o cambió por última vez.
 */
export function DialogoEspecificaciones({ equipo, config, onCerrar }: Props) {
  const filas = datosTecnicos(equipo?.especificaciones, config);
  const vigentes = filas.filter((f) => !f.obsoleta);
  const obsoletas = filas.filter((f) => f.obsoleta);

  return (
    <Dialog open={!!equipo} onClose={onCerrar} maxWidth="xs" fullWidth>
      <DialogTitle>Datos técnicos — {equipo?.codigo}</DialogTitle>
      <DialogContent dividers>
        {equipo && (
          <Box display="flex" flexDirection="column" gap={1.5}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                {config ? nombreDeTipo(config) : equipo.tipo_equipo}
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {equipo.descripcion}
              </Typography>
            </Box>
            <Divider />
            {vigentes.length === 0 && obsoletas.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Sin características cargadas.
              </Typography>
            )}
            {vigentes.map((f) => (
              <Fila key={f.clave} etiqueta={f.etiqueta} valor={f.valor} />
            ))}
            {obsoletas.length > 0 && (
              <>
                <Typography variant="caption" color="text.secondary">
                  Ya no se piden para este tipo, pero se conservan:
                </Typography>
                {obsoletas.map((f) => (
                  <Fila key={f.clave} etiqueta={f.etiqueta} valor={f.valor} apagada />
                ))}
              </>
            )}
            {(equipo.responsables?.length ?? 0) > 0 && (
              <>
                <Divider />
                <Typography variant="caption" color="text.secondary">
                  Responsables
                </Typography>
                <Box display="flex" gap={0.75} flexWrap="wrap">
                  {equipo.responsables!.map((r) => (
                    <Chip
                      key={r.trabajador_id ?? r.nombre}
                      size="small"
                      label={r.nombre}
                      variant={r.trabajador_id ? "filled" : "outlined"}
                      title={r.trabajador_id ? "Del padrón" : "Escrito a mano"}
                    />
                  ))}
                </Box>
              </>
            )}
            {(equipo.creadoPor || equipo.actualizadoPor) && (
              <>
                <Divider />
                {equipo.creadoPor && (
                  <Fila etiqueta="Cargado por" valor={`${equipo.creadoPor} · ${fecha(equipo.createdAt)}`} />
                )}
                {equipo.actualizadoPor && (
                  <Fila etiqueta="Último cambio" valor={`${equipo.actualizadoPor} · ${fecha(equipo.updatedAt)}`} />
                )}
              </>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCerrar}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
