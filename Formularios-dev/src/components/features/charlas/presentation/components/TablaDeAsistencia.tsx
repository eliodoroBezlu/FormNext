"use client";

import React from "react";
import {
  Box,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import { DeleteOutline } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import type { FilaDeLista, FirmaEnLista, Persona } from "../../domain/models/charla";

const COLUMNAS = ["N°", "Nombre", "Empresa", "C.I.", "Gerencia / Depto.", "Cargo", "Firma"];

/** Quiénes deben firmar, con su botón, y quiénes ya firmaron. */
export function TablaDeAsistencia({
  filas,
  abierta,
  onFirmar,
  onQuitar,
}: {
  filas: FilaDeLista[];
  abierta: boolean;
  onFirmar: (persona: Persona) => void;
  onQuitar: (firma: FirmaEnLista) => void;
}) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead sx={{ bgcolor: "background.default" }}>
          <TableRow>
            {COLUMNAS.map((t) => (
              <TableCell key={t} sx={{ fontWeight: 700 }}>
                {t}
              </TableCell>
            ))}
            {abierta && <TableCell />}
          </TableRow>
        </TableHead>
        <TableBody>
          {filas.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} sx={{ py: 5, textAlign: "center", color: "text.secondary" }}>
                Esta área no tiene personal en el padrón. Agregue a quienes firman con el botón de abajo.
              </TableCell>
            </TableRow>
          )}
          {filas.map(({ persona, firma }, i) => (
            <TableRow key={persona.persona} hover={!firma}>
              <TableCell>{i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{persona.nombre}</TableCell>
              <TableCell>{persona.empresa}</TableCell>
              <TableCell>{persona.ci}</TableCell>
              <TableCell>{persona.gerencia}</TableCell>
              <TableCell>{persona.cargo}</TableCell>
              <TableCell sx={{ width: 140 }}>
                {firma ? (
                  <Box
                    component="img"
                    src={firma.firma.imagen}
                    alt={`Firma de ${persona.nombre}`}
                    sx={{ width: 100, height: 42, objectFit: "contain", bgcolor: "#fff", borderRadius: "6px", display: "block" }}
                  />
                ) : (
                  <Button
                    type="button"
                    variant="contained"
                    onClick={() => onFirmar(persona)}
                    aria-label={`Firmar: ${persona.nombre}`}
                    sx={{ minHeight: 42 }}
                  >
                    Firmar
                  </Button>
                )}
              </TableCell>
              {abierta && (
                <TableCell padding="checkbox">
                  {firma && (
                    <Tooltip title={`Quitar la firma de ${persona.nombre}`}>
                      <IconButton onClick={() => onQuitar(firma)} aria-label={`Quitar la firma de ${persona.nombre}`}>
                        <DeleteOutline />
                      </IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
