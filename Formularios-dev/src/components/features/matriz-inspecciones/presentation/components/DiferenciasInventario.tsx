"use client";

import { Box, Paper, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import type { Diferencia } from "../../domain/models/matriz";

interface Props {
  diferencias: readonly Diferencia[];
  onAlternar: (d: Diferencia) => void;
  onConfirmar: (d: Diferencia) => void;
}

/** Lo que la matriz dice distinto del inventario, para decidirlo uno por uno. */
export function DiferenciasInventario({ diferencias, onAlternar, onConfirmar }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Typography variant="h6" component="h2">
        {diferencias.length === 0
          ? "Coincide con el inventario"
          : `${diferencias.length} ${diferencias.length === 1 ? "diferencia" : "diferencias"} con el inventario`}
      </Typography>
      {diferencias.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Lo marcado concuerda con los equipos de cada área.
        </Typography>
      )}
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
        {diferencias.map((d) => (
          <Box
            component="li"
            key={d.clave}
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              py: 1,
              "& + &": { borderTop: "1px solid", borderColor: "divider" },
            }}
          >
            <Typography variant="body2" sx={{ flex: "1 1 240px" }}>
              {d.tipo === "sin-marcar" ? (
                <>
                  <strong>{d.fila.nombre}</strong> tiene {d.equipos} en {d.columna.nombre.toLowerCase()} y no le toca
                </>
              ) : (
                <>
                  A <strong>{d.fila.nombre}</strong> le toca {d.columna.nombre.toLowerCase()} y no tiene ninguno en el
                  inventario
                </>
              )}
            </Typography>
            <Button type="button" variant="outlined" size="small" onClick={() => onAlternar(d)}>
              {d.tipo === "sin-marcar" ? "Marcar" : "Dejar libre"}
            </Button>
            <Button type="button" size="small" onClick={() => onConfirmar(d)}>
              Está bien así
            </Button>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
