"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  Box,
  CssBaseline,
  Drawer,
  Toolbar,
  AppBar,
  IconButton,
  ThemeProvider,
  Menu,
  MenuItem,
  Divider,
  Typography,
  Avatar,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import CloseIcon from "@mui/icons-material/Close";
import LockResetIcon from "@mui/icons-material/LockReset";
import EditIcon from "@mui/icons-material/Edit";
import { Navigation } from "@/components/layout/navigation/Navigation";
import { lightTheme, darkTheme } from "../../styles/theme";
import { ConfirmacionProvider } from "@/components/ui/feedback/Confirmacion";
import { alpha } from "@mui/material/styles";
import { MARCA, superficieDeMarca } from "../../styles/marca";
import { LogoutButton } from "@/components/features/auth/presentation/components/LogoutButton";
import { CambiarClaveDialog } from "@/components/features/auth/presentation/components/CambiarClaveDialog";
import { useUserRole } from "@/hooks/useUserRole";
import { DynamicBreadcrumbs } from "@/components/layout/navigation/DynamicBreadcrumbs";
import { EdicionDeTextos } from "@/components/features/textos/presentation/components/EdicionDeTextos";
import { activarEdicion, useModoEdicion } from "@/components/features/textos/application/hooks/useModoEdicion";
import { Role } from "@/lib/routePermissions";
import { NotificationBell } from "@/components/features/dashboard/presentation/components/NotificationBell";

const drawerWidth = 300;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [cambiandoClave, setCambiandoClave] = useState(false);
  const { user, hasRole } = useUserRole();
  const editaTextos = hasRole(Role.ADMIN);
  const { activo: editandoTextos } = useModoEdicion();

  /**
   * Este efecto **sí** debe quedarse, aunque el linter avise.
   *
   * `localStorage` no existe en el servidor, así que el tema elegido no se
   * puede conocer durante el render de servidor ni en el primer render del
   * cliente: si lo leyéramos antes, el HTML del servidor y el del cliente no
   * coincidirían y React tiraría un error de hidratación.
   *
   * El patrón correcto es justamente este: pintar una vez sin tema, y en un
   * efecto —que solo corre en el cliente, después de hidratar— leer la
   * preferencia y marcar `mounted`. Reescribirlo para callar el aviso
   * reintroduciría el desajuste de hidratación.
   */
  useEffect(() => {
    const savedTheme = localStorage.getItem("darkMode");
    if (savedTheme) setDarkMode(savedTheme === "true");
    setMounted(true);
  }, []);

  const handleDrawerToggle = () => setOpen(!open);

  const handleThemeToggle = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", String(newMode));
  };

  const handleUserMenuOpen = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleUserMenuClose = () => setAnchorEl(null);

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (!mounted) {
    return (
      <ConfirmacionProvider>
        <div style={{ visibility: "hidden" }}>{children}</div>
      </ConfirmacionProvider>
    );
  }

  const currentTheme = darkMode ? darkTheme : lightTheme;

  return (
    <ThemeProvider theme={currentTheme}>
      <CssBaseline />
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        {/* AppBar superior con Glassmorphism y botón de menú visible siempre */}
        <AppBar
          position="fixed"
          sx={{
            zIndex: (theme) => theme.zIndex.drawer + 2, // Por encima del drawer para mantenerlo accesible
            background: (theme) => alpha(superficieDeMarca(theme.palette.mode), 0.96),
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton
                color="inherit"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 800 }}>
                Sistema de Inspecciones
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <IconButton color="inherit" onClick={handleThemeToggle} size="medium">
                {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>

              {/* ✅ Campana de Notificaciones para Supervisores */}
              <NotificationBell />

              <Box
                onClick={handleUserMenuOpen}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  cursor: "pointer",
                  p: "5px 12px 5px 5px",
                  borderRadius: "24px",
                  background: "rgba(255, 255, 255, 0.14)",
                  transition: "background 0.15s",
                  "&:hover": {
                    background: "rgba(255, 255, 255, 0.26)",
                  },
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: "#ffffff",
                    color: MARCA.petroleo,
                    width: 34,
                    height: 34,
                    fontSize: "13px",
                    fontWeight: 700,
                  }}
                >
                  {getInitials(user?.fullName || user?.username)}
                </Avatar>
                <Box sx={{ display: { xs: "none", sm: "block" }, lineHeight: 1.1 }}>
                  <Typography
                    sx={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#ffffff",
                    }}
                  >
                    {user?.fullName || user?.username || "Usuario"}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "11px",
                      opacity: 0.8,
                      color: "#ffffff",
                    }}
                  >
                    {user?.roles?.[0] || "Administrador"}
                  </Typography>
                </Box>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </Box>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleUserMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                PaperProps={{
                  sx: {
                    mt: 1,
                    minWidth: 180,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                    borderRadius: 3,
                  },
                }}
              >
                <MenuItem disabled sx={{ opacity: 0.8, fontSize: "0.85rem", fontWeight: 600 }}>
                  Sesión: {user?.roles?.[0] || "Ninguno"}
                </MenuItem>
                <Divider />
                {/* La cuenta compartida de inspector no tiene contraseña propia. */}
                {user && !user.cuentaCompartida && (
                  <MenuItem
                    onClick={() => {
                      handleUserMenuClose();
                      setCambiandoClave(true);
                    }}
                  >
                    <ListItemIcon>
                      <LockResetIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Cambiar contraseña</ListItemText>
                  </MenuItem>
                )}
                {editaTextos && (
                  <MenuItem
                    onClick={() => {
                      handleUserMenuClose();
                      activarEdicion(!editandoTextos);
                    }}
                  >
                    <ListItemIcon>
                      <EditIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{editandoTextos ? "Terminar de editar textos" : "Editar textos"}</ListItemText>
                  </MenuItem>
                )}
                <LogoutButton onClose={handleUserMenuClose} />
              </Menu>
              {/* Fuera del Menu: al cerrarse, el Menu desmonta su contenido. */}
              <CambiarClaveDialog
                open={cambiandoClave}
                onClose={() => setCambiandoClave(false)}
              />
            </Box>
          </Toolbar>
        </AppBar>

        {/* Drawer único para todos los dispositivos (temporal) */}
        <Drawer
          variant="temporary"
          open={open}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              borderRight: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            },
          }}
        >
          <Toolbar sx={{ display: "flex", justifyContent: "space-between", px: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1.5,
                  bgcolor: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                }}
              >
                🛡️
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: "text.primary" }}>
                San Cristóbal
              </Typography>
            </Box>
            <IconButton onClick={handleDrawerToggle}>
              <CloseIcon />
            </IconButton>
          </Toolbar>
          <Divider />
          <Navigation onNavigate={handleDrawerToggle} />
        </Drawer>

        {/* Contenido principal ocupando todo el ancho */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 4 },
            bgcolor: "background.default",
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <Toolbar />
          <Box className="fade-in" sx={{ flexGrow: 1 }}>
            <DynamicBreadcrumbs />
            {/* Diálogo de confirmación del sistema (`useConfirmar`), con el tema del panel. */}
            <ConfirmacionProvider>{children}</ConfirmacionProvider>
          </Box>
        </Box>
        <EdicionDeTextos puedeEditar={editaTextos} />
      </Box>
    </ThemeProvider>
  );
}