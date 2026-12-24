"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Box, CircularProgress, Alert, Button, Snackbar } from "@mui/material";
import { ArrowBack, Lock } from "@mui/icons-material";
import { getTemplatesHerraEquipos } from "@/lib/actions/template-herra-equipos";
import { plantillaDeInspeccion } from "@/components/features/herra-equipos/infrastructure/adapters/plantillaDeInspeccion";
import { FormFiller } from "@/components/features/herra-equipos/FormRenderer";
import {
  FormTemplateHerraEquipos,
  FormDataHerraEquipos,
} from "@/components/features/herra-equipos/types/IProps";
import { UnifiedFormRouter } from "@/components/features/herra-equipos/presentation/components/forms/UnifiedFormRouter";
import { getFormConfig } from "@/components/features/herra-equipos/config/form-config.helpers";
import {
  saveDraftInspection,
  submitInspection,
  saveProgressInspection,
  finalizeInspection,
  getInspectionById,
  updateInspection,
} from "@/lib/actions/inspection-herra-equipos";
import { useUserRole } from "@/hooks/useUserRole";
import { Role } from "@/lib/routePermissions";
import { EsqueletoFormulario } from "@/components/ui/feedback/EsqueletoFormulario";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";

/**
 * Igual que en la página de creación: la UI especializada se decide por la
 * existencia de config, no por una lista de códigos hardcodeada que hay que
 * mantener a mano en dos archivos.
 */
const tieneUiEspecializada = (code: string) => getFormConfig(code) !== null;

export default function FormularioDinamicoPage() {
  const params = useParams();
  const router = useRouter();
  const { hasRole } = useUserRole();

  const inspectionId = params.inspectionId as string | undefined;
  const code = decodeURIComponent(
    (params.code || params.templateCode) as string,
  );

  const [template, setTemplate] = useState<FormTemplateHerraEquipos | null>(
    null,
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [existingInspection, setExistingInspection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [duplicateData, setDuplicateData] =
    useState<FormDataHerraEquipos | null>(null);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  // ── Detección de modo aprobación ──
  const isPendingApproval = existingInspection?.status === "pending_approval";

  /**
   * `?mode=view`: se abre para mirarla (desde la Carpeta virtual o el
   * inicio), no para seguir llenándola. Sin esto una inspección terminada se
   * abría editable.
   */
  const searchParams = useSearchParams();
  const soloVer = searchParams.get("mode") === "view";
  const soloLectura = isPendingApproval || soloVer;

  /**
   * Quién trabaja en la cola de aprobaciones. Mismo criterio que la barra de
   * pestañas (`layout.tsx`): si aquí fuera más ancho, mandaríamos gente a una
   * pantalla que su barra de pestañas no sabe representar.
   */
  const puedeAprobar = hasRole(Role.SUPERVISOR) || hasRole(Role.ADMIN);

  const LISTA_FORMULARIOS = "/dashboard/form-herra-equipos";

  /**
   * A dónde se vuelve al salir de la inspección.
   *
   * La cola de aprobaciones es el puesto de trabajo de quien aprueba, no de
   * quien inspecciona. Antes se decidía **solo** por el estado de la
   * inspección, así que un técnico que abría una que ya había enviado acababa
   * en `/pending-approval`: una pantalla que no le toca y que su barra de
   * pestañas no puede seleccionar.
   */
  const getRedirectUrl = () => {
    if (existingInspection?.status === "pending_approval" && puedeAprobar) {
      return `${LISTA_FORMULARIOS}/pending-approval`;
    }
    if (existingInspection?.status === "in_progress") {
      return `${LISTA_FORMULARIOS}/in-progress`;
    }
    return LISTA_FORMULARIOS;
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);

      try {
        //console.log(`🔍 [PAGE] Cargando - Code: ${code}, InspectionId: ${inspectionId || 'nuevo'}`);

        // 1. CARGAR INSPECCIÓN EXISTENTE (SI HAY ID) — antes que la
        // plantilla: una inspección ya hecha se abre con la revisión con la
        // que se hizo (por `templateId`), no con la vigente de su código.
        let inspeccionExistente: Awaited<ReturnType<typeof getInspectionById>> | null = null;
        if (inspectionId) {
          inspeccionExistente = await getInspectionById(inspectionId);
          if (!inspeccionExistente.success)
            throw new Error(inspeccionExistente.error);
        }

        // 2. CARGAR TEMPLATE
        let foundTemplate;
        if (inspeccionExistente?.success && inspeccionExistente.data) {
          foundTemplate = await plantillaDeInspeccion(inspeccionExistente.data);
        } else {
          const templatesResult = await getTemplatesHerraEquipos();
          if (!templatesResult.success) {
            setError(templatesResult.error || "Error al cargar templates");
            return;
          }
          foundTemplate = templatesResult.data.find((t) => t.code === code);
        }
        if (!foundTemplate) {
          setError(`No se encontró el template con código: ${code}`);
          return;
        }

        setTemplate({
          ...foundTemplate,
          createdAt: new Date(foundTemplate.createdAt),
          updatedAt: new Date(foundTemplate.updatedAt),
        });

        // 3. APLICAR INSPECCIÓN EXISTENTE
        if (inspectionId && inspeccionExistente) {
          const inspectionResult = inspeccionExistente;
          if (!inspectionResult.success)
            throw new Error(inspectionResult.error);

          setExistingInspection(inspectionResult.data);

          if (inspectionResult.data?.status === "in_progress") {
            setSnackbar({
              open: true,
              message: `🔄 Continuando inspección en progreso`,
              severity: "info",
            });
          }
        }
        // 4. NUEVA INSPECCIÓN
        else {
          // Verificar duplicados para nueva inspección
          const duplicateKey = `draft_duplicate_${code}`;
          const storedDuplicate = localStorage.getItem(duplicateKey);
          if (storedDuplicate) {
            setDuplicateData(JSON.parse(storedDuplicate));
            localStorage.removeItem(duplicateKey);
            setSnackbar({
              open: true,
              message: "📋 Datos pre-llenados",
              severity: "info",
            });
          }
        }
      } catch (err) {
        console.error("❌ [PAGE] Error:", err);
        setError(mensajeParaUsuario(err, "Error desconocido"));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [code, inspectionId]);

  const handleSaveDraft = async (data: FormDataHerraEquipos) => {
    if (!template) return;
    const formDataWithEquipment = {
      ...data,
      verification: {
        ...data.verification,
      },
    };
    setSaving(true);
    try {
      localStorage.setItem(
        `draft_${code}`,
        JSON.stringify(formDataWithEquipment),
      );
      // Esta página siempre abre una inspección que ya existe: se corrige esa.
      // Crear otra dejaba dos inspecciones por cada vez que se volvía a firmar.
      const result = inspectionId
        ? await updateInspection(inspectionId, formDataWithEquipment)
        : await saveDraftInspection(
            formDataWithEquipment,
            template._id,
            template.code,
            { templateName: template.name },
          );
      if (!result.success) throw new Error(result.error);
      // Con el resultado del control inteligente recién calculado.
      if (inspectionId && result.data) setExistingInspection(result.data);
      setSnackbar({
        open: true,
        message: "Inspección guardada",
        severity: "success",
      });
      return result.data;
    } catch (err) {
      console.error("Error al guardar borrador:", err);
      setSnackbar({
        open: true,
        message: mensajeParaUsuario(err, "No se pudo guardar la inspección"),
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProgress = async (data: FormDataHerraEquipos) => {
    if (!template) return;
    const formDataWithEquipment = {
      ...data,
      verification: {
        ...data.verification,
      },
    };
    setSaving(true);
    try {
      const result = await saveProgressInspection(
        formDataWithEquipment,
        template._id,
        template.code,
        { templateName: template.name },
      );
      if (result.success) {
        setSnackbar({
          open: true,
          message: "Guardado en Progreso",
          severity: "success",
        });
        setTimeout(() => {
          router.push(getRedirectUrl());
          router.refresh();
        }, 2000);
      }
    } catch (err) {
      console.error("Error al guardar progreso:", err);
      setSnackbar({
        open: true,
        message: "Error al guardar",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFinalize = async (data: FormDataHerraEquipos) => {
    if (!template) return;
    const formDataWithEquipment = {
      ...data,
      verification: {
        ...data.verification,
      },
    };
    setSaving(true);
    try {
      let result;
      if (inspectionId) {
        result = await finalizeInspection(inspectionId, formDataWithEquipment);
      } else {
        result = await submitInspection(
          formDataWithEquipment,
          template._id,
          template.code,
          { templateName: template.name },
        );
      }
      if (result.success) {
        localStorage.removeItem(`draft_${code}`);
        // Marcar esta inspección como procesada para actualización optimista en la lista
        if (inspectionId && existingInspection?.status === "pending_approval") {
          sessionStorage.setItem("approvedInspectionId", inspectionId);
        }
        setSnackbar({
          open: true,
          message: "Inspección finalizada",
          severity: "success",
        });
        setTimeout(() => {
          // Terminar una inspección devuelve al catálogo de formularios, no a
          // la lista de donde se venía: la inspección acaba de salir de esa
          // lista —ya no está en progreso— y quien la terminó lo normal es que
          // vaya a por la siguiente.
          router.push(LISTA_FORMULARIOS);
        }, 2000);
      }
    } catch (err) {
      console.error("Error al finalizar:", err);
      setSnackbar({
        open: true,
        message: "Error al finalizar",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFinalSubmit = async (data: FormDataHerraEquipos) => {
    if (!template) return;

    const formDataWithEquipment = {
      ...data,
      verification: {
        ...data.verification,
      },
    };

    setSaving(true);

    try {
      const result = inspectionId
        ? await updateInspection(inspectionId, formDataWithEquipment)
        : await submitInspection(
            formDataWithEquipment,
            template._id,
            template.code,
            { templateName: template.name },
          );

      if (result.success) {
        localStorage.removeItem(`draft_${code}`);
        // Marcar esta inspección como procesada para actualización optimista en la lista
        if (inspectionId && existingInspection?.status === "pending_approval") {
          sessionStorage.setItem("approvedInspectionId", inspectionId);
        }
        setSnackbar({
          open: true,
          message: "Formulario enviado exitosamente",
          severity: "success",
        });
        setTimeout(() => {
          // Quien acaba de **aprobar** vuelve a su cola, que es donde tiene el
          // resto del trabajo —y donde la selección de áreas y la carpeta
          // abierta se restauran—. Quien acaba de **enviar** su inspección va
          // al catálogo: la cola de aprobaciones no es su pantalla.
          router.push(
            isPendingApproval && puedeAprobar
              ? `${LISTA_FORMULARIOS}/pending-approval`
              : LISTA_FORMULARIOS,
          );
        }, 2000);
      } else {
        throw new Error(result.error || "Error al enviar formulario");
      }
    } catch (err) {
      setSnackbar({
        open: true,
        message:
          mensajeParaUsuario(err, "Error al enviar formulario"),
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <EsqueletoFormulario />
    );

  if (error || !template)
    return (
      <Box p={3}>
        <Alert severity="error">{error || "Template no encontrado"}</Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => router.push("/dashboard/form-herra-equipos")}
        >
          Volver
        </Button>
      </Box>
    );

  const usaUiEspecializada = tieneUiEspecializada(template.code);
  const initialFormData = existingInspection || duplicateData || undefined;

  return (
    <Box>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {saving && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <Box textAlign="center" bgcolor="background.paper" p={4} borderRadius={2}>
            <CircularProgress />
            <Box mt={2}>Procesando...</Box>
          </Box>
        </Box>
      )}

      {existingInspection?.status === "in_progress" && (
        <Alert severity="warning" sx={{ m: 2 }}>
          🔄 <strong>Continuando inspección en progreso</strong>
        </Alert>
      )}
      {duplicateData && !existingInspection && (
        <Alert severity="info" sx={{ m: 2 }}>
          📋 Formulario pre-llenado
        </Alert>
      )}

      {/* ── Banner modo solo lectura ── */}
      {soloVer && !isPendingApproval && (
        <Alert severity="info" icon={<Lock />} sx={{ m: 2 }}>
          Estás viendo la inspección en <strong>modo solo lectura</strong>.
        </Alert>
      )}
      {isPendingApproval && (
        <Alert
          severity="warning"
          icon={<Lock />}
          sx={{ m: 2, fontWeight: 600 }}
        >
          Este formulario está en <strong>modo solo lectura</strong>. Solo
          puedes aprobar o rechazar la inspección.
        </Alert>
      )}

      <Button
        variant="outlined"
        startIcon={<ArrowBack />}
        onClick={() => {
          // Al mirarla se vuelve a donde se estaba (la Carpeta virtual, el inicio…).
          if (soloVer && window.history.length > 1) {
            router.back();
            return;
          }
          router.push(getRedirectUrl());
          // Only force refresh for non-approval flows;
          // pending_approval list updates optimistically via sessionStorage cache
          if (existingInspection?.status !== 'pending_approval') {
            router.refresh();
          }
        }}
        sx={{ m: 2 }}
        disabled={saving}
      >
        Volver a la lista
      </Button>

      {/* ── Formulario: datos en solo lectura, zonas de aprobación interactivas ── */}
      <Box
        sx={{
          ...(isPendingApproval && {
            // ─ Bloquear controles del formulario (solo clases MUI específicas) ─
            "& .MuiInputBase-root": {
              pointerEvents: "none",
              backgroundColor: "action.hover",
            },
            "& .MuiCheckbox-root, & .MuiRadio-root, & .MuiSwitch-root": {
              pointerEvents: "none",
            },
            "& .MuiSlider-root, & .MuiSelect-select": {
              pointerEvents: "none",
            },
            "& .MuiButton-root": {
              pointerEvents: "none",
              opacity: 0.45,
            },

            // ─ Zona 1: Firma del Supervisor ─
            "& .supervisor-signature-section .MuiInputBase-root": {
              pointerEvents: "auto",
              backgroundColor: "background.paper",
            },
            "& .supervisor-signature-section .MuiCheckbox-root, & .supervisor-signature-section .MuiRadio-root":
              {
                pointerEvents: "auto",
              },
            "& .supervisor-signature-section .MuiButton-root": {
              pointerEvents: "auto",
              opacity: 1,
            },

            // ─ Zona 2: ApprovalSection interna del formulario ─
            "& .approval-section-container .MuiInputBase-root": {
              pointerEvents: "auto",
              backgroundColor: "background.paper",
            },
            "& .approval-section-container .MuiCheckbox-root, & .approval-section-container .MuiRadio-root":
              {
                pointerEvents: "auto",
              },
            "& .approval-section-container .MuiButton-root": {
              pointerEvents: "auto",
              opacity: 1,
            },

            // ─ Zona 3: Botones Enviar (sin borrador en modo aprobación) ─
            "& .save-submit-buttons .MuiButton-root": {
              pointerEvents: "auto",
              opacity: 1,
            },
          }),
        }}
      >
        {usaUiEspecializada ? (
          <UnifiedFormRouter
            template={template}
            onSubmit={handleFinalSubmit}
            onSaveDraft={soloLectura ? undefined : handleSaveDraft}
            onSaveProgress={handleSaveProgress}
            onFinalize={handleFinalize}
            initialData={initialFormData}
            readonly={soloLectura}
          />
        ) : (
          <FormFiller
            template={template}
            onSubmit={handleFinalSubmit}
            onSaveDraft={soloLectura ? undefined : handleSaveDraft}
            initialData={initialFormData}
            readonly={soloLectura}
          />
        )}
      </Box>
    </Box>
  );
}
