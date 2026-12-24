import { obtenerAjusteFrecuencia, responderFrecuencias } from "@/lib/actions/paradas-planta-actions";

/** La frecuencia de inspección de cada herramienta, que se pregunta una sola vez. */
export const frecuenciaAdapter = {
  ajuste: obtenerAjusteFrecuencia,
  responder: responderFrecuencias,
};
