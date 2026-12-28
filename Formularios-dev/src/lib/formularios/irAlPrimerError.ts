/**
 * Lleva la pantalla a la primera pregunta con error, le da el foco y la hace
 * destellar y vibrar una vez, para que se vea qué falta (Patrón 2 de
 * `CLAUDE.md`).
 *
 * El error se pinta después del intento de envío, y en un formulario largo o un
 * celular lento tarda más de dos cuadros: se lo espera hasta un segundo. Si la
 * pregunta está en una sección plegada, la abre antes de ir.
 *
 * Con «reducir movimiento» desplaza sin animación y no destella.
 */
export const SELECTOR_DE_ERROR = '[data-question-error="true"], [aria-invalid="true"]';

/** El rojo de error del tema (`error.main`), para el destello. */
const ROJO = "185, 28, 28";

const ESPERA_MAXIMA = 1000;
/** Lo que tarda MUI en desplegar una sección. */
const DESPLIEGUE = 350;
const SECCION_PLEGADA = ".MuiAccordion-root:not(.Mui-expanded)";

/** Abre las secciones plegadas que contienen al elemento; dice si abrió alguna. */
function abrirSecciones(elemento: HTMLElement): boolean {
  let abrio = false;
  for (
    let seccion = elemento.closest(SECCION_PLEGADA);
    seccion;
    seccion = seccion.parentElement?.closest(SECCION_PLEGADA) ?? null
  ) {
    seccion.querySelector<HTMLElement>(".MuiAccordionSummary-root")?.click();
    abrio = true;
  }
  return abrio;
}

export function irAlPrimerError(selector: string = SELECTOR_DE_ERROR): void {
  const limite = performance.now() + ESPERA_MAXIMA;
  const buscar = () => {
    const elemento = document.querySelector<HTMLElement>(selector);
    if (elemento) {
      if (abrirSecciones(elemento)) setTimeout(() => mostrar(elemento), DESPLIEGUE);
      else mostrar(elemento);
    } else if (performance.now() < limite) {
      requestAnimationFrame(buscar);
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(buscar));
}

function mostrar(elemento: HTMLElement): void {
  const quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  elemento.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "center" });

  // Si lo que falta es un campo de la pregunta (la justificación), a ese.
  const enfocable =
    elemento.querySelector<HTMLElement>('[aria-invalid="true"]') ??
    elemento.querySelector<HTMLElement>("input, textarea, button[aria-pressed]");
  // Sin desplazar de nuevo: el foco cortaba el desplazamiento suave.
  (enfocable ?? elemento).focus?.({ preventScroll: true });

  if (quieto || typeof elemento.animate !== "function") return;
  // Espera a que termine de llegar para que el destello se vea.
  setTimeout(() => {
    elemento.animate(
      [
        { transform: "translateX(0)", boxShadow: `0 0 0 0 rgba(${ROJO}, 0)` },
        { transform: "translateX(-6px)", boxShadow: `0 0 0 4px rgba(${ROJO}, 0.45)`, offset: 0.15 },
        { transform: "translateX(5px)", offset: 0.3 },
        { transform: "translateX(-3px)", offset: 0.45 },
        { transform: "translateX(2px)", offset: 0.6 },
        { transform: "translateX(0)", boxShadow: `0 0 0 4px rgba(${ROJO}, 0.3)`, offset: 0.7 },
        { transform: "translateX(0)", boxShadow: `0 0 0 0 rgba(${ROJO}, 0)` },
      ],
      { duration: 900, easing: "ease-out" },
    );
  }, 400);
}
