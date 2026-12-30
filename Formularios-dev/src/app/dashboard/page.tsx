// app/dashboard/page.tsx - Dashboard Principal Mejorado (SaaS Premium)

"use client";

import { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { MARCA } from "@/styles/marca";
import { alpha } from "@mui/material/styles";
import { useUserRole } from "@/hooks/useUserRole";
import { getMeAction } from "../actions/auth";
import { ActivityFeed } from "@/components/features/dashboard/presentation/components/ActivityFeed";
import {
  useConfigBienvenida,
  recordarArea,
  areaRecordada,
} from "@/components/features/bienvenida/application/hooks/useConfigBienvenida";
import { resolver } from "@/components/features/bienvenida/domain/models/Bienvenida";
import { useEsperaEnPantalla } from "@/components/features/bienvenida/application/hooks/useEsperaEnPantalla";
import { PantallaBienvenida } from "@/components/features/bienvenida/presentation/components/PantallaBienvenida";
import { BurbujaServicio } from "@/components/features/dashboard/presentation/components/BurbujaServicio";
import { SERVICIOS } from "@/components/features/dashboard/presentation/components/servicios";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

interface User {
  id: string;
  username: string;
  email?: string;
  fullName?: string;
  roles: string[];
  isTwoFactorEnabled: boolean;
}

export default function DashboardHome() {
  const { userRole, user: usuarioSesion } = useUserRole();

  /**
   * Aquí sí se sabe de quién es la sesión, así que el mensaje puede ser el de
   * su área. Se guarda para la próxima entrada: la pantalla de bienvenida se
   * dibuja antes de saber quién entra, y sin este recuerdo siempre vería el
   * mensaje general.
   */
  const config = useConfigBienvenida();
  const bienvenida = resolver(config, usuarioSesion?.area ?? areaRecordada());

  useEffect(() => {
    // Escribe en `localStorage`, no en el estado de React: no dispara ningún
    // render y por eso no es una cascada.
    if (usuarioSesion?.area) recordarArea(usuarioSesion.area);
  }, [usuarioSesion?.area]);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const espera = useEsperaEnPantalla(
    loading,
    bienvenida.duracionMinimaMs,
    bienvenida.duracionMaximaMs,
  );

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const userData = await getMeAction();
        if (userData) {
          setUser(userData);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("💥 Error al obtener los datos del usuario:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const getWelcomeMessage = () => {
    switch (userRole) {
      case "admin":
        return "Panel de Administrador — Gestión completa del sistema";
      case "supervisor":
        return "Panel de Supervisor — Revisión, control y aprobación";
      case "tecnico":
        return "Panel de Operador — Formularios de inspección y registro en planta";
      case "superintendente":
        return "Panel de Superintendente — Supervisión general y analíticas de planta";
      case "inspector":
      case "inspector_asignado":
        return "Panel de Inspector — Formularios de inspección asignados";
      default:
        return "Bienvenido al Dashboard";
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días";
    if (hour < 19) return "Buenas tardes";
    return "Buenas noches";
  };

  const hasAccess = (allowedRoles: string[]) => {
    if (!userRole) return false;
    return allowedRoles.includes(userRole);
  };

  if (loading || !user || espera.mostrar) {
    // Antes era una barra de progreso suelta, sin texto y distinta de la del
    // «Verificando sesión...». Ahora las dos son la misma pantalla configurable.
    return (
      <PantallaBienvenida
        contenido={bienvenida}
        pantallaCompleta={false}
        tarda={espera.tarda}
      />
    );
  }

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: "24px" }}
      className="fade-in"
    >
      {/* Header Premium */}
      <Box sx={{ mb: "4px" }}>
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: "6px" }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: "30px",
              fontWeight: 800,
              letterSpacing: "-.02em",
              margin: 0,
              color: "text.primary",
            }}
          >
            {getGreeting()},{" "}
            <Box component="span" sx={{ color: "primary.main" }}>
              {user.fullName || user.username}
            </Box>{" "}
            👋
          </Typography>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              color: "#fff",
              background: MARCA.petroleo,
              padding: "4px 10px",
              borderRadius: "8px",
              letterSpacing: ".02em",
            }}
          >
            {userRole ? userRole.toUpperCase() : "INVITADO"}
          </span>
        </Box>
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", fontSize: "14px" }}
        >
          {getWelcomeMessage()}
        </Typography>
      </Box>

      {/* Título de Servicios del Sistema (Estilo de la imagen con línea horizontal que se extiende) */}
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1, mt: 2 }}
      >
        <Box sx={{ width: "12px", height: "2.5px", bgcolor: "primary.main" }} />
        <Typography
          variant="h3"
          sx={{
            fontSize: "22px",
            fontWeight: 700,
            color: "primary.main",
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          <TextoEditable clave="pagina.inicio-servicios.titulo" />
        </Typography>
        <Box
          sx={{ flex: 1, height: "1.5px", bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15) }}
        />
      </Box>

      {/* Grid de Servicios Circulares */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: { xs: "center", md: "flex-start" },
          gap: { xs: "12px", sm: "28px" },
          mb: 4,
          mt: 1,
        }}
      >
        {SERVICIOS.filter((s) => hasAccess(s.roles)).map((s) => (
          <BurbujaServicio
            key={s.id}
            titulo={<TextoEditable clave={`inicio.${s.id}.titulo`} />}
            detalle={<TextoEditable clave={`inicio.${s.id}.detalle`} />}
            icono={s.icon}
            color={s.color}
            href={s.href}
          />
        ))}
      </Box>

      {/* ✅ Feed de Actividad Reciente */}
      <ActivityFeed />
    </Box>
  );
}
