"use client";

import { useState } from "react";
import { Box, MenuItem, TextField } from "@mui/material";
import { NOMBRES_MES, type FiltrosDeGraficos, type GraficosHerramientas } from "../../domain/models/graficos";

interface Props {
  filtros: FiltrosDeGraficos;
  opciones: GraficosHerramientas["opciones"] | undefined;
  onCambiar: (cambio: Partial<FiltrosDeGraficos>) => void;
}

/** Una fila de filtros; valen para todos los gráficos, el Excel y el PDF. */
export function FiltrosGraficos({ filtros, opciones, onCambiar }: Props) {
  const [codigo, setCodigo] = useState(filtros.codigo);
  const este = new Date().getFullYear();
  const gestiones = Array.from({ length: Math.max(1, este - 2025 + 1) }, (_, i) => este - i);
  if (!gestiones.includes(filtros.anio)) gestiones.push(filtros.anio);

  const listas = [
    { clave: "superintendencia", etiqueta: "Superintendencia", valores: opciones?.superintendencias },
    { clave: "area", etiqueta: "Área", valores: opciones?.areas },
    { clave: "tipo", etiqueta: "Tipo de herramienta", valores: opciones?.tipos },
  ] as const;

  const buscar = () => {
    if (codigo.trim() !== filtros.codigo) onCambiar({ codigo: codigo.trim() });
  };

  return (
    <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 3, "& > *": { flex: { xs: "1 1 100%", sm: "0 1 auto" } } }}>
      {listas.map(({ clave, etiqueta, valores }) => {
        const elegido = filtros[clave];
        const todos = elegido && !valores?.includes(elegido) ? [elegido, ...(valores ?? [])] : (valores ?? []);
        return (
          <TextField
            key={clave}
            select
            size="small"
            label={etiqueta}
            value={elegido}
            onChange={(e) => onCambiar({ [clave]: e.target.value })}
            slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Todas</MenuItem>
            {todos.map((v) => (
              <MenuItem key={v} value={v}>
                {v}
              </MenuItem>
            ))}
          </TextField>
        );
      })}
      <TextField
        size="small"
        label="Código"
        placeholder="Escriba y pulse Enter"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        onBlur={buscar}
        onKeyDown={(e) => e.key === "Enter" && buscar()}
        slotProps={{ inputLabel: { shrink: true } }}
        sx={{ minWidth: 180 }}
      />
      <TextField
        select
        size="small"
        label="Mes"
        value={filtros.mes}
        onChange={(e) => onCambiar({ mes: Number(e.target.value) })}
        sx={{ minWidth: 140 }}
      >
        {NOMBRES_MES.map((n, i) => (
          <MenuItem key={n} value={i + 1}>
            {n}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Gestión"
        value={filtros.anio}
        onChange={(e) => onCambiar({ anio: Number(e.target.value) })}
        sx={{ minWidth: 110 }}
      >
        {gestiones.map((a) => (
          <MenuItem key={a} value={a}>
            {a}
          </MenuItem>
        ))}
      </TextField>
    </Box>
  );
}
