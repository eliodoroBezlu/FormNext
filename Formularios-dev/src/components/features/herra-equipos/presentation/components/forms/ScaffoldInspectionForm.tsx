"use client";

import React, { useEffect, useState } from "react";
import { Controller, useForm, useWatch, FieldErrors, Path } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Typography, Paper, Alert, Button, Chip } from "@mui/material";
import {
  FormDataHerraEquipos,
  FormTemplateHerraEquipos,
  InspectionStatus,
  resolverEstadoAlEnviar,
  isEquipmentCodeField,
  isAreaField,
  autofillEquipmentFields,
  rebuildVerification,
  verificationFieldPath,
  sanitizeVerificationObject,
  tiposDePlantilla,
} from "../../../types/IProps";
import { getFormConfig } from "../../../config/form-config.helpers";
import { AlertSection } from "../../../common/AlertSection";
import { ColorCodeSection } from "../../../common/ColorCodeSection";
import { InspectorSignature } from "../../../common/InspectorSignature";
import { SupervisorSignature } from "../../../common/SupervisorSignature";
import { OutOfServiceSection } from "../../../common/OutOfServiceSection";
import { ObservationsSection } from "../../../common/ObservationsSection";
import { RoutineInspectionSection } from "./RoutineInspectionSection";
import { ScaffoldConclusionSection } from "./ScaffoldConclusionSection";
import { ApprovalSection } from "../../../common/ApprovalSection";
import { useUserRole } from "@/hooks/useUserRole";
import { Role } from "@/lib/routePermissions";
import { VerificationFields } from "../renderers/VerificationsFields";
import { SectionRenderer } from "../renderers/SectionRenderer";

// Reusable stepper components
import { FormBreadcrumbs } from "../../../common/FormBreadcrumbs";
import { FormStepperHeader } from "../../../common/FormStepperHeader";
import { NotasDelControl } from "../../../common/NotasDelControl";
import { Step5ReviewSection } from "../../../common/Step5ReviewSection";
import dayjs from "dayjs";

import { EquipmentSelectionStep } from "../selectors/EquipmentSelectionStep";
import { EquipoBackend } from "@/lib/actions/equipo-actions";

import {
  MOSTRAR_BOTON_BORRADOR,
  subirAlInicio,
} from "../../../utils/navegacion-pasos";
import { autorizarSalida, salidaEstaAutorizada } from "../../../domain/models/SalidaSinAviso";
import { irAlPrimerError } from "@/lib/formularios/irAlPrimerError";
import { BotonGuardar } from "@/components/ui/buttons/BotonGuardar";
interface ScaffoldInspectionFormProps {
  template: FormTemplateHerraEquipos;
  onSubmit: (data: FormDataHerraEquipos) => void;
  onSaveDraft?: (data: FormDataHerraEquipos) => void;
  onSaveProgress?: (data: FormDataHerraEquipos) => void;
  onFinalize?: (data: FormDataHerraEquipos) => void;
  initialData?: FormDataHerraEquipos;
  readonly?: boolean;
  isViewMode?: boolean;
  startStep?: number;
  equipos?: EquipoBackend[];
  areas?: string[];
}

export function ScaffoldInspectionForm({
  template,
  onSubmit,
  onSaveDraft,
  onSaveProgress,
  onFinalize,
  initialData,
  readonly = false,
  isViewMode = false,
  startStep,
  equipos,
  areas,
}: ScaffoldInspectionFormProps) {
  const config = getFormConfig(template.code);
  const { user, hasRole } = useUserRole();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isViewModeUrl = searchParams.get("mode") === "view";

  // Usar cualquiera de los dos (por prop o por URL)
  const currentViewMode = isViewMode || isViewModeUrl;

  const canApprove = () => {
    if (!config?.approval?.enabled) return false;
    if (!config.approval.requiredRoles) return false;

    const hasRequiredRole = config.approval.requiredRoles.some((role) =>
      hasRole(
        role as
          | Role.ADMIN
          | Role.SUPERVISOR
          | Role.TECNICO
          | Role.SUPERINTENDENTE,
      ),
    );

    if (!hasRequiredRole) return false;

    if (!config.approval.allowSelfApproval) {
      return initialData?.submittedBy !== user?.email;
    }

    return true;
  };

  const isApprovalReview =
    !isViewMode &&
    initialData?.status === InspectionStatus.PENDING_APPROVAL &&
    canApprove();

  const formSteps = isApprovalReview
    ? [
        { label: "Herramienta y Área" },
        { label: "Datos Generales" },
        { label: "Inspección" },
        { label: "Firmas y Observaciones" },
        { label: "Revisión Final" },
        { label: "Aprobación" },
      ]
    : [
        { label: "Herramienta y Área" },
        { label: "Datos Generales" },
        { label: "Inspección" },
        { label: "Firmas y Observaciones" },
        { label: "Revisión Final" },
      ];

  // Active step state read from search query parameter or startStep prop
  const initialStep = isApprovalReview
    ? 6
    : startStep !== undefined
      ? startStep
      : parseInt(searchParams.get("step") || "1", 10);
  const [activeStep, setActiveStep] = useState(initialStep);

  const updateStepQueryParam = (step: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("step", step.toString());
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", newUrl);
  };

  const handleStepChange = (newStep: number) => {
    setActiveStep(newStep);
    updateStepQueryParam(newStep);
    subirAlInicio();
  };

  const isNewInspection = !initialData || !initialData.status;

  /**
   * No son estado: se **derivan** de `initialData`. Nadie los cambia por su
   * cuenta —los dos únicos setState que existían solo los volvían a poner al
   * valor del prop desde un efecto—, así que guardarlos en `useState` era
   * mantener a mano una copia que ya se podía calcular en cada render.
   */
  const isInProgress = initialData?.status === InspectionStatus.IN_PROGRESS;
  const fieldsReadonly = isInProgress;

  // ✅ Estado de decisión de aprobación
  const [approvalDecision, setApprovalDecision] = useState<{
    status: "approved" | "rejected" | null;
    comments: string;
  }>({ status: null, comments: "" });

  const shouldShowRoutines =
    !isNewInspection ||
    (initialData?.scaffold?.routineInspections?.length || 0) > 0;

  const defaultValues: FormDataHerraEquipos = {
    ...initialData,
    verification: sanitizeVerificationObject(initialData?.verification),
    responses: initialData?.responses || {},
    generalObservations: initialData?.generalObservations || "",
    scaffold: initialData?.scaffold || {
      routineInspections: [],
      finalConclusion: undefined,
    },
    selectedItems: initialData?.selectedItems || {},
    status: initialData?.status || InspectionStatus.DRAFT,
    inspectorSignature: {
      name: "",
      signature: "",
      inspectorName: "",
      inspectorSignature: "",
      inspectionDate: dayjs().format("YYYY-MM-DD"),
      ...initialData?.inspectorSignature,
    },
    supervisorSignature: {
      supervisorName: "",
      supervisorSignature: "",
      supervisorDate: dayjs().format("YYYY-MM-DD"),
      ...initialData?.supervisorSignature,
    },
  };

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    watch,
    reset,
    trigger,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormDataHerraEquipos>({ defaultValues, mode: "onTouched" });

  // Snapshot completo del formulario para el paso de revisión. Antes era
  // `watch()`, que no es memoizable y hacía que el React Compiler se saltara
  // la optimización de todo este componente.
  // `useWatch` provee la suscripción (re-render al cambiar cualquier campo) y
  // `getValues` el snapshot completo: sin `name`, `useWatch` devuelve
  // `DeepPartial<T>` y el paso de revisión necesita el tipo completo.
  useWatch({ control });
  const formDataCompleto = getValues();

  const [hasSubmitErrors, setHasSubmitErrors] = useState(false);

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        verification: sanitizeVerificationObject(initialData.verification),
        responses: initialData.responses || {},
        generalObservations: initialData.generalObservations || "",
        scaffold: initialData.scaffold || {
          routineInspections: [],
          finalConclusion: undefined,
        },
        selectedItems: initialData.selectedItems || {},
        status: initialData.status || InspectionStatus.DRAFT,
        inspectorSignature: {
          name: "",
          signature: "",
          inspectorName: "",
          inspectorSignature: "",
          inspectionDate: dayjs().format("YYYY-MM-DD"),
          ...initialData.inspectorSignature,
        },
        supervisorSignature: {
          supervisorName: "",
          supervisorSignature: "",
          supervisorDate: dayjs().format("YYYY-MM-DD"),
          ...initialData.supervisorSignature,
        },
      });
    }
    // `reset` habla con react-hook-form, que es un sistema externo: eso sí es
    // trabajo legítimo de un efecto.
  }, [initialData, reset]);

  useEffect(() => {
    if (!isDirty || fieldsReadonly || readonly) return;
    const handler = (e: BeforeUnloadEvent) => {
      if (
        salidaEstaAutorizada()
      )
        return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty, fieldsReadonly, readonly]);

  if (!config) {
    return (
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography color="error">
          Configuración no encontrada para {template.code}
        </Typography>
      </Paper>
    );
  }

  // ============================================
  // LÓGICA DE APROBACIÓN
  // ============================================

  const shouldShowApprovalSection = () => {
    if (!config?.approval?.enabled) return false;
    if (!initialData) return false;

    // ✅ Incluye IN_PROGRESS para que el supervisor pueda ver el estado aprobado
    const approvalStatuses = [
      InspectionStatus.PENDING_APPROVAL,
      InspectionStatus.APPROVED,
      InspectionStatus.REJECTED,
      InspectionStatus.IN_PROGRESS,
    ];

    return approvalStatuses.includes(initialData.status as InspectionStatus);
  };

  const showSupervisorSignature = () => {
    if (
      !config.signatures ||
      typeof config.signatures.supervisor !== "object" ||
      !config.signatures.supervisor.enabled
    ) {
      return false;
    }
    if (isViewMode) return true;
    if (!config.approval?.enabled) return true;

    if (initialData) {
      if (initialData.status === InspectionStatus.APPROVED) return true;
      if (initialData.status === InspectionStatus.IN_PROGRESS) return true;
      if (initialData.status === InspectionStatus.COMPLETED) return true;
      if (
        initialData.status === InspectionStatus.PENDING_APPROVAL &&
        canApprove()
      ) {
        return true;
      }
    }
    return false;
  };

  // ✅ Interceptores locales de aprobación
  const handleLocalApprove = (comments?: string | null) => {
    if (comments === null) {
      setApprovalDecision({ status: null, comments: "" });
    } else {
      setApprovalDecision({ status: "approved", comments: comments || "" });
    }
  };

  const handleLocalReject = (reason: string | null) => {
    if (reason === null) {
      setApprovalDecision({ status: null, comments: "" });
    } else {
      setApprovalDecision({ status: "rejected", comments: reason });
    }
  };

  // ============================================
  // LÓGICA CENTRAL DE ESTADO
  // Flujo: DRAFT → PENDING_APPROVAL → APPROVED → IN_PROGRESS → COMPLETED
  // ============================================
  const applyApprovalLogic = (
    data: FormDataHerraEquipos,
    intendedStatus: InspectionStatus,
  ): FormDataHerraEquipos => {
    const result = { ...data };
    const requiresApproval = config.approval?.enabled === true;
    const isNewForm = !initialData || !initialData._id;

    // DRAFT siempre pasa directo, sin aprobación
    if (intendedStatus === InspectionStatus.DRAFT) {
      result.status = InspectionStatus.DRAFT;
      return result;
    }

    if (requiresApproval && !isViewMode) {
      // ── Supervisor aprueba → andamio pasa a IN_PROGRESS ─────────────────
      if (approvalDecision.status === "approved" && canApprove()) {
        result.status = InspectionStatus.IN_PROGRESS;
        result.requiresApproval = false;
        result.approval = {
          ...result.approval,
          status: "approved",
          approvedBy: user?.username || "Supervisor",
          approvedAt: new Date().toISOString(),
          supervisorComments: approvalDecision.comments,
        };

        // ── Supervisor rechaza ───────────────────────────────────────────────
      } else if (approvalDecision.status === "rejected" && canApprove()) {
        result.status = InspectionStatus.REJECTED;
        result.approval = {
          ...result.approval,
          status: "rejected",
          approvedBy: user?.username || "Supervisor",
          approvedAt: new Date().toISOString(),
          rejectionReason: approvalDecision.comments,
        };

        // ── Nuevo formulario → espera aprobación ────────────────────────────
      } else if (isNewForm) {
        result.status = InspectionStatus.PENDING_APPROVAL;
        result.requiresApproval = true;
        result.approval = { status: "pending" };
      } else {
        // Un borrador que se envía deja de ser borrador. `in_progress` **no**
        // entra aquí: en un andamio significa «ya aprobado, acumulando
        // rutinarias», y promoverlo lo devolvería a aprobación cada día.
        const resuelto = resolverEstadoAlEnviar({
          estadoPrevio: initialData?.status,
          requiereAprobacion: true,
          estadosEnCurso: [InspectionStatus.DRAFT],
        });
        result.status = resuelto.status;
        result.requiresApproval = resuelto.requiresApproval;
        result.approval =
          resuelto.status === InspectionStatus.PENDING_APPROVAL
            ? { status: "pending" }
            : initialData?.approval;
      }
    } else {
      // Sin flujo de aprobación (va directo a IN_PROGRESS si es scaffold, para permitir diario)
      result.status =
        intendedStatus === InspectionStatus.COMPLETED
          ? InspectionStatus.COMPLETED
          : InspectionStatus.IN_PROGRESS;
      result.requiresApproval = false;
    }

    return result;
  };

  const handleFormSubmit = (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    setHasSubmitErrors(false);
    const resolvedData = applyApprovalLogic(data, InspectionStatus.IN_PROGRESS);
    autorizarSalida();
    onSubmit(resolvedData);
  };

  const handleFormSaveProgress = (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    if (onSaveProgress) {
      const resolvedData = applyApprovalLogic(
        data,
        InspectionStatus.IN_PROGRESS,
      );
      autorizarSalida();
      onSaveProgress(resolvedData);
    }
  };

  const handleFormFinalize = (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    if (onFinalize) {
      const resolvedData = applyApprovalLogic(data, InspectionStatus.COMPLETED);
      resolvedData.status = InspectionStatus.COMPLETED;
      autorizarSalida();
      onFinalize(resolvedData);
    }
  };

  const handleFormSaveDraft = (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    if (onSaveDraft) {
      const resolvedData = applyApprovalLogic(data, InspectionStatus.DRAFT);
      onSaveDraft(resolvedData);
    }
  };

  const handleInvalidSubmit = (errors: FieldErrors<FormDataHerraEquipos>) => {
    setHasSubmitErrors(true);
    console.log("errors", errors);
    irAlPrimerError('[data-question-error="true"], [aria-invalid="true"]');
  };

  const handleApprovalSubmit = () => {
    handleFormSubmit(getValues());
  };

  const getStatusChip = () => {
    if (isNewInspection) return null;
    return (
      <Chip
        label={
          initialData?.status === "in_progress"
            ? "EN PROGRESO"
            : (initialData?.status || "").toUpperCase()
        }
        color={
          initialData?.status === "approved"
            ? "success"
            : initialData?.status === "in_progress"
              ? "warning"
              : "default"
        }
      />
    );
  };

  const getInfoAlert = () => {
    if (isNewInspection) {
      return (
        <Alert severity="success">
          ✨ <strong>Nueva inspección de andamio</strong>
          <br />
          Complete los datos iniciales.{" "}
          {config.approval?.enabled
            ? "Al enviar, quedará pendiente de aprobación del supervisor antes de habilitar el andamio."
            : 'Puede guardar como "En Progreso" para continuar agregando inspecciones rutinarias después.'}
        </Alert>
      );
    }
    if (config.approval?.enabled && !isViewMode && !initialData) {
      return (
        <Alert severity="info">
          Esta inspección requiere aprobación de un supervisor antes de
          habilitar el andamio.
        </Alert>
      );
    }
    return null;
  };

  // Step 1 should contain ONLY Area and Code/TAG fields (used for edit mode navigation)
  const step1Fields = template.verificationFields.filter(
    (f) => isEquipmentCodeField(f.label) || isAreaField(f.label),
  );

  // Mapped forms with equipment: show equipment selector in step 1 (new inspections only)
  const hasEquipmentSelection =
    tiposDePlantilla(template).length > 0 && !initialData;

  // Stepper Section Navigation Handlers
  const handleNextStep = async () => {
    if (activeStep === 1) {
      if (hasEquipmentSelection) {
        handleStepChange(2);
      } else {
        const step1FieldNames = step1Fields.map((f) =>
          verificationFieldPath(f.label),
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const isValid = await trigger(step1FieldNames as any);
        // Si falta algo, llevar a lo primero que falta (no solo pintarlo de rojo).
        if (isValid) handleStepChange(2);
        else irAlPrimerError();
      }
    } else if (activeStep === 2) {
      // Always validate ALL verification fields
      const step2FieldNames = template.verificationFields.map((f) =>
        verificationFieldPath(f.label),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const isValid = await trigger(step2FieldNames as any);
      // Si falta algo, llevar a lo primero que falta (no solo pintarlo de rojo).
      if (isValid) handleStepChange(3);
      else irAlPrimerError();
    } else if (activeStep === 3) {
      // Validate checklist & daily routines
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responsesValid = await trigger("responses" as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const routinesValid = await trigger("scaffold.routineInspections" as any);
      if (responsesValid && routinesValid) handleStepChange(4);
    } else if (activeStep === 4) {
      // Validate signatures / observations / final scaffold conclusion
      const step4FieldNames = [
        "generalObservations",
        "inspectorSignature.inspectorName",
        "inspectorSignature.name",
        "inspectorSignature.inspectorSignature",
        "inspectorSignature.signature",
        "inspectorSignature.signatureBase64",
        "supervisorSignature.supervisorName",
        "supervisorSignature.name",
        "supervisorSignature.supervisorSignature",
        "supervisorSignature.signature",
        "supervisorSignature.signatureBase64",
        "scaffold.finalConclusion",
      ];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const isValid = await trigger(step4FieldNames as any);
      if (!isValid) {
        irAlPrimerError();
        return;
      }

      if (onSaveDraft) {
        handleSubmit(async (data) => {
          data.verification = rebuildVerification(
            getValues,
            template.verificationFields,
          );
          // Antes iba `DRAFT`, y esa rama de `applyApprovalLogic` sale sin
          // pasar por la lógica de aprobación: el andamio quedaba en borrador
          // y no le llegaba a ningún supervisor si nadie pulsaba el envío del
          // paso 5. Se pasa el mismo estado que el envío final para que
          // resuelva igual — firmar es terminar.
          const resolvedData = applyApprovalLogic(
            data,
            InspectionStatus.IN_PROGRESS,
          );
          autorizarSalida();
          await onSaveDraft(resolvedData);
          if (initialData?._id) {
            handleStepChange(5);
          }
        })();
      } else {
        handleStepChange(5);
      }
    } else if (activeStep === 5) {
      handleStepChange(6);
    }
  };

  const handlePrevStep = () => {
    if (activeStep > 1) {
      handleStepChange(activeStep - 1);
    }
  };

  return (
    <>
      <FormBreadcrumbs formName={config.formName} />

      <Box
        component="form"
        onSubmit={handleSubmit(handleFormSubmit, handleInvalidSubmit)}
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
        noValidate
      >
        {/* ── Header ── */}
        <Box>
          <Box
            display="flex"
            alignItems="center"
            gap={2}
            mb={1}
            flexWrap="wrap"
          >
            <Typography variant="h5" fontWeight={600}>
              {config.formName}
            </Typography>
            {getStatusChip()}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Código: {config.formCode}
          </Typography>
        </Box>

        {!currentViewMode && (
          <FormStepperHeader activeStep={activeStep} steps={formSteps} />
        )}

        <NotasDelControl control={control} equipos={equipos} conPreguntas={activeStep === 3} />

        {hasSubmitErrors && Object.keys(errors).length > 0 && (
          <Alert severity="error" onClose={() => setHasSubmitErrors(false)}>
            Hay campos con errores. Revise el formulario — los campos marcados
            en rojo requieren su atención.
          </Alert>
        )}

        {/* ── Alert informativo según estado ── */}
        {activeStep < 5 && getInfoAlert()}

        {/* STEP 1: HERRAMIENTA Y ÁREA */}
        {activeStep === 1 &&
          (hasEquipmentSelection ? (
            <EquipmentSelectionStep
              templateCode={template.code}
              templateName={template.name}
              equipos={equipos || []}
              areas={areas || []}
              onSelect={(area, code, equipo) => {
                autofillEquipmentFields(
                  setValue,
                  template.verificationFields,
                  area,
                  code,
                  equipo,
                );
                handleStepChange(2);
              }}
              onSkip={() => {
                // Clear fields first, then set default area from logged in user if available
                template.verificationFields.forEach((field) => {
                  setValue(
                    verificationFieldPath(
                      field.label,
                    ) as Path<FormDataHerraEquipos>,
                    "",
                  );
                });
                if (user?.area) {
                  const areaField = template.verificationFields.find((f) =>
                    isAreaField(f.label),
                  );
                  if (areaField) {
                    setValue(
                      verificationFieldPath(
                        areaField.label,
                      ) as Path<FormDataHerraEquipos>,
                      user.area,
                    );
                  }
                }
                handleStepChange(2);
              }}
            />
          ) : (
            <VerificationFields
              fields={step1Fields}
              control={control}
              errors={errors}
              readonly={fieldsReadonly || readonly || isApprovalReview}
              setValue={setValue}
              isEditMode={!!initialData}
              templateCode={template.code}
              tiposEquipo={template.tiposEquipo}
            />
          ))}

        {/* STEP 2: DATOS GENERALES — siempre muestra TODOS los campos de verificación */}
        {activeStep === 2 && (
          <VerificationFields
            fields={template.verificationFields}
            control={control}
            errors={errors}
            readonly={fieldsReadonly || readonly || isApprovalReview}
            setValue={setValue}
            isEditMode={!!initialData}
            templateCode={template.code}
            tiposEquipo={template.tiposEquipo}
          />
        )}

        {/* STEP 3: INSPECCIÓN / RUTINAS */}
        {activeStep === 3 && (
          <>
            {config.alert && <AlertSection config={config.alert} />}

            {config.colorCode && (
              <ColorCodeSection
                config={config.colorCode}
                register={register}
                setValue={setValue}
                watch={watch}
                errors={errors}
                readonly={fieldsReadonly || readonly}
              />
            )}

            {/* Secciones de preguntas */}
            {template.sections && template.sections.length > 0 && (
              <Box>
                {template.sections.map((section, idx) => (
                  <SectionRenderer
                    key={section._id || idx}
                    section={section}
                    sectionPath={`responses.section_${idx}`}
                    control={control}
                    errors={errors}
                    formConfig={config}
                    readonly={fieldsReadonly || readonly || isApprovalReview}
                  />
                ))}
              </Box>
            )}

            {/* Inspecciones Rutinarias */}
            {config.routineInspection?.enabled && shouldShowRoutines && (
              <>
                <Box
                  sx={{
                    borderTop: "2px dashed",
                    borderColor: "warning.main",
                    pt: 3,
                  }}
                >
                  <Typography variant="h6" color="warning.main" gutterBottom>
                    📋 Inspecciones Rutinarias Diarias
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Esta sección registra las inspecciones diarias del andamio
                    mientras esté en uso
                  </Typography>
                </Box>

                <Controller
                  name="scaffold.routineInspections"
                  control={control}
                  defaultValue={[]}
                  render={({ field }) => (
                    <RoutineInspectionSection
                      config={config.routineInspection!}
                      register={register}
                      errors={errors}
                      value={field.value}
                      onChange={field.onChange}
                      readonly={readonly}
                    />
                  )}
                />
              </>
            )}
          </>
        )}

        {/* STEP 4: CONCLUSIÓN, OBSERVACIONES Y FIRMAS */}
        {activeStep === 4 && (
          <>
            {/* Conclusión final */}
            {config.conclusion?.enabled && config.conclusion.showCheckbox && (
              <Controller
                name="scaffold.finalConclusion"
                control={control}
                rules={{
                  required: "Debe seleccionar una opción de conclusión",
                }}
                render={({ field }) => (
                  <ScaffoldConclusionSection
                    config={config.conclusion!}
                    register={register}
                    errors={errors}
                    value={field.value}
                    onChange={field.onChange}
                    readonly={fieldsReadonly || readonly}
                  />
                )}
              />
            )}

            {config.generalObservations?.enabled && (
              <ObservationsSection
                config={config.generalObservations}
                register={register}
                errors={errors}
                readonly={fieldsReadonly || readonly}
              />
            )}

            {config.outOfService?.enabled && (
              <OutOfServiceSection
                config={config.outOfService}
                register={register}
                errors={errors}
                readonly={fieldsReadonly || readonly}
                section="header"
                control={control}
              />
            )}

            {/* Firma Inspector */}
            {config.signatures?.inspector && (
              <InspectorSignature
                register={register}
                control={control}
                errors={errors}
                setValue={setValue}
                config={config.signatures.inspector}
                readonly={fieldsReadonly || readonly}
              />
            )}

            {/* Firma Supervisor */}
            {showSupervisorSignature() && !isApprovalReview && (
              <SupervisorSignature
                register={register}
                control={control}
                errors={errors}
                setValue={setValue}
                config={config.signatures?.supervisor}
                readonly={fieldsReadonly || readonly}
              />
            )}

            {/* Sección de Aprobación */}
            {shouldShowApprovalSection() && !isApprovalReview && (
              <ApprovalSection
                status={
                  initialData!.status || InspectionStatus.PENDING_APPROVAL
                }
                approval={initialData!.approval}
                canApprove={canApprove()}
                onApprove={handleLocalApprove}
                onReject={handleLocalReject}
                readonly={
                  readonly ||
                  initialData!.status === InspectionStatus.APPROVED ||
                  initialData!.status === InspectionStatus.IN_PROGRESS ||
                  initialData!.status === InspectionStatus.REJECTED ||
                  initialData!.status === InspectionStatus.COMPLETED
                }
              />
            )}
          </>
        )}

        {/* STEP 5: VISTA PREVIA Y PDF */}
        {activeStep === 5 && (
          <Step5ReviewSection
            template={template}
            formData={formDataCompleto}
            onPrev={handlePrevStep}
            onFinalSubmit={
              isApprovalReview
                ? handleNextStep
                : isInProgress
                  ? () =>
                      handleSubmit(handleFormFinalize, handleInvalidSubmit)()
                  : handleSubmit(handleFormSubmit, handleInvalidSubmit)
            }
            isSubmitting={isSubmitting}
            inspectionId={initialData?._id}
            formType="scaffold"
            isApprovalReview={isApprovalReview}
            showApprovalInputs={false}
            isViewMode={currentViewMode}
          />
        )}

        {/* STEP 6: APROBACIÓN */}
        {activeStep === 6 && (
          <Step5ReviewSection
            template={template}
            formData={formDataCompleto}
            onPrev={handlePrevStep}
            onFinalSubmit={handleApprovalSubmit}
            isSubmitting={isSubmitting}
            inspectionId={initialData?._id}
            formType="scaffold"
            isApprovalReview={isApprovalReview}
            showApprovalInputs={true}
            register={register}
            control={control}
            setValue={setValue}
            errors={errors}
            onApprove={handleLocalApprove}
            onReject={handleLocalReject}
            isSubmitDisabled={!approvalDecision.status}
          />
        )}

        {/* STEPPER STEP NAVIGATION BUTTONS (STEPS 1-4) */}
        {activeStep < 5 && (
          <Box
            className="save-submit-buttons"
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mt: 2,
              pt: 2,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            {activeStep === 1 ? (
              <Button
                variant="outlined"
                onClick={() => {
                  autorizarSalida();
                  router.push("/dashboard/form-herra-equipos");
                }}
              >
                Cancelar
              </Button>
            ) : (
              <Button variant="outlined" onClick={handlePrevStep}>
                Anterior
              </Button>
            )}

            <Box sx={{ display: "flex", gap: 1.5 }}>
              {MOSTRAR_BOTON_BORRADOR && config.allowDraft !== false && onSaveDraft && (
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={handleSubmit(handleFormSaveDraft)}
                  disabled={isSubmitting}
                >
                  Guardar Borrador
                </Button>
              )}

              {/* Botón de "Guardar en Progreso" exclusivo para scaffolds */}
              {!isInProgress && !isViewMode && onSaveProgress && (
                <Button
                  variant="outlined"
                  color="warning"
                  onClick={() => handleSubmit(handleFormSaveProgress)()}
                  disabled={isSubmitting}
                >
                  Guardar en Progreso
                </Button>
              )}

              {/* En el paso 4, «Siguiente» firma y guarda: que se vea que está guardando. */}
              <BotonGuardar
                type="button"
                estado={isSubmitting ? "guardando" : "inactivo"}
                etiqueta="Siguiente Sección"
                onClick={handleNextStep}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
}
