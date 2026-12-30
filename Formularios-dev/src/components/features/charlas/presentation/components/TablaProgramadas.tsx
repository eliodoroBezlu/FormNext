"use client";

import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { claveDeProgramada, cuandoSeDio, NOMBRE_TIPO, type ProgramadaDelMes } from "../../domain/models/charla";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

/** Lo programado en un mes y si ya se dio. */
export function TablaProgramadas({ programadas }: { programadas: ProgramadaDelMes[] }) {
  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>
        <TextoEditable clave="pagina.charlas-mes-programadas.titulo" />
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ bgcolor: "background.default" }}>
            <TableRow>
              {["Tipo", "Tema", "Estado"].map((c) => (
                <TableCell key={c} sx={{ fontWeight: 700 }}>
                  {c}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {programadas.map((p) => (
              <TableRow key={`${p.tipo}-${claveDeProgramada(p)}`}>
                <TableCell sx={{ fontWeight: 600 }}>{NOMBRE_TIPO[p.tipo]}</TableCell>
                <TableCell>{p.tema}</TableCell>
                <TableCell>
                  {p.dias.length > 0 ? (
                    <EstadoChip etiqueta={cuandoSeDio(p.dias)} color="success" />
                  ) : (
                    <EstadoChip etiqueta="No se dio todavía" color="warning" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
