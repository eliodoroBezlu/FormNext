/**
 * Colores de los gráficos de herramientas. Comprobados para daltonismo y
 * contraste sobre la tarjeta clara y la oscura; en modo oscuro no se usan los
 * tokens `info` y `warning` porque quedan demasiado claros como relleno.
 */
export const coloresDeGraficos = (modo: "light" | "dark") =>
  modo === "dark" ? { principal: "#0284C7", atraso: "#D97706" } : { principal: "#0369A1", atraso: "#B45309" };
