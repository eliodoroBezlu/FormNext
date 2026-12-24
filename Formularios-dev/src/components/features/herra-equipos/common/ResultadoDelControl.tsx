"use client";

import { Alert, AlertTitle, Box, Divider, Paper, Typography } from "@mui/material";
import { Block } from "@mui/icons-material";
import dayjs from "dayjs";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import type { ControlInteligente } from "../types/IProps";

/** Lo que el inspector tiene que saber al terminar: si el equipo puede usarse. */
export function ResultadoDelControl({ resultado }: { resultado: ControlInteligente }) {
  const { fallas, equipos, evaluadoEn } = resultado;
  if (fallas.length === 0) {
    return (
      <Alert severity="success">
        <AlertTitle>Inspección terminada</AlertTitle>
        Todas las preguntas críticas cumplieron: el equipo puede usarse.
      </Alert>
    );
  }

  const inoperativos = equipos.filter((e) => e.resultado === "inoperativo");
  const codigos = inoperativos.map((e) => e.codigo).join(", ");

  return (
    <Paper variant="outlined" role="status" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2, borderColor: "error.main" }}>
      <Typography variant="body2" color="text.secondary">
        Inspección terminada · {codigos && `${codigos} · `}
        {dayjs(evaluadoEn).format("DD/MM/YYYY HH:mm")}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, my: 1 }}>
        <Block color="error" />
        <Typography variant="h6" component="h2" fontWeight={700} color="error">
          {inoperativos.length > 1 ? "Estos equipos no deben usarse" : "El equipo no debe usarse"}
        </Typography>
      </Box>
      <Typography variant="body2">
        {inoperativos.length > 0
          ? "Su estado en el inventario quedó en Inoperativo."
          : "No se pudo reconocer el equipo en el inventario, así que su estado no cambió. Avise para que lo marquen como Inoperativo."}
      </Typography>

      <Divider sx={{ my: 2 }} />
      <Typography variant="overline" color="text.secondary" fontWeight={700}>
        No cumplieron
      </Typography>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
        {fallas.map((f) => (
          <Box component="li" key={`${f.seccion}-${f.numero}-${f.pregunta}`} sx={{ py: 0.75 }}>
            <Typography variant="body2" fontWeight={600}>
              {f.numero} · {f.pregunta}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {f.observacion || `Respondió «${f.respuesta}», sin observación`}
            </Typography>
          </Box>
        ))}
      </Box>

      {equipos.length > 1 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="overline" color="text.secondary" fontWeight={700}>
            En el SPCC, por elemento
          </Typography>
          {equipos.map((e) => (
            <Box
              key={e.equipo_id}
              sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, py: 0.75 }}
            >
              <Typography variant="body2">
                <strong>{e.codigo}</strong> {e.descripcion}
              </Typography>
              <EstadoChip
                etiqueta={e.resultado === "inoperativo" ? "Inoperativo" : "Puede usarse"}
                color={e.resultado === "inoperativo" ? "error" : "success"}
              />
            </Box>
          ))}
        </>
      )}

      <Alert severity="warning" sx={{ mt: 2 }}>
        Avise de inmediato a su supervisor o responsable del área para su corrección. También le llega un aviso en su
        campana.
      </Alert>
    </Paper>
  );
}
