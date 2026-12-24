"use client";

import { Autocomplete, Grid, IconButton, MenuItem, Paper, TextField } from "@mui/material";
import { Clear as ClearIcon } from "@mui/icons-material";
import { SelectorUbicacion } from "@/components/features/ubicaciones/presentation/components/SelectorUbicacion";
import type { FiltrosEquipos as Filtros } from "../../domain/filtrosEquipos";
import { nombreDeClave } from "../../domain/tiposEquipo";
import type { CatalogosInventario } from "../../domain/models/Equipo";

interface Props {
  filtros: Filtros;
  cambiar: <K extends keyof Filtros>(campo: K, valor: Filtros[K]) => void;
  catalogos: CatalogosInventario;
  tipos: string[];
  /** Las personas que tienen algún equipo. */
  responsables: string[];
}

export function FiltrosEquipos({ filtros, cambiar, catalogos, tipos, responsables }: Props) {
  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <TextField
            fullWidth
            size="small"
            label="Buscar"
            placeholder="Código, descripción, marca, responsable…"
            value={filtros.texto}
            onChange={(e) => cambiar("texto", e.target.value)}
            slotProps={{
              input: {
                endAdornment: filtros.texto ? (
                  <IconButton size="small" aria-label="Borrar búsqueda" onClick={() => cambiar("texto", "")}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                ) : undefined,
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Área"
            value={filtros.area}
            onChange={(e) => cambiar("area", e.target.value)}
          >
            <MenuItem value="">
              <em>Todas</em>
            </MenuItem>
            {catalogos.areas.map((a) => (
              <MenuItem key={a._id} value={a._id}>
                {a.nombre}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <SelectorUbicacion
            opciones={catalogos.ubicaciones}
            valor={filtros.ubicacion || null}
            onChange={(id) => cambiar("ubicacion", id ?? "")}
            label="Ubicación"
            placeholder="Todas"
            size="small"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 2 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Tipo de equipo"
            value={filtros.tipo}
            onChange={(e) => cambiar("tipo", e.target.value)}
          >
            <MenuItem value="">
              <em>Todos</em>
            </MenuItem>
            {tipos.map((t) => (
              <MenuItem key={t} value={t}>
                {nombreDeClave(catalogos.configs, t)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 3 }}>
          <Autocomplete
            size="small"
            autoHighlight
            options={responsables}
            value={filtros.responsable || null}
            onChange={(_, v) => cambiar("responsable", v ?? "")}
            renderInput={(params) => <TextField {...params} label="Responsable" placeholder="Todos" />}
          />
        </Grid>
      </Grid>
    </Paper>
  );
}
