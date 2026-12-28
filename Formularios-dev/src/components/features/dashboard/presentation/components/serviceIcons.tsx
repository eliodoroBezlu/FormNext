// Pictogramas a medida (dos tonos: el color del texto, que da el tema, y el acero de la marca) para los tiles de
// servicios del dashboard — no se usa @mui/icons-material acá porque esos
// íconos son monocromáticos y no reproducen este estilo ilustrado.
import { MARCA } from "@/styles/marca";

export const NuevaInspeccionIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <rect
      x="16"
      y="8"
      width="32"
      height="48"
      rx="4"
      fill="currentColor"
      fillOpacity={0.04}
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M26 8v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="24"
      y1="20"
      x2="40"
      y2="20"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="24"
      y1="28"
      x2="40"
      y2="28"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="24"
      y1="36"
      x2="34"
      y2="36"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M24 46l4 4 8-8"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HerramientasIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <path
      d="M42 22l-4.5 4.5m0 0l-12 12a4 4 0 1 1-5.6-5.6l12-12m5.6-5.6L42 22m0 0a6 6 0 0 0-8.5-8.5l-2.5 2.5m11 6l2.5-2.5a6 6 0 0 0-8.5-8.5"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M22 42L12 52"
      stroke="#64748B"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M48 16L24 40"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <rect
      x="46"
      y="12"
      width="6"
      height="8"
      rx="1"
      transform="rotate(45 46 12)"
      fill="rgba(6, 182, 212, 0.1)"
      stroke={MARCA.acero}
      strokeWidth="2"
    />
    <path
      d="M24 40l-4 4"
      stroke="#64748B"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

export const PlanesIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <rect
      x="14"
      y="14"
      width="36"
      height="38"
      rx="4"
      fill="rgba(16, 185, 129, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <line x1="14" y1="24" x2="50" y2="24" stroke="currentColor" strokeWidth="2.5" />
    <line
      x1="24"
      y1="10"
      x2="24"
      y2="16"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="40"
      y1="10"
      x2="40"
      y2="16"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="32" cy="38" r="8" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="32" cy="38" r="3" fill={MARCA.acero} />
  </svg>
);

export const PgrIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <path
      d="M32 10s14 4 14 18c0 12-14 24-14 24S18 40 18 28c0-14 14-18 14-18z"
      fill="rgba(245, 158, 11, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M32 20v10"
      stroke={MARCA.acero}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <circle cx="32" cy="36" r="2.5" fill={MARCA.acero} />
  </svg>
);

export const QrIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <rect
      x="22"
      y="10"
      width="20"
      height="40"
      rx="3"
      fill="rgba(139, 92, 246, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <line
      x1="26"
      y1="14"
      x2="38"
      y2="14"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="32" cy="44" r="2" fill={MARCA.acero} />
    <rect x="27" y="22" width="10" height="10" stroke="currentColor" strokeWidth="2" />
    <rect x="29" y="24" width="6" height="6" fill={MARCA.acero} />
  </svg>
);

export const MetricasIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <rect
      x="12"
      y="12"
      width="40"
      height="28"
      rx="3"
      fill="rgba(236, 72, 153, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path d="M24 40v8M40 40v8" stroke="currentColor" strokeWidth="2.5" />
    <line
      x1="20"
      y1="48"
      x2="44"
      y2="48"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="20"
      y1="32"
      x2="20"
      y2="24"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="26"
      y1="32"
      x2="26"
      y2="18"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="32"
      y1="32"
      x2="32"
      y2="28"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="38"
      y1="32"
      x2="38"
      y2="20"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line
      x1="44"
      y1="32"
      x2="44"
      y2="26"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const ReportesPdfIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <rect
      x="16"
      y="10"
      width="32"
      height="44"
      rx="4"
      fill="rgba(239, 68, 68, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M24 20h16M24 28h16M24 36h16"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M24 44h10"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M38 44l2 2 4-4"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ConfiguracionIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <circle
      cx="32"
      cy="32"
      r="8"
      fill="rgba(100, 116, 139, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <circle cx="32" cy="32" r="3" stroke={MARCA.acero} strokeWidth="2" />
    <path
      d="M32 20v4M32 40v4M20 32h4M40 32h4m-18.4-7.6l2.8 2.8m11.2 11.2l2.8 2.8m-14 0l-2.8 2.8M37.6 26.4l-2.8 2.8"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

// Carpeta con check — distinto del documento con checklist de
// "Nueva Inspección": esta representa un conjunto ya agrupado/completado
// (mías + de mi área), no un formulario en blanco.
export const LinternasIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    {/* Cabezal */}
    <path
      d="M20 18h10l16-8v44l-16-8H20a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z"
      fill="currentColor"
      fillOpacity={0.04}
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Haz de luz */}
    <path
      d="M50 22l8-5M50 32h9M50 42l8 5"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Interruptor */}
    <line
      x1="24"
      y1="28"
      x2="24"
      y2="36"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const CharlasIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    {/* Lo que se explica */}
    <path
      d="M14 8h36a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H36l-6 6v-6H14a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z"
      fill="currentColor"
      fillOpacity={0.04}
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M20 17h24M20 24h14" stroke={MARCA.acero} strokeWidth="2.5" strokeLinecap="round" />
    {/* El grupo que asiste */}
    <path
      d="M8 58a8 8 0 0 1 16 0M24 58a8 8 0 0 1 16 0M40 58a8 8 0 0 1 16 0"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="16" cy="45" r="3.5" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="32" cy="45" r="3.5" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="48" cy="45" r="3.5" stroke="currentColor" strokeWidth="2.5" />
  </svg>
);

export const MatrizIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <rect
      x="8"
      y="10"
      width="48"
      height="44"
      rx="4"
      fill="currentColor"
      fillOpacity={0.04}
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path d="M8 24h48M8 39h48M24 10v44M40 10v44" stroke="currentColor" strokeWidth="2" />
    {/* Lo que le toca a cada área */}
    <path
      d="M28 31l3 3 5-6M44 46l3 3 5-6M44 31l3 3 5-6"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FueraDeUsoIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    {/* Llave de boca, tachada */}
    <path
      d="M40 12a11 11 0 0 0-10 15L12 45a5 5 0 0 0 7 7l18-18a11 11 0 0 0 14-14l-7 7-7-2-2-7 7-6z"
      fill="currentColor"
      fillOpacity={0.04}
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M12 12l40 40" stroke={MARCA.acero} strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const MisInspeccionesIcon = (
  <svg width="45" height="45" viewBox="0 0 64 64" fill="none">
    <path
      d="M10 20a4 4 0 0 1 4-4h10l4 6h22a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V20z"
      fill="rgba(16, 185, 129, 0.04)"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M22 36l6 6 12-12"
      stroke={MARCA.acero}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
