/** Un equipo que una inspección dejó inoperativo (`/avisos-equipos`). TypeScript puro. */
export interface AvisoDeEquipo {
  inspeccionId: string;
  fecha: string;
  plantilla: string;
  templateCode: string;
  area: string;
  inspector: string;
  /** Los que quedaron inoperativos, de `revisados`. */
  equipos: { id: string; codigo: string; descripcion?: string }[];
  /** El formato concluyó «Mantenimiento», no «Rechazado». */
  enMantenimiento?: boolean;
  revisados: number;
  fallas: { numero: number; pregunta: string; observacion: string }[];
}

/** «hace 5 min», «hace 3 h», «hace 2 días». */
export function haceCuanto(fecha: string, ahora: Date = new Date()): string {
  const minutos = Math.max(0, Math.floor((ahora.getTime() - new Date(fecha).getTime()) / 60_000));
  if (minutos < 1) return "ahora";
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
}
