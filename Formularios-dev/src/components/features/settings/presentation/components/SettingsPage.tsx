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

const SettingsPage: React.FC = () => {
  const router = useRouter();
  const settingsData: SettingCardData[] = [
    {
      id: "IRO-ISOP",
      title: "Inspecciones IRO's e ISOP",
      description: "Configura tus inspecciones y personaliza los formularios",
      icon: EditDocumentIcon,
      color: "#2196f3",
      items: ["Crear", "Editar", "Eliminar"],
    },
    {
      id: "Extintores",
      title: "Configuración de Extintores",
      description: "Gestiona tipos, ubicaciones y mantenimientos de extintores",
      icon: FireExtinguisherIcon,
      color: "#4caf50",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "Tag",
      title: "Tag",
      description: "Configura y administra los tags ",
      icon: TagIcon,
      color: "#ff9800",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "area",
      title: "Area",
      description: "Configura y administra las areas ",
      icon: DomanIcon,
      color: "#9c27b0",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "superintendencia",
      title: "Superintendencia",
      description: "Configura y administra las superintendencias ",
      icon: DomanIcon,
      color: "#f44336",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "trabajador",
      title: "Trabajador y Usuario",
      description: "Configura al trabajador y el usuario",
      icon: AccessibilityIcon,
      color: "#9c27b0",
      items: ["Tema claro/oscuro", "Colores", "Fuentes", "Layout"],
    },
    {
      id: "herramientas",
      title: "Configuracion herramientas y equipos",
      description: "Configura el template de las herramientas y equipos",
      icon: TagIcon,
      color: "#f44336",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "inventario-equipos",
      title: "Inventario de Equipos y Herramientas",
      description: "Administra el listado de herramientas, ubicaciones, clasificaciones y especificaciones dinámicas",
      icon: BuildIcon,
      color: "#009688",
      items: ["Equipos", "Ubicaciones", "Clasificaciones", "Campos dinámicos"],
    },
    {
      id: "matriz-inspecciones",
      title: "Matriz de inspecciones",
      description: "Qué inspecciona cada área: se marca lo que le toca y lo demás queda libre",
      icon: GridOnIcon,
      color: "#18364A",
      items: ["Por área", "Columnas", "Comparar con el inventario"],
    },
    {
      id: "paradas-planta",
      title: "Paradas de planta",
      description:
        "Los meses con parada de planta: en ellos se inspeccionan los equipos en estado «Parada de planta»",
      icon: EventBusyIcon,
      color: "#0369a1",
      items: ["Calendario", "Por mes", "Toda la planta"],
    },
    {
      id: "inspecciones/gestion",
      title: "Gestion de inspecciones de herramientas y equipos",
      description: "Configura y administra las inspecciones de herramientas y equipos",
      icon: EditDocumentIcon,
      color: "#f44336",
      items: ["Crear", "editar", "eliminar"],
    },
    {
      id: "auditoria",
      title: "Auditoría",
      description:
        "Quién hizo qué y cuándo. Se registra todo lo que modifica el sistema; las consultas de solo lectura no",
      icon: HistoryIcon,
      color: "#5c6bc0",
      items: ["Por usuario", "Por módulo", "Por fecha", "Solo fallos"],
    },
    {
      id: "textos",
      title: "Textos",
      description: "Cambia lo que dicen las burbujas del inicio y las tarjetas de Charlas, viendo cómo quedan",
      icon: TextFieldsIcon,
      color: "#52758A",
      items: ["Burbujas del inicio", "Charlas", "Cambios anteriores"],
    },
    {
      id: "bienvenida",
      title: "Pantalla de bienvenida",
      description:
        "Qué se ve mientras el sistema abre: mensaje, animación, consejos de seguridad y avisos por área",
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
        title="Configuración"
        description="Administra todas las configuraciones de tu cuenta y aplicación desde un solo lugar"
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
