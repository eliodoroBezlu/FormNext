"use client";

import { Box, Paper, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { claveDeProgramada, cuandoSeDio, NOMBRE_TIPO, type ProgramadaDelMes } from "../../domain/models/charla";

interface Props {
  titulo: string;
  nota?: string;
  programadas: readonly ProgramadaDelMes[];
  /** Si están las de los dos tipos, se dice de cuál es cada una. */
  conTipo?: boolean;
  /** Por qué no se puede dar una, si no se puede. */
  impedimento?: (p: ProgramadaDelMes) => string | undefined;
  /** Sin esto solo se miran: el mes todavía no empieza. */
  onDar?: (p: ProgramadaDelMes) => void;
}

/** Las HSDMS o los temas ambientales fijados para el mes. Se pueden repetir. */
export function ProgramadasDelMes({ titulo, nota, programadas, conTipo, impedimento, onDar }: Props) {
  return (
    <Box>
      <Typography variant="h5" component="h2">
        {titulo}
      </Typography>
      {nota && (
        <Typography variant="body2" color="text.secondary">
          {nota}
        </Typography>
      )}
      <Paper sx={{ px: { xs: 2, sm: 3 }, mt: 1.5 }}>
        {programadas.map((p, i) => {
          const dada = p.dias.length > 0;
          const motivo = impedimento?.(p);
          return (
            <Box
              key={claveDeProgramada(p)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
                py: 2,
                borderTop: i === 0 ? "none" : "1px solid",
                borderColor: "divider",
              }}
            >
              <Box sx={{ flex: 1, minWidth: 220 }}>
                <Typography fontWeight={700}>{p.tema}</Typography>
                {(conTipo || motivo) && (
                  <Typography variant="body2" color="text.secondary">
                    {motivo ?? NOMBRE_TIPO[p.tipo]}
                  </Typography>
                )}
              </Box>
              {dada && <EstadoChip etiqueta={cuandoSeDio(p.dias)} color="success" />}
              {!motivo && onDar && (
                <Button
                  type="button"
                  variant={dada ? "outlined" : "contained"}
                  onClick={() => onDar(p)}
                  aria-label={`${dada ? "Repetir" : "Dar ahora"}: ${p.tema}`}
                  sx={{ minWidth: 130, minHeight: 44 }}
                >
                  {dada ? "Repetir" : "Dar ahora"}
                </Button>
              )}
            </Box>
          );
        })}
      </Paper>
    </Box>
  );
}
