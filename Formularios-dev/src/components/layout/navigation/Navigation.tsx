import React, { useState } from "react";
import { List, Divider, ListSubheader, Collapse, Box } from "@mui/material";
import { NavigationItem, type IconName } from "./NavigationItem";
import { usePathname, useRouter } from "next/navigation";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import {
  Role,
  UserRole,
  esRolRestringido,
  tieneRolExacto,
} from "@/lib/routePermissions";
import { useUserRole } from "@/hooks/useUserRole";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";
import type { ClaveDeTexto } from "@/components/features/textos/domain/models/textos";

type NavigationItemBase = {
  kind?: "header" | "divider";
  texto?: ClaveDeTexto;
  segment?: string;
  icon?: IconName;
  children?: NavigationItem[];
  requiredRoles?: UserRole[];
  excludeRoles?: UserRole[];
  /** El rol se exige tal cual, sin jerarquía: para roles exclusivos. */
  exacto?: boolean;
};

export type NavigationItem =
  | { kind: "header"; texto: ClaveDeTexto }
  | { kind: "divider" }
  | (NavigationItemBase & {
      segment: string;
      texto: ClaveDeTexto;
      icon: IconName;
      children?: NavigationItem[];
      requiredRoles?: UserRole[];
      excludeRoles?: UserRole[];
      exacto?: boolean;
    });

export const NAVIGATION: NavigationItem[] = [
  {
    kind: "header",
    texto: "menu.seccion-principal.titulo",
  },
  {
    segment: "",
    texto: "menu.inicio.titulo",
    icon: "dashboard",
  },
  {
    segment: "config",
    texto: "menu.config.titulo",
    icon: "settings",
    requiredRoles: [Role.ADMIN],
  },
  {
    segment: "formularios-de-inspeccion",
    texto: "menu.formularios-de-inspeccion.titulo",
    icon: "description",
  },
  {
    segment: "form-herra-equipos",
    texto: "menu.form-herra-equipos.titulo",
    icon: "description",
    requiredRoles: [
      Role.ADMIN,
      Role.SUPER_ADMIN,
      Role.SUPERINTENDENTE,
      Role.SUPERVISOR,
      Role.TECNICO,
      Role.INSPECTOR,
      Role.INSPECTOR_ASIGNADO,
    ],
  },
  {
    segment: "mis-inspecciones",
    texto: "menu.mis-inspecciones.titulo",
    icon: "description",
    requiredRoles: [
      Role.ADMIN,
      Role.SUPER_ADMIN,
      Role.SUPERINTENDENTE,
      Role.SUPERVISOR,
      Role.TECNICO,
      Role.INSPECTOR,
      Role.INSPECTOR_ASIGNADO,
    ],
  },
  {
    segment: "plan-accion",
    texto: "menu.plan-accion.titulo",
    icon: "settings",
    requiredRoles: [Role.ADMIN, Role.SUPERVISOR, Role.SUPERINTENDENTE],
  },
  {
    segment: "matriz-riesgos",
    texto: "menu.matriz-riesgos.titulo",
    icon: "description",
    requiredRoles: [Role.ADMIN, Role.SUPERVISOR, Role.SUPERINTENDENTE],
  },
  {
    segment: "pgr",
    texto: "menu.pgr.titulo",
    icon: "settings",
    requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE],
  },
  {
    segment: "charlas",
    texto: "menu.charlas.titulo",
    icon: "description",
  },
  {
    segment: "linternas",
    texto: "menu.linternas.titulo",
    icon: "layers",
    // Supervisor y superintendente entran por las aprobaciones de pérdida,
    // aunque no puedan registrar entregas: la ruta hija tiene su propia regla.
    requiredRoles: [Role.ADMIN, Role.SUPERVISOR, Role.SUPERINTENDENTE],
  },
  {
    segment: "monitoreo-equipos",
    texto: "menu.monitoreo-equipos.titulo",
    icon: "barChart",
    // Solo Confiabilidad y quien se nombre: ni admin lo ve sin el rol.
    requiredRoles: [Role.MONITOREO_CONFIABILIDAD],
    exacto: true,
  },
  {
    segment: "servicio-formularios",
    texto: "menu.servicio-formularios.titulo",
    icon: "description",
    // Mientras se prueba la integración: solo admin.
    requiredRoles: [Role.ADMIN],
  },
  {
    kind: "divider",
  },
  {
    kind: "header",
    texto: "menu.seccion-analisis.titulo",
  },
  {
    segment: "graphics",
    texto: "menu.graphics.titulo",
    icon: "barChart",
    requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE],
    children: [
      {
        segment: "emergencyinspections",
        texto: "menu.graphics-emergencyinspections.titulo",
        icon: "description",
        requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE],
      },
      {
        segment: "inspectionschedule",
        texto: "menu.graphics-inspectionschedule.titulo",
        icon: "description",
        requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE],
      },
      {
        segment: "herramientas",
        texto: "menu.graphics-herramientas.titulo",
        icon: "description",
      },
      {
        segment: "pgr",
        texto: "menu.graphics-pgr.titulo",
        icon: "description",
        requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE],
      },
    ],
  },
  {
    segment: "reports",
    texto: "menu.reports.titulo",
    icon: "barChart",
    requiredRoles: [
      Role.ADMIN,
      Role.SUPERINTENDENTE,
      Role.SUPERVISOR,
      Role.INSPECTOR_ASIGNADO,
    ],
    children: [
      {
        segment: "sistemas-de-emergencia",
        texto: "menu.reports-sistemas-de-emergencia.titulo",
        icon: "description",
        requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE, Role.SUPERVISOR],
      },
      {
        segment: "report-iro-isop",
        texto: "menu.reports-report-iro-isop.titulo",
        icon: "description",
        requiredRoles: [Role.ADMIN, Role.SUPERINTENDENTE, Role.SUPERVISOR],
      },
      {
        segment: "report-herra-equipos",
        texto: "menu.reports-report-herra-equipos.titulo",
        icon: "description",
        requiredRoles: [
          Role.ADMIN,
          Role.SUPERINTENDENTE,
          Role.SUPERVISOR,
          Role.INSPECTOR_ASIGNADO,
        ],
      },
    ],
  },
];

export function Navigation({ onNavigate }: { onNavigate: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState<{ [key: string]: boolean }>({});
  const { hasAnyRole, userRole, user } = useUserRole();
  const roles = user?.roles;

  const handleClick = (segment: string) => {
    setOpen((prevOpen) => ({ ...prevOpen, [segment]: !prevOpen[segment] }));
  };

  const resetOpenMenus = () => {
    setOpen({});
  };

  const canViewItem = (item: NavigationItem): boolean => {
    if (item.kind === "header" || item.kind === "divider") return true;

    if (item.excludeRoles && userRole && item.excludeRoles.includes(userRole)) {
      return false;
    }

    // Un ítem sin `requiredRoles` es visible para todos… salvo para los roles
    // restringidos, que solo ven lo que se les asigna explícitamente. Sin esta
    // regla, cualquier ítem al que se le olvide poner `requiredRoles` queda
    // expuesto — que es exactamente lo que pasaba con "Formularios de
    // Inspección de Seguridad".
    if (!item.requiredRoles || item.requiredRoles.length === 0) {
      return !esRolRestringido(roles);
    }

    // Un rol exclusivo no se hereda: la jerarquía lo daría a admin.
    if (item.exacto) return tieneRolExacto(roles, item.requiredRoles);

    // Los roles restringidos se evalúan contra sus roles reales, nunca contra
    // `ROLE_HIERARCHY`: una jerarquía que absorbe hacia arriba no sabe
    // expresar «ve menos».
    if (esRolRestringido(roles)) {
      return tieneRolExacto(roles, item.requiredRoles);
    }

    return hasAnyRole(item.requiredRoles);
  };

  const renderNavItems = (
    items: NavigationItem[],
    parentSegment = "",
    level = 0,
  ) => {
    return items.filter(canViewItem).map((item, index) => {
      if (item.kind === "header") {
        return <ListSubheader key={index}>
            <TextoEditable clave={item.texto} />
          </ListSubheader>;
      }
      if (item.kind === "divider") {
        return <Divider key={index} />;
      }

      const fullSegment = parentSegment
        ? `${parentSegment}/${item.segment}`
        : item.segment;
      const fullPath = `/dashboard/${fullSegment}`;

      const visibleChildren = item.children?.filter(canViewItem) || [];
      const hasChildren = visibleChildren.length > 0;

      return (
        <React.Fragment key={index}>
          <NavigationItem
            title={<TextoEditable clave={item.texto} />}
            icon={item.icon}
            selected={pathname === fullPath}
            onClick={() => {
              if (hasChildren) {
                handleClick(fullSegment);
              } else {
                router.push(fullPath);
                resetOpenMenus();
                onNavigate();
              }
            }}
          >
            {hasChildren &&
              (open[fullSegment] ? <ExpandLess /> : <ExpandMore />)}
          </NavigationItem>
          {hasChildren && (
            <Collapse in={open[fullSegment]} timeout="auto" unmountOnExit>
              <List
                component="div"
                disablePadding
                sx={{ paddingLeft: level > 0 ? 2 : 3 }}
              >
                {renderNavItems(visibleChildren, fullSegment, level + 1)}
              </List>
            </Collapse>
          )}
        </React.Fragment>
      );
    });
  };

  return (
    <Box className="navigation-container">
      <List>{renderNavItems(NAVIGATION)}</List>
    </Box>
  );
}
