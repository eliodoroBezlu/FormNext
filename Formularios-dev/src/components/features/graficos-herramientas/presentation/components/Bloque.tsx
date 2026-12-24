import type { ReactNode } from "react";
import { Box, Paper, Typography } from "@mui/material";

/** El marco de cada gráfico: título, explicación corta y contenido. */
export function Bloque({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <Paper variant="outlined" component="section" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2, height: "100%" }}>
      <Typography variant="subtitle1" component="h2" fontWeight={700}>
        {titulo}
      </Typography>
      {nota && (
        <Typography variant="body2" color="text.secondary">
          {nota}
        </Typography>
      )}
      <Box sx={{ mt: 2 }}>{children}</Box>
    </Paper>
  );
}

export function SinDatos({ children }: { children: ReactNode }) {
  return (
    <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
      {children}
    </Typography>
  );
}

export function Dato({ etiqueta, valor, nota }: { etiqueta: string; valor: ReactNode; nota?: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography variant="h4" component="p" fontWeight={700} sx={{ my: 0.5 }}>
        {valor}
      </Typography>
      {nota && (
        <Typography variant="caption" color="text.secondary">
          {nota}
        </Typography>
      )}
    </Paper>
  );
}
