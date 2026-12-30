"use client";

import React from "react";
import { Container } from "@mui/material";
import {
  FireExtinguisher as FireExtinguisherIcon,
  LocalOffer as TagIcon,
  EditDocument as EditDocumentIcon,
  Domain as DomanIcon,
  Accessibility as AccessibilityIcon,
  Build as BuildIcon,
  History as HistoryIcon,
  EventBusy as EventBusyIcon,
  GridOn as GridOnIcon,
  TextFields as TextFieldsIcon,
} from "@mui/icons-material";


import { SettingCardData } from "./SettingCard";
//import QuickActionsSection, { QuickActionData } from '@/components/organisms/quick-actin-section/QuickActionsSection';
import PageHeader from "@/components/layout/page-header/PageHeader";
import SettingsGrid from "./SettingsGrid";
import { useRouter } from "next/navigation";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

const SettingsPage: React.FC = () => {
  const router = useRouter();
  const settingsData: SettingCardData[] = [
    {
      id: "IRO-ISOP",
      texto: "iro-isop",
      icon: EditDocumentIcon,
      color: "#2196f3",
      items: ["Crear", "Editar", "Eliminar"],
    },
    {
      id: "Extintores",
      texto: "extintores",
      icon: FireExtinguisherIcon,
      color: "#4caf50",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "Tag",
      texto: "tag",
      icon: TagIcon,
      color: "#ff9800",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "area",
      texto: "area",
      icon: DomanIcon,
      color: "#9c27b0",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "superintendencia",
      texto: "superintendencia",
      icon: DomanIcon,
      color: "#f44336",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "trabajador",
      texto: "trabajador",
      icon: AccessibilityIcon,
      color: "#9c27b0",
      items: ["Tema claro/oscuro", "Colores", "Fuentes", "Layout"],
    },
    {
      id: "herramientas",
      texto: "herramientas",
      icon: TagIcon,
      color: "#f44336",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "inventario-equipos",
      texto: "inventario-equipos",
      icon: BuildIcon,
      color: "#009688",
      items: ["Equipos", "Ubicaciones", "Clasificaciones", "Campos dinámicos"],
    },
    {
      id: "matriz-inspecciones",
      texto: "matriz-inspecciones",
      icon: GridOnIcon,
      color: "#18364A",
      items: ["Por área", "Columnas", "Comparar con el inventario"],
    },
    {
      id: "paradas-planta",
      texto: "paradas-planta",
      icon: EventBusyIcon,
      color: "#0369a1",
      items: ["Calendario", "Por mes", "Toda la planta"],
    },
    {
      id: "inspecciones/gestion",
      texto: "inspecciones-gestion",
      icon: EditDocumentIcon,
      color: "#f44336",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "auditoria",
      texto: "auditoria",
      icon: HistoryIcon,
      color: "#5c6bc0",
      items: ["Por usuario", "Por módulo", "Por fecha", "Solo fallos"],
    },
    {
      id: "textos",
      texto: "textos",
      icon: TextFieldsIcon,
      color: "#52758A",
      items: ["Burbujas del inicio", "Charlas", "Cambios anteriores"],
    },
    {
      id: "bienvenida",
      texto: "bienvenida",
      icon: HistoryIcon,
      color: "#26a69a",
      items: ["Mensaje", "Animación", "Consejos", "Por área", "Mantenimiento"],
    },
    // {
    //   id: "integrations",
    //   title: "Integraciones",
    //   description: "Conecta con aplicaciones externas y administra APIs",
    //   icon: FlashOnIcon,
    //   color: "#ff5722",
    //   items: ["Apps conectadas", "API Keys", "Webhooks", "Sincronización"],
    // },
    // {
    //   id: "billing",
    //   title: "Facturación",
    //   description: "Administra tu suscripción, métodos de pago y historial de facturas",
    //   icon: LanguageIcon,
    //   color: "#3f51b5",
    //   items: ["Suscripción", "Métodos de pago", "Facturas", "Uso"],
    // },
    // {
    //   id: "advanced",
    //   title: "Configuración Avanzada",
    //   description: "Configuraciones técnicas, exportar datos y configuración de desarrollador",
    //   icon: SettingsIcon,
    //   color: "#607d8b",
    //   items: ["Exportar datos", "API", "Logs", "Configuración técnica"],
    // },
  ];

  //   const quickActionsData: QuickActionData[] = [
  //     {
  //       title: "Cambiar Contraseña",
  //       description: "Última actualización hace 3 meses",
  //       buttonText: "Cambiar",
  //       onButtonClick: () => console.log("Cambiar contraseña"),
  //     },
  //     {
  //       title: "Descargar Datos",
  //       description: "Exporta toda tu información",
  //       buttonText: "Descargar",
  //       onButtonClick: () => console.log("Descargar datos"),
  //     },
  //     {
  //       title: "Soporte",
  //       description: "¿Necesitas ayuda?",
  //       buttonText: "Contactar",
  //       onButtonClick: () => console.log("Contactar soporte"),
  //     },
  //   ];

  const handleSettingClick = (settingId: string) => {
    console.log(`Clicked setting: ${settingId}`);
    router.push(`/dashboard/config/${settingId}`);
    // Aquí puedes agregar navegación o abrir modales
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <PageHeader
        title={<TextoEditable clave="pagina.configuracion.titulo" />}
        description={<TextoEditable clave="pagina.configuracion.detalle" />}
      />

      <SettingsGrid
        settings={settingsData}
        onSettingClick={handleSettingClick}
      />

      {/* <QuickActionsSection actions={quickActionsData} /> */}
    </Container>
  );
};

export default SettingsPage;
