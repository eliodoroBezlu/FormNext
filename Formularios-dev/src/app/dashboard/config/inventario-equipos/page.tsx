'use client'

import React from "react"
import { Container } from "@mui/material"
import {
  Build as BuildIcon,
  Place as PlaceIcon,
  Category as CategoryIcon,
  ListAlt as ListAltIcon,
} from "@mui/icons-material"
import { useRouter } from "next/navigation"

import PageHeader from "@/components/layout/page-header/PageHeader"
import SettingsGrid from "@/components/features/settings/presentation/components/SettingsGrid"
import { SettingCardData } from "@/components/features/settings/presentation/components/SettingCard"
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export default function InventarioEquiposConfigMenu() {
  const router = useRouter()

  const settingsData: SettingCardData[] = [
    {
      id: "equipos",
      texto: "inventario-lista",
      icon: BuildIcon,
      color: "#2196f3",
      items: ["Listar", "Crear", "Editar", "Migrar Excel"],
    },
    {
      id: "ubicaciones",
      texto: "inventario-ubicaciones",
      icon: PlaceIcon,
      color: "#4caf50",
      items: ["Listar", "Crear", "Editar", "Eliminar"],
    },
    {
      id: "clasificaciones",
      texto: "inventario-clasificaciones",
      icon: CategoryIcon,
      color: "#ff9800",
      items: ["Listar", "Crear", "Editar", "Eliminar"],
    },
    {
      id: "config-formulario",
      texto: "inventario-config-formulario",
      icon: ListAltIcon,
      color: "#9c27b0",
      items: ["Crear tipos", "Características", "Obsoletas"],
    },
  ]

  const handleSettingClick = (settingId: string) => {
    router.push(`/dashboard/config/inventario-equipos/${settingId}`)
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <PageHeader
        title={<TextoEditable clave="pagina.inventario-inicio.titulo" />}
        description={<TextoEditable clave="pagina.inventario-inicio.detalle" />}
      />

      <SettingsGrid
        settings={settingsData}
        onSettingClick={handleSettingClick}
      />
    </Container>
  )
}
