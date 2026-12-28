"use client";

import { useState } from "react";
import { Autocomplete, Box, TextField } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import type { Charla, Programada } from "../../domain/models/charla";
import { yaEstaProgramada } from "../../domain/models/charla";

interface Props {
  programadas: readonly Programada[];
  onAgregar: (p: Programada) => void;
}

/** Elige una hoja de seguridad para fijarla en el mes. */
export function ProgramarHoja({ hojas, programadas, onAgregar }: Props & { hojas: readonly Charla[] }) {
  const libres = hojas.filter((h) => !programadas.some((p) => p.charlaId === h._id));
  return (
    <Autocomplete
      // Se vacía después de cada elección, para agregar otra.
      key={programadas.length}
      options={libres}
      getOptionLabel={(h) => h.titulo}
      getOptionKey={(h) => h._id}
      onChange={(_, h) => h && onAgregar({ charlaId: h._id, tema: h.titulo })}
      noOptionsText={hojas.length === 0 ? "Todavía no hay hojas cargadas." : "No hay más hojas con ese nombre."}
      renderInput={(props) => <TextField {...props} label="Programar una sustancia" size="small" />}
    />
  );
}

/** Escribe un tema ambiental para fijarlo en el mes. */
export function ProgramarTemaAmbiental({ programadas, onAgregar }: Props) {
  const [tema, setTema] = useState("");
  const repetido = yaEstaProgramada(tema, programadas);
  const agregar = () => {
    if (!tema.trim() || repetido) return;
    onAgregar({ tema: tema.trim() });
    setTema("");
  };
  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
      <TextField
        label="Programar un tema"
        size="small"
        fullWidth
        value={tema}
        onChange={(e) => setTema(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          agregar();
        }}
        error={repetido}
        helperText={repetido ? "Ese tema ya está programado." : undefined}
        slotProps={{ htmlInput: { maxLength: 300 } }}
      />
      <Button type="button" variant="outlined" onClick={agregar} disabled={!tema.trim() || repetido} sx={{ minHeight: 40 }}>
        Agregar
      </Button>
    </Box>
  );
}
