"use client";

import { useState } from "react";
import {
  Autocomplete,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { problemaDelNombre, tiposDe, type Columna, type Formato } from "../../domain/models/matriz";

interface Props {
  /** Sin columna, se agrega una nueva. */
  columna?: Columna;
  columnas: readonly Columna[];
  formatos: readonly Formato[];
  onListo: (nombre: string, formatos: string[]) => void;
  onMarcarEnTodas?: () => void;
  onQuitar?: () => void;
  onCancelar: () => void;
}

/** El nombre de una columna y con qué formato se hace esa inspección. */
export function ColumnaDialog({ columna, columnas, formatos, onListo, onMarcarEnTodas, onQuitar, onCancelar }: Props) {
  const [nombre, setNombre] = useState(columna?.nombre ?? "");
  const [elegidos, setElegidos] = useState(columna?.formatos ?? []);
  const [error, setError] = useState<string | null>(null);
  const porCodigo = new Map(formatos.map((f) => [f.codigo, f]));
  const tipos = tiposDe(elegidos, formatos);

  const listo = () => {
    const problema = problemaDelNombre(nombre, columnas, columna?.clave);
    if (problema) return setError(problema);
    onListo(nombre.trim(), elegidos);
  };

  return (
    <Dialog open onClose={onCancelar} fullWidth maxWidth="sm">
      <DialogTitle>{columna ? columna.nombre : "Agregar una columna"}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <TextField
          label="Nombre"
          value={nombre}
          onChange={(e) => {
            setNombre(e.target.value);
            setError(null);
          }}
          error={!!error}
          helperText={error}
          autoFocus={!columna}
          slotProps={{ htmlInput: { maxLength: 60 } }}
          sx={{ mt: 1 }}
        />
        <Autocomplete
          multiple
          options={formatos.map((f) => f.codigo)}
          getOptionLabel={(codigo) => {
            const f = porCodigo.get(codigo);
            return f ? `${f.nombre} (${f.codigo})` : codigo;
          }}
          value={elegidos}
          onChange={(_, valor) => setElegidos(valor)}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Formato con el que se hace (opcional)"
              helperText={
                elegidos.length === 0
                  ? "Sin formato: se verifica sin formulario."
                  : tipos.length > 0
                    ? `Se cuentan sus equipos en el inventario: ${tipos.join(", ")}.`
                    : "Sus equipos no están en el inventario, así que no se muestra la cantidad."
              }
            />
          )}
        />
        {!columna && (
          <Typography variant="body2" color="text.secondary">
            Entra libre para todas las áreas hasta que marque a cuáles les toca.
          </Typography>
        )}
        {onQuitar && (
          <Typography variant="body2" color="text.secondary">
            Quitarla no borra el formulario ni sus inspecciones. Se puede volver a poner con lo que tenía marcado.
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: "wrap", gap: 1 }}>
        {onQuitar && (
          <Button type="button" color="error" onClick={onQuitar} sx={{ mr: "auto" }}>
            Quitar columna
          </Button>
        )}
        {onMarcarEnTodas && (
          <Button type="button" onClick={onMarcarEnTodas}>
            Marcar en todas
          </Button>
        )}
        <Button type="button" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="button" variant="contained" onClick={listo}>
          {columna ? "Listo" : "Agregar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
