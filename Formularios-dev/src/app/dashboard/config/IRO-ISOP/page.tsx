"use client"

import { useCallback, useState, useEffect } from "react"
import { Box, Typography, Grid, Fab, Tabs, Tab, Alert, CircularProgress, Chip, Button, Snackbar } from "@mui/material"
import { Add, Edit, Delete, Description, Visibility, ContentCopy, Publish, History } from "@mui/icons-material"
import { FormInstance, FormTemplate } from "@/types/formTypes"
import { deleteTemplate, getTemplates, getTemplateById } from "@/lib/actions/template-actions"
import { FormBuilder } from "@/components/features/form-builder/presentation/components/FormBuilder"
import { InspectionFormIroIsop } from "@/components/features/iro-isop/InspectionFormIroIsop"
import { TemplateCard } from "@/components/ui/cards/TemplateCard"
import { BaseCard } from "@/components/ui/cards/BaseCard"
import { versionadoTemplatesAdapter } from "@/components/features/form-builder/infrastructure/adapters/templateAdapter"
import { useVersionadoPlantilla } from "@/hooks/useVersionadoPlantilla"
import {
  DialogoHistorialRevisiones,
  DialogoPublicarRevision,
  DialogoRevisionBloqueada,
} from "@/components/ui/versionado/DialogosVersionado"
import { estadoDeRevision } from "@/types/versionado"
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

interface CustomForm {
  id: string
  title: string
  description?: string
  category: string
  createdBy: string
  createdAt: Date
  status: 'draft' | 'published' | 'archived'
  tags?: string[]
  type: 'manual' | 'imported' | 'copied'
}

export default function HomePage() {
  const [templates, setTemplates] = useState<FormTemplate[]>([])
  const [customForms, setCustomForms] = useState<CustomForm[]>([])
  const [instances, setInstances] = useState<FormInstance[]>([])
  const [currentView, setCurrentView] = useState<"list" | "create" | "edit" | "view" | "form" | "create-custom">("list")
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null)
  const [selectedCustomForm, setSelectedCustomForm] = useState<CustomForm | null>(null)
  const [tabValue, setTabValue] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  /** Solo consulta y devuelve; no toca el estado. */
  // Vigentes y borradores: la pestaña de administración muestra los dos; la
  // de crear formularios filtra solo las vigentes (ver `plantillasVisibles`).
  const consultarTemplates = useCallback(
    () => getTemplates({ isActive: true, incluirBorradores: true }),
    [],
  )

  const aplicar = useCallback(
    (result: Awaited<ReturnType<typeof consultarTemplates>>) => {
      if (result.success) {
        setTemplates(result.data as FormTemplate[])
        setError(null)
        return
      }
      setError(result.error || "Error al cargar los templates")
    },
    [],
  )

  const avisarFallo = useCallback((error: unknown) => {
    setError(
      mensajeParaUsuario(error, "Error al cargar los templates"),
    )
  }, [])

  /** Recarga a peticion, tras crear o editar un template. */
  const loadTemplates = useCallback(async () => {
    setLoading(true)
    try {
      aplicar(await consultarTemplates())
    } catch (error) {
      avisarFallo(error)
    } finally {
      setLoading(false)
    }
  }, [consultarTemplates, aplicar, avisarFallo])

  // Cargar templates al montar el componente.
  useEffect(() => {
    // La promesa se encadena aqui: llamar a la funcion `async` haria que el
    // analizador viera su `setLoading(true)` como setState sincrono.
    // (`loadCustomForms` se elimino: asignaba [] a un estado que ya era [].)
    let vigente = true

    consultarTemplates()
      .then((result) => {
        if (vigente) aplicar(result)
      })
      .catch((error: unknown) => {
        if (vigente) avisarFallo(error)
      })
      .finally(() => {
        if (vigente) setLoading(false)
      })

    return () => {
      vigente = false
    }
  }, [consultarTemplates, aplicar, avisarFallo])

  const versionado = useVersionadoPlantilla({
    adaptador: versionadoTemplatesAdapter,
    alCambiar: loadTemplates,
  })

  /**
   * Pestaña «Crear Formularios»: solo la revisión vigente, que es la que se
   * usa para inspeccionar. En «Gestionar Plantillas», vigente y borrador de
   * cada código, uno al lado del otro.
   */
  const plantillasVisibles = (tabValue === 1
    ? templates.filter((t) => estadoDeRevision(t) === "vigente")
    : [...templates]
  ).sort((a, b) => a.code.localeCompare(b.code) || (estadoDeRevision(a) === "vigente" ? -1 : 1))

  const tieneBorrador = (code: string) =>
    templates.some((t) => t.code === code && estadoDeRevision(t) === "borrador")

  const handleCreateTemplate = () => {
    setSelectedTemplate(null)
    setCurrentView("create")
  }

  const handleViewTemplate = async (template: FormTemplate) => {
    setLoadingDetail(true)
    setError(null)
    
    try {
      // Cargar el template completo con todos los detalles
      const result = await getTemplateById(template._id)
      
      if (result.success && result.data) {
        setSelectedTemplate(result.data as FormTemplate)
        setCurrentView("view")
      } else {
        setError(result.error || "Error al cargar el template")
      }
    } catch (err) {
      setError(mensajeParaUsuario(err, "Error al cargar el template"))
    } finally {
      setLoadingDetail(false)
    }
  }

  const handleEditTemplate = async (template: FormTemplate) => {
    setLoadingDetail(true)
    setError(null)
    
    try {
      // Cargar el template completo con todos los detalles
      const result = await getTemplateById(template._id)
      
      if (result.success && result.data) {
        setSelectedTemplate(result.data as FormTemplate)
        setCurrentView("edit")
      } else {
        setError(result.error || "Error al cargar el template")
      }
    } catch (err) {
      setError(mensajeParaUsuario(err, "Error al cargar el template"))
    } finally {
      setLoadingDetail(false)
    }
  }

  const handleEditCustomForm = (customForm: CustomForm) => {
    setSelectedCustomForm(customForm)
    setCurrentView("create-custom")
  }

  const confirmar = useConfirmar();
  const handleDeleteTemplate = async (templateId: string) => {
    if (!await confirmar("¿Estás seguro de que deseas eliminar este template?")) {
      return
    }

    try {
      const result = await deleteTemplate(templateId)

      if (result.success) {
        await loadTemplates()
      } else {
        setError(result.error || "Error al eliminar el template")
      }
    } catch (err) {
      setError(mensajeParaUsuario(err, "Error al eliminar el template"))
    }
  }

  const handleDeleteCustomForm = async (customFormId: string) => {
    if (!await confirmar("¿Estás seguro de que deseas eliminar este formulario personalizado?")) {
      return
    }

    try {
      setCustomForms(prev => prev.filter(form => form.id !== customFormId))
      console.log("Eliminando formulario personalizado:", customFormId)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar el formulario personalizado")
    }
  }

  const handleSaveTemplate = async () => {
    await loadTemplates()
    setCurrentView("list")
    setSelectedTemplate(null)
  }

  const handleCreateForm = (template: FormTemplate) => {
    setSelectedTemplate(template)
    setCurrentView("form")
  }

  const handleUseCustomForm = (customForm: CustomForm) => {
    console.log("Usando formulario personalizado:", customForm)
  }

  const handleSaveInstance = (instance: FormInstance) => {
    setInstances([...instances, instance])
    setCurrentView("list")
    setSelectedTemplate(null)
    console.log("Formulario guardado:", instance)
  }

  const handleCancel = () => {
    setCurrentView("list")
    setSelectedTemplate(null)
    setSelectedCustomForm(null)
  }

  /** Crea la revisión siguiente y la abre directamente en el editor. */
  const crearYEditarRevision = async (template: FormTemplate) => {
    const borrador = await versionado.crearRevision(template)
    if (borrador) await handleEditTemplate(borrador as FormTemplate)
  }

  // Función para generar las acciones de templates según el contexto
  const getTemplateActions = (template: FormTemplate) => {
    if (tabValue === 0) {
      // Tab de "Gestionar Plantillas" - acciones de administración
      const estado = estadoDeRevision(template)
      return [
        {
          label: "Ver",
          icon: <Visibility />,
          onClick: () => handleViewTemplate(template),
          variant: "outlined" as const,
          size: "small" as const
        },
        {
          // Una vigente ya usada no se edita: el hook pregunta al backend y,
          // si no se puede, ofrece crear una revisión nueva.
          label: "Editar",
          icon: <Edit />,
          onClick: () => versionado.pedirEdicion(template, () => handleEditTemplate(template)),
          variant: "outlined" as const,
          size: "small" as const
        },
        ...(estado === "vigente" && !tieneBorrador(template.code)
          ? [{
              label: "Nueva revisión",
              icon: <ContentCopy />,
              onClick: () => crearYEditarRevision(template),
              variant: "outlined" as const,
              size: "small" as const,
              disabled: versionado.trabajando,
            }]
          : []),
        ...(estado === "borrador"
          ? [{
              label: "Publicar",
              icon: <Publish />,
              onClick: () => versionado.pedirPublicacion(template),
              variant: "contained" as const,
              color: "success" as const,
              size: "small" as const
            }]
          : []),
        {
          label: "Historial",
          icon: <History />,
          onClick: () => versionado.verHistorial(template),
          variant: "outlined" as const,
          size: "small" as const
        },
        {
          label: estado === "borrador" ? "Descartar" : "Eliminar",
          icon: <Delete />,
          onClick: () => handleDeleteTemplate(template._id),
          variant: "outlined" as const,
          color: "error" as const,
          size: "small" as const
        }
      ]
    } else {
      // Tab de "Crear Formularios" - acción de creación
      return [
        {
          label: "Crear Formulario",
          icon: <Add />,
          onClick: () => handleCreateForm(template),
          variant: "contained" as const,
          fullWidth: true
        }
      ]
    }
  }

  // Función para generar las acciones de formularios personalizados
  const getCustomFormActions = (customForm: CustomForm) => {
    if (tabValue === 0) {
      // Tab de "Gestionar Plantillas" - acciones de administración
      return [
        {
          label: "Editar",
          icon: <Edit />,
          onClick: () => handleEditCustomForm(customForm),
          variant: "outlined" as const,
          size: "small" as const
        },
        {
          label: "Eliminar",
          icon: <Delete />,
          onClick: () => handleDeleteCustomForm(customForm.id),
          variant: "outlined" as const,
          color: "error" as const,
          size: "small" as const
        }
      ]
    } else {
      // Tab de "Crear Formularios" - acción de uso
      return [
        {
          label: "Usar Formulario",
          icon: <Description />,
          onClick: () => handleUseCustomForm(customForm),
          variant: "contained" as const,
          fullWidth: true
        }
      ]
    }
  }

  const renderCustomFormContent = (customForm: CustomForm) => {
    const formatDate = (date: Date) => {
      return new Intl.DateTimeFormat('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(date)
    }

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'published': return 'success'
        case 'draft': return 'warning'
        case 'archived': return 'default'
        default: return 'default'
      }
    }

    const getStatusLabel = (status: string) => {
      switch (status) {
        case 'published': return 'Publicado'
        case 'draft': return 'Borrador'
        case 'archived': return 'Archivado'
        default: return status
      }
    }

    const getTypeLabel = (type: string) => {
      switch (type) {
        case 'manual': return 'Manual'
        case 'imported': return 'Importado'
        case 'copied': return 'Copia'
        default: return type
      }
    }

    return (
      <>
        {customForm.description && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {customForm.description}
          </Typography>
        )}
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          <strong>Categoría:</strong> {customForm.category}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          <strong>Creado por:</strong> {customForm.createdBy}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          <strong>Fecha:</strong> {formatDate(customForm.createdAt)}
        </Typography>

        <Box mt={1} display="flex" flexWrap="wrap" gap={0.5}>
          <Chip 
            label={getStatusLabel(customForm.status)} 
            size="small" 
            color={getStatusColor(customForm.status)}
            variant="outlined"
          />
          
          <Chip 
            label={getTypeLabel(customForm.type)} 
            size="small" 
            color="info"
            variant="outlined"
          />
          
          {customForm.tags?.map((tag, index) => (
            <Chip 
              key={index} 
              label={tag} 
              size="small" 
              variant="outlined" 
            />
          ))}
        </Box>
      </>
    )
  }

  // Loading detail state
  if (loadingDetail) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2 }}>
          Cargando detalles del template...
        </Typography>
      </Box>
    )
  }

  // View mode
  if (currentView === "view" && selectedTemplate) {
    return (
      <FormBuilder 
        template={selectedTemplate} 
        onSave={handleSaveTemplate} 
        onCancel={handleCancel}
        mode="view" 
      />
    )
  }

  // Create/Edit modes
  if (currentView === "create" || currentView === "edit") {
    return (
      <FormBuilder 
        template={selectedTemplate} 
        onSave={handleSaveTemplate} 
        onCancel={handleCancel}
        mode={currentView} 
      />
    )
  }

  if (currentView === "create-custom") {
    return (
      <Box p={3}>
        <Typography variant="h4" gutterBottom>
          {selectedCustomForm ? 'Editar' : 'Crear'} Formulario Personalizado
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Aquí iría tu editor de formularios personalizados
        </Typography>
        <Button 
          variant="outlined" 
          onClick={handleCancel}
        >
          Volver
        </Button>
      </Box>
    )
  }

  if (currentView === "form" && selectedTemplate) {
    return (
      <InspectionFormIroIsop 
        template={selectedTemplate} 
        onSave={handleSaveInstance} 
        onCancel={handleCancel}
      />
    )
  }

  // Main list view
  return (
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h3" gutterBottom>
          <TextoEditable clave="pagina.plantillas-iro-isop.titulo" />
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          <TextoEditable clave="pagina.plantillas-iro-isop.detalle" />
        </Typography>
      </Box>

      {/* Mostrar errores globales */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box mb={3}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Gestionar Plantillas" />
          <Tab label="Crear Formularios" />
        </Tabs>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Cargando contenido...
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {/* Templates existentes */}
            {plantillasVisibles.map((template) => (
              <Grid key={template._id} size={{ xs: 12, sm: 6, md: 4 }}>
                <TemplateCard
                  template={template}
                  variant={tabValue === 1 ? "inspection" : "default"}
                  actions={getTemplateActions(template)}
                />
              </Grid>
            ))}

            {/* Formularios personalizados */}
            {customForms.map((customForm) => (
              <Grid key={customForm.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <BaseCard
                  title={customForm.title}
                  subtitle={`ID: ${customForm.id}`}
                  actions={getCustomFormActions(customForm)}
                >
                  {renderCustomFormContent(customForm)}
                </BaseCard>
              </Grid>
            ))}
          </Grid>

          {/* Mensaje cuando no hay contenido */}
          {plantillasVisibles.length === 0 && customForms.length === 0 && (
            <Box textAlign="center" py={8}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No hay contenido disponible
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {tabValue === 0 
                  ? "Crea tu primera plantilla o formulario personalizado para comenzar"
                  : 'Crea contenido en la pestaña "Gestionar Plantillas" para poder crear formularios'
                }
              </Typography>
            </Box>
          )}

          <DialogoRevisionBloqueada
            bloqueo={versionado.bloqueo}
            trabajando={versionado.trabajando}
            onCerrar={versionado.cerrarBloqueo}
            onCrearRevision={(p) => crearYEditarRevision(p as FormTemplate)}
            onVer={(p) => {
              versionado.cerrarBloqueo()
              handleViewTemplate(p as FormTemplate)
            }}
          />
          <DialogoPublicarRevision
            key={versionado.publicando?._id ?? "cerrado"}
            plantilla={versionado.publicando}
            trabajando={versionado.trabajando}
            onCancelar={versionado.cancelarPublicacion}
            onConfirmar={versionado.confirmarPublicacion}
          />
          <DialogoHistorialRevisiones
            historial={versionado.historial}
            onCerrar={versionado.cerrarHistorial}
            onVer={(id) => {
              versionado.cerrarHistorial()
              handleViewTemplate({ _id: id } as FormTemplate)
            }}
          />
          <Snackbar open={!!versionado.aviso} autoHideDuration={7000} onClose={versionado.cerrarAviso}>
            <Alert onClose={versionado.cerrarAviso} severity={versionado.aviso?.severidad ?? "info"} sx={{ width: "100%" }}>
              {versionado.aviso?.mensaje}
            </Alert>
          </Snackbar>

          {tabValue === 0 && (
            <Fab
              color="primary"
              aria-label="add template"
              sx={{ position: "fixed", bottom: 80, right: 16 }}
              onClick={handleCreateTemplate}
            >
              <Add />
            </Fab>
          )}
        </>
      )}
    </Box>
  )
}