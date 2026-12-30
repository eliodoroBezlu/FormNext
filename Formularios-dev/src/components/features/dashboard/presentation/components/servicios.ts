import type { ReactNode } from "react";
import { MARCA } from "@/styles/marca";
import type { IdDeBurbuja } from "@/components/features/textos/domain/models/textos";
import {
  NuevaInspeccionIcon,
  HerramientasIcon,
  PlanesIcon,
  PgrIcon,
  QrIcon,
  MetricasIcon,
  ReportesPdfIcon,
  ConfiguracionIcon,
  MisInspeccionesIcon,
  LinternasIcon,
  CharlasIcon,
  FueraDeUsoIcon,
  MatrizIcon,
} from "./serviceIcons";

export interface Servicio {
  id: IdDeBurbuja;
  href: string;
  color: string;
  roles: string[];
  icon: ReactNode;
}

/**
 * Tarjetas de la rejilla «Servicios».
 *
 * **Ojo: esta es la tercera lista de «quién ve qué» del sistema.** Las otras
 * dos son `ROUTE_PERMISSIONS` (`lib/routePermissions.ts`, que es la que de
 * verdad bloquea) y los `requiredRoles` del menú lateral
 * (`layout/navigation/Navigation.tsx`). Cuando se añade un rol hay que tocar
 * las tres, y olvidar ésta no da error: simplemente deja la rejilla vacía,
 * como le pasó al rol `inspector`.
 *
 * Al añadir o cambiar `roles` aquí, compruebe que la ruta de `href` concede
 * lo mismo en `ROUTE_PERMISSIONS`: una tarjeta que lleva a una pantalla que
 * el middleware rechaza es peor que no mostrar la tarjeta.
 *
 * Los textos están en `features/textos` y se cambian en Configuración › Textos.
 */
export const SERVICIOS: Servicio[] = [
  {
    id: "inspeccion",
    href: "/dashboard/formularios-de-inspeccion",
    color: MARCA.acero,
    roles: ["admin", "supervisor", "tecnico", "superintendente"],
    icon: NuevaInspeccionIcon,
  },
  {
    id: "herramientas",
    href: "/dashboard/form-herra-equipos",
    color: MARCA.acero,
    // `inspector` e `inspector_asignado` van aquí porque la ruta ya se los
    // concede en ROUTE_PERMISSIONS. Faltaban solo en esta lista, así que el
    // menú lateral les mostraba la sección y el panel les dejaba la rejilla
    // de servicios vacía.
    roles: [
      "admin",
      "supervisor",
      "tecnico",
      "superintendente",
      "inspector",
      "inspector_asignado",
    ],
    icon: HerramientasIcon,
  },
  {
    id: "planes",
    href: "/dashboard/plan-accion",
    color: "#10B981",
    roles: ["admin", "supervisor", "superintendente"],
    icon: PlanesIcon,
  },
  {
    id: "pgr",
    href: "/dashboard/pgr",
    color: "#F59E0B",
    roles: ["admin", "superintendente"],
    icon: PgrIcon,
  },
  {
    id: "qr",
    href: "/dashboard/qr-generator",
    color: MARCA.acero,
    roles: ["admin"],
    icon: QrIcon,
  },
  {
    id: "reportes",
    href: "/dashboard/graphics/emergencyinspections",
    color: "#EC4899",
    roles: ["admin", "superintendente"],
    icon: MetricasIcon,
  },
  {
    id: "reportes-pdf",
    href: "/dashboard/reports/sistemas-de-emergencia",
    color: "#EF4444",
    roles: ["admin", "supervisor", "superintendente"],
    icon: ReportesPdfIcon,
  },
  {
    id: "configuracion",
    href: "/dashboard/config",
    color: "#64748B",
    roles: ["admin"],
    icon: ConfiguracionIcon,
  },
  {
    id: "mis-inspecciones",
    href: "/dashboard/mis-inspecciones",
    color: "#10B981",
    // Misma razón que en «Herramientas»: la ruta ya los admite.
    roles: [
      "admin",
      "supervisor",
      "superintendente",
      "tecnico",
      "inspector",
      "inspector_asignado",
    ],
    icon: MisInspeccionesIcon,
  },
  {
    id: "charlas",
    href: "/dashboard/charlas",
    color: MARCA.acero,
    // Los mismos que admite el servidor en `/charlas`.
    roles: ["admin", "supervisor", "superintendente", "tecnico", "inspector"],
    icon: CharlasIcon,
  },
  {
    id: "matriz-inspecciones",
    href: "/dashboard/config/matriz-inspecciones",
    color: MARCA.acero,
    // Igual que `/dashboard/config` y que el servidor.
    roles: ["admin"],
    icon: MatrizIcon,
  },
  {
    id: "fuera-de-uso",
    href: "/dashboard/equipos-fuera-de-uso",
    color: "#EF4444",
    // Los mismos que admite el servidor en `/equipos/fuera-de-uso`.
    roles: ["admin", "supervisor", "superintendente"],
    icon: FueraDeUsoIcon,
  },
  {
    id: "linternas",
    href: "/dashboard/linternas",
    color: "#F59E0B",
    // Supervisor y superintendente entran a aprobar reposiciones por pérdida.
    roles: ["admin", "supervisor", "superintendente"],
    icon: LinternasIcon,
  },
  {
    id: "spcc-prestamos",
    href: "/dashboard/spcc-prestamos",
    color: "#0EA5E9",
    // Piden supervisor y superintendente; entregar y devolver es del admin,
    // pero los tres necesitan ver en qué anda cada préstamo.
    roles: ["admin", "supervisor", "superintendente"],
    icon: LinternasIcon,
  },
];
