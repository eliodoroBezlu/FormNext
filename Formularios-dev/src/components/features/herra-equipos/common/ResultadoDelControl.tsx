"use client";

import { Alert, AlertTitle, Box, Divider, Paper, Typography } from "@mui/material";
import { Block } from "@mui/icons-material";
import dayjs from "dayjs";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import type { ControlInteligente } from "../types/IProps";

/** Los formatos que terminan en una conclusión (tecles, inspección frecuente). */
const CONCLUSIONES = ["apto", "mantenimiento", "rechazado"] as const;

/** Lo que el inspector tiene que saber al terminar: si el equipo puede usarse. */
export function ResultadoDelControl({ resultado, cierre }: { resultado: ControlInteligente; cierre?: string }) {
  // En otros formatos el mismo campo dice sí/no: ahí deciden las preguntas.
  const conclusion = CONCLUSIONES.find((c) => c === cierre);
  const { fallas, equipos, evaluadoEn } = resultado;
  const inoperativos = equipos.filter((e) => e.resultado !== "cumple");
  const enMantenimiento = conclusion === "mantenimiento";
  const puedeUsarse = conclusion
    ? conclusion === "apto"
    : fallas.length === 0;
  if (puedeUsarse) {
    return (
      <Alert severity="success">
        <AlertTitle>Inspección terminada</AlertTitle>
        {fallas.length === 0
          ? "Todas las preguntas críticas cumplieron: el equipo puede usarse."
          : `La conclusión es Apto: el equipo puede usarse. Quedó anotado para corregir: ${fallas
              .map((f) => `${f.numero} · ${f.pregunta}`)
              .join("; ")}.`}
      </Alert>
    );
  }

  const estado = enMantenimiento ? "Mantenimiento" : "Inoperativo";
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
          ? `Su estado en el inventario quedó en ${estado}.`
          : `No se pudo reconocer el equipo en el inventario, así que su estado no cambió. Avise para que lo marquen como ${estado}.`}
      </Typography>

      {fallas.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="overline" color="text.secondary" fontWeight={700}>
            No cumplieron
          </Typography>
        </>
      )}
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
                etiqueta={e.resultado === "cumple" ? "Puede usarse" : estado}
                color={e.resultado === "cumple" ? "success" : "error"}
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
