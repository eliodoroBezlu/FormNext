"use client";

import type { ReactNode } from "react";
import {
  Box,
  ButtonBase,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  claveDeFila,
  columnasVisibles,
  equiposDe,
  filasVisibles,
  leToca,
  type Columna,
  type Diferencia,
  type Edicion,
  type Fila,
  type Matriz,
} from "../../domain/models/matriz";
import { CeldaMatriz } from "./CeldaMatriz";

interface Props {
  matriz: Matriz;
  edicion: Edicion;
  revisar: readonly Diferencia[];
  onAlternar: (fila: Fila, columna: Columna) => void;
  onColumna: (columna: Columna) => void;
  onArea: (fila: Fila) => void;
}

const Encabezado = ({ onClick, children, izquierda }: { onClick: () => void; children: ReactNode; izquierda?: boolean }) => (
  <ButtonBase
    onClick={onClick}
    sx={{
      width: "100%",
      minHeight: 44,
      px: 0.5,
      borderRadius: 1,
      justifyContent: izquierda ? "flex-start" : "center",
      textAlign: izquierda ? "left" : "center",
      typography: "body2",
      fontWeight: 600,
      lineHeight: 1.2,
      "&:hover": { bgcolor: "action.hover" },
      "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main" },
    }}
  >
    {children}
  </ButtonBase>
);

/** Áreas por inspecciones. En pantallas angostas, una tarjeta por área. */
export function TablaMatriz({ matriz, edicion, revisar, onAlternar, onColumna, onArea }: Props) {
  const angosta = useMediaQuery(useTheme().breakpoints.down("md"));
  const columnas = columnasVisibles(edicion.columnas);
  const filas = filasVisibles(edicion.filas);
  const porRevisar = new Set(revisar.map((d) => `${claveDeFila(d.fila)}:${d.columna.clave}`));
  const antes = new Map(matriz.filas.map((f) => [claveDeFila(f), f]));

  const celda = (fila: Fila, columna: Columna) => {
    const previa = antes.get(claveDeFila(fila));
    return (
      <CeldaMatriz
        etiqueta={`${fila.nombre}, ${columna.nombre}`}
        marcada={leToca(fila, columna)}
        cambiada={!!previa && leToca(previa, columna) !== leToca(fila, columna)}
        porRevisar={porRevisar.has(`${claveDeFila(fila)}:${columna.clave}`)}
        equipos={equiposDe(fila, columna, matriz.formatos)}
        onAlternar={() => onAlternar(fila, columna)}
      />
    );
  };

  if (angosta)
    return (
      <Box sx={{ display: "grid", gap: 2 }}>
        {filas.map((fila) => (
          <Paper key={claveDeFila(fila)} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
            <Encabezado izquierda onClick={() => onArea(fila)}>
              <Typography component="h2" variant="h6">
                {fila.nombre}
              </Typography>
            </Encabezado>
            <Box
              sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: 1, alignItems: "end" }}
            >
              {columnas.map((c) => (
                <Box key={c.clave}>
                  <Encabezado onClick={() => onColumna(c)}>{c.nombre}</Encabezado>
                  {celda(fila, c)}
                </Box>
              ))}
            </Box>
          </Paper>
        ))}
      </Box>
    );

  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table
        size="small"
        sx={{
          tableLayout: "fixed",
          minWidth: 190 + columnas.length * 84,
          "& td, & th": { border: 0, p: 0.375 },
        }}
      >
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 190 }}>
              <Typography variant="body2" color="text.secondary" sx={{ px: 0.5 }}>
                Área
              </Typography>
            </TableCell>
            {columnas.map((c) => (
              <TableCell key={c.clave}>
                <Encabezado onClick={() => onColumna(c)}>{c.nombre}</Encabezado>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {filas.map((fila) => (
            <TableRow key={claveDeFila(fila)}>
              <TableCell
                component="th"
                scope="row"
                sx={{ position: "sticky", left: 0, zIndex: 1, bgcolor: "background.paper" }}
              >
                <Encabezado izquierda onClick={() => onArea(fila)}>
                  {fila.nombre}
                </Encabezado>
              </TableCell>
              {columnas.map((c) => (
                <TableCell key={c.clave}>{celda(fila, c)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
