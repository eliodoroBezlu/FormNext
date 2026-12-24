import { charlasAdapter } from "../infrastructure/adapters/charlasAdapter";

/** Los documentos que se bajan desde las vistas por mes y por gestión. */
export const charlasDescargas = {
  mes: charlasAdapter.descargarMes,
  gestion: charlasAdapter.descargarGestion,
};
