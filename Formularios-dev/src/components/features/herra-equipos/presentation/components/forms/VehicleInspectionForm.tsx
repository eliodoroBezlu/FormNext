"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm, Controller, useWatch, FieldErrors, Path } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Checkbox,
  FormControlLabel,
  Alert,
  Button,
} from "@mui/material";
import {
  FormDataHerraEquipos,
  FormTemplateHerraEquipos,
  InspectionStatus,
  estadoAlTerminarDeLlenar,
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
import { InspectorSignature } from "../../../common/InspectorSignature";
import { SupervisorSignature } from "../../../common/SupervisorSignature";
import { ObservationsSection } from "../../../common/ObservationsSection";
import { ApprovalSection } from "../../../common/ApprovalSection";
import VehicleDamageSelector, {
  VehicleDamageSelectorRef,
} from "../selectors/VehicleDamageSelector";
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
interface VehicleInspectionFormProps {
  template: FormTemplateHerraEquipos;
  onSubmit: (data: FormDataHerraEquipos) => void;
  onSaveDraft?: (data: FormDataHerraEquipos) => void;
  readonly?: boolean;
  initialData?: FormDataHerraEquipos;
  isViewMode?: boolean;
  startStep?: number;
  equipos?: EquipoBackend[];
  areas?: string[];
}

export function VehicleInspectionForm({
  template,
  onSubmit,
  onSaveDraft,
  readonly = false,
  initialData,
  isViewMode = false,
  startStep,
  equipos,
  areas,
}: VehicleInspectionFormProps) {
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

  // ✅ Estado de decisión de aprobación (igual que StandardInspectionForm)
  const [approvalDecision, setApprovalDecision] = useState<{
    status: "approved" | "rejected" | null;
    comments: string;
  }>({ status: null, comments: "" });

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    trigger,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormDataHerraEquipos>({
    mode: "onTouched",
    defaultValues: {
      responses: {},
      vehicle: {
        tipoInspeccion: undefined,
        certificacionMSC: undefined,
        damages: [],
        damageObservations: "",
        fechaProximaInspeccion: "",
        responsableProximaInspeccion: "",
        damageImageBase64: "",
      },
      ...initialData,
      verification: sanitizeVerificationObject(initialData?.verification),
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
    },
  });

  const vehicleDamageRef = useRef<VehicleDamageSelectorRef>(null);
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
  }, [initialData, reset]);

  useEffect(() => {
    if (!isDirty || readonly) return;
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
  }, [isDirty, readonly]);

  if (!config) {
    return (
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography color="error">
          Configuración no encontrada para {template.code}
        </Typography>
      </Paper>
    );
  }

  // ✅ Misma lógica que StandardInspectionForm

  const shouldShowApprovalSection = () => {
    if (!config?.approval?.enabled) return false;
    if (!initialData) return false;

    const approvalStatuses = [
      InspectionStatus.PENDING_APPROVAL,
      InspectionStatus.APPROVED,
      InspectionStatus.REJECTED,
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
      if (initialData.status === "approved") return true;
      if (initialData.status === "pending_approval" && canApprove())
        return true;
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

  const handleApprovalSubmit = () => {
    handleFormSubmit(getValues());
  };

  const handleInvalidSubmit = (errors: FieldErrors<FormDataHerraEquipos>) => {
    console.log(errors);
    setHasSubmitErrors(true);
    irAlPrimerError();
  };

  const handleFormSubmit = async (data: FormDataHerraEquipos) => {
    // RHF anida etiquetas con punto (ej. "AÑO VEH./EQU.") en vez de
    // guardarlas planas — reconstruir antes de enviar. Ver EquipmentAutofill.ts.
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );

    // Limpiar tempId de damages
    if (data.vehicle?.damages) {
      data.vehicle.damages = data.vehicle.damages.map((damage) => ({
        type: damage.type,
        x: damage.x,
        y: damage.y,
        timestamp: damage.timestamp,
      }));
    }

    // Generar imagen de daños
    if (vehicleDamageRef.current) {
      const damageImage = await vehicleDamageRef.current.generateBase64();
      if (data.vehicle) {
        data.vehicle.damageImageBase64 = damageImage || undefined;
      }
    }

    // ✅ Misma lógica de estado que StandardInspectionForm
    const requiresApproval = config.approval?.enabled === true;

    if (requiresApproval && !isViewMode) {
      if (approvalDecision.status === "approved" && canApprove()) {
        data.status = InspectionStatus.APPROVED;
        data.approval = {
          ...data.approval,
          status: "approved",
          approvedBy: user?.username || "Supervisor",
          approvedAt: new Date().toISOString(),
          supervisorComments: approvalDecision.comments,
        };
      } else if (approvalDecision.status === "rejected" && canApprove()) {
        data.status = InspectionStatus.REJECTED;
        data.approval = {
          ...data.approval,
          status: "rejected",
          approvedBy: user?.username || "Supervisor",
          approvedAt: new Date().toISOString(),
          rejectionReason: approvalDecision.comments,
        };
      } else {
        // Un borrador que se envía **deja de ser borrador**. Antes esto
        // miraba si el documento ya existía, y como el paso de firmas lo
        // persiste antes del envío final, la inspección se quedaba en
        // borrador y no le llegaba a ningún supervisor.
        const resuelto = resolverEstadoAlEnviar({
          estadoPrevio: initialData?.status,
          requiereAprobacion: true,
        });
        data.status = resuelto.status;
        data.requiresApproval = resuelto.requiresApproval;
        data.approval =
          resuelto.status === InspectionStatus.PENDING_APPROVAL
            ? { status: "pending" }
            : initialData?.approval;
      }
    } else {
      data.status = InspectionStatus.COMPLETED;
      data.requiresApproval = false;
    }

    autorizarSalida();
    onSubmit(data);
  };

  const handleSaveDraftWithImage = async (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    if (vehicleDamageRef.current) {
      const damageImage = await vehicleDamageRef.current.generateBase64();
      if (data.vehicle) {
        data.vehicle.damageImageBase64 = damageImage || undefined;
      }
    }
    if (onSaveDraft) {
      onSaveDraft(data);
    }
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
      // Validate step 2 verification + vehicle-specific header inputs
      // Always validate ALL verification fields
      const step2FieldNames = template.verificationFields.map((f) =>
        verificationFieldPath(f.label),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const step2Valid = await trigger(step2FieldNames as any);
      const vehicleValid = await trigger([
        "vehicle.tipoInspeccion",
        "vehicle.certificacionMSC",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ] as any);
      if (step2Valid && vehicleValid) handleStepChange(3);
      else irAlPrimerError();
    } else if (activeStep === 3) {
      // Validate checklist & damages + next inspection date
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responsesValid = await trigger("responses" as any);
      const nextInspValid = await trigger([
        "vehicle.fechaProximaInspeccion",
        "vehicle.responsableProximaInspeccion",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ] as any);
      if (responsesValid && nextInspValid) handleStepChange(4);
      else irAlPrimerError();
    } else if (activeStep === 4) {
      const step4FieldNames = [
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
          if (vehicleDamageRef.current) {
            const damageImage = await vehicleDamageRef.current.generateBase64();
            if (data.vehicle) {
              data.vehicle.damageImageBase64 = damageImage || undefined;
            }
          }
          // Firmar cierra el llenado: se guarda con su estado definitivo, no
          // como borrador. El envío del paso 5 se puede no pulsar, y entonces
          // la inspección firmada no llega a ningún supervisor.
          const resuelto = estadoAlTerminarDeLlenar({
            estadoPrevio: initialData?.status,
            requiereAprobacion: config.approval?.enabled === true,
          });
          data.status = resuelto.status;
          data.requiresApproval = resuelto.requiresApproval;
          if (resuelto.status === InspectionStatus.PENDING_APPROVAL) {
            data.approval = { status: "pending" };
          }

          autorizarSalida();
          await onSaveDraft(data);
          if (initialData?._id) {
            handleStepChange(5);
          }
        }, handleInvalidSubmit)();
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
        // Se difiere la llamada a `handleSubmit(...)` al momento del evento.
        // Invocarla durante el render hacía que el analizador viera la lectura
        // de `vehicleDamageRef.current` (dentro de `handleFormSubmit`) como un
        // acceso a la ref en pleno render.
        onSubmit={(e) => void handleSubmit(handleFormSubmit, handleInvalidSubmit)(e)}
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
        noValidate
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            {config.formName}
          </Typography>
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

        {/* Info aprobación para formularios nuevos */}
        {config.approval?.enabled && !isViewMode && !initialData && (
          <Alert severity="info">
            Esta inspección requiere aprobación de un supervisor antes de ser
            finalizada.
          </Alert>
        )}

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
              readonly={readonly || isApprovalReview}
              setValue={setValue}
              isEditMode={!!initialData}
              templateCode={template.code}
              tiposEquipo={template.tiposEquipo}
            />
          ))}

        {/* STEP 2: DATOS GENERALES + TIPO DE INSPECCIÓN/MSC */}
        {activeStep === 2 && (
          <>
            <VerificationFields
              fields={template.verificationFields}
              control={control}
              errors={errors}
              readonly={readonly || isApprovalReview}
              setValue={setValue}
              isEditMode={!!initialData}
              templateCode={template.code}
              tiposEquipo={template.tiposEquipo}
            />

            {config.vehicle?.hasDamageSelector && (
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  mb: 3,
                  border: "2px solid",
                  borderColor: "primary.main",
                  backgroundColor: "action.hover",
                }}
              >
                <Grid container spacing={3}>
                  {/* TIPO DE INSPECCIÓN */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: "bold",
                          mb: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        📋 INSPECCIÓN:
                      </Typography>
                      <Controller
                        name="vehicle.tipoInspeccion"
                        control={control}
                        rules={{
                          required: "Debe seleccionar un tipo de inspección",
                        }}
                        render={({ field }) => (
                          <Box
                            sx={{ display: "flex", gap: 2 }}
                            data-question-error={errors.vehicle?.tipoInspeccion ? "true" : undefined}
                          >
                            {["inicial", "periodica"].map((tipo) => (
                              <FormControlLabel
                                key={tipo}
                                control={
                                  <Checkbox
                                    checked={field.value === tipo}
                                    onChange={() => field.onChange(tipo)}
                                    disabled={readonly}
                                    sx={{
                                      "&.Mui-checked": { color: "#1976d2" },
                                    }}
                                  />
                                }
                                label={
                                  <Typography
                                    sx={{
                                      fontWeight: "bold",
                                      fontSize: "1rem",
                                    }}
                                  >
                                    {tipo === "inicial"
                                      ? "INICIAL"
                                      : "PERIÓDICA"}
                                  </Typography>
                                }
                                sx={{
                                  border:
                                    field.value === tipo
                                      ? "3px solid #1976d2"
                                      : "2px solid #000",
                                  p: 1.5,
                                  m: 0,
                                  flex: 1,
                                  backgroundColor:
                                    field.value === tipo ? "#e3f2fd" : "#fff",
                                  transition: "all 0.3s ease",
                                  borderRadius: 1,
                                }}
                              />
                            ))}
                          </Box>
                        )}
                      />
                      {errors?.vehicle?.tipoInspeccion && (
                        <Typography
                          color="error"
                          variant="caption"
                          sx={{ mt: 1, display: "block" }}
                        >
                          {errors.vehicle.tipoInspeccion.message}
                        </Typography>
                      )}
                    </Box>
                  </Grid>

                  {/* CERTIFICACIÓN MSC */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: "bold",
                          mb: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        ✅ CERTIFICACIÓN MSC:
                      </Typography>
                      <Controller
                        name="vehicle.certificacionMSC"
                        control={control}
                        rules={{ required: "Debe seleccionar una opción" }}
                        render={({ field }) => (
                          <Box
                            sx={{ display: "flex", gap: 2 }}
                            data-question-error={errors.vehicle?.certificacionMSC ? "true" : undefined}
                          >
                            {[
                              {
                                value: "si",
                                label: "SI",
                                color: "#4caf50",
                                bg: "#e8f5e9",
                              },
                              {
                                value: "no",
                                label: "NO",
                                color: "#f44336",
                                bg: "#ffebee",
                              },
                            ].map((opt) => (
                              <FormControlLabel
                                key={opt.value}
                                control={
                                  <Checkbox
                                    checked={field.value === opt.value}
                                    onChange={() => field.onChange(opt.value)}
                                    disabled={readonly}
                                    sx={{
                                      "&.Mui-checked": { color: opt.color },
                                    }}
                                  />
                                }
                                label={
                                  <Typography
                                    sx={{
                                      fontWeight: "bold",
                                      fontSize: "1rem",
                                    }}
                                  >
                                    {opt.label}
                                  </Typography>
                                }
                                sx={{
                                  border:
                                    field.value === opt.value
                                      ? `3px solid ${opt.color}`
                                      : "2px solid #000",
                                  p: 1.5,
                                  m: 0,
                                  flex: 1,
                                  backgroundColor:
                                    field.value === opt.value ? opt.bg : "#fff",
                                  transition: "all 0.3s ease",
                                  borderRadius: 1,
                                }}
                              />
                            ))}
                          </Box>
                        )}
                      />
                      {errors?.vehicle?.certificacionMSC && (
                        <Typography
                          color="error"
                          variant="caption"
                          sx={{ mt: 1, display: "block" }}
                        >
                          {errors.vehicle.certificacionMSC.message}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            )}
          </>
        )}

        {/* STEP 3: INSPECCIÓN / MAPA DE DAÑOS */}
        {activeStep === 3 && (
          <>
            {config.alert && <AlertSection config={config.alert} />}

            {/* Secciones */}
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
                    readonly={readonly || isApprovalReview}
                  />
                ))}
              </Box>
            )}

            {/* Selector de daños */}
            {config.vehicle?.hasDamageSelector && (
              <VehicleDamageSelector<FormDataHerraEquipos>
                ref={vehicleDamageRef}
                vehicleImageUrl="/image.png"
                control={control}
                setValue={setValue}
                damageFieldName="vehicle.damages"
                observationsFieldName="vehicle.damageObservations"
                readonly={readonly}
                initialDamages={initialData?.vehicle?.damages}
                initialImage={initialData?.vehicle?.damageImageBase64}
              />
            )}

            {/* Próxima Inspección */}
            {config.vehicle?.hasNextInspectionDate && (
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  mb: 3,
                  border: "2px solid",
                  borderColor: "divider",
                  backgroundColor: "background.default",
                }}
              >
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{
                    fontWeight: "bold",
                    color: "text.secondary",
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  📅 Programación de Próxima Inspección
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box
                      sx={{
                        backgroundColor: "action.selected",
                        border: "2px solid",
                        borderColor: "text.primary",
                        borderRadius: 1,
                        p: 2,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: "bold",
                          fontSize: "1rem",
                          mb: 2,
                          textAlign: "center",
                          color: "#000",
                        }}
                      >
                        FECHA PROXIMA INSPECCIÓN
                      </Typography>
                      <Controller
                        name="vehicle.fechaProximaInspeccion"
                        control={control}
                        rules={{
                          required:
                            "La fecha de próxima inspección es obligatoria",
                        }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            disabled={readonly}
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                backgroundColor: "#fff",
                                "& fieldset": {
                                  borderColor: "#000",
                                  borderWidth: 2,
                                },
                              },
                              "& input": {
                                fontWeight: "bold",
                                fontSize: "1rem",
                                textAlign: "center",
                                color: "#000",
                              },
                            }}
                          />
                        )}
                      />
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box
                      sx={{
                        backgroundColor: "action.selected",
                        border: "2px solid",
                        borderColor: "text.primary",
                        borderRadius: 1,
                        p: 2,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: "bold",
                          fontSize: "1rem",
                          mb: 2,
                          textAlign: "center",
                          color: "#000",
                        }}
                      >
                        RESPONSABLE DE PROX. INSP.
                      </Typography>
                      <Controller
                        name="vehicle.responsableProximaInspeccion"
                        control={control}
                        rules={{
                          required:
                            "El responsable de próxima inspección es obligatorio",
                        }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            placeholder="Ingrese nombre del responsable"
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            disabled={readonly}
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                backgroundColor: "#fff",
                                "& fieldset": {
                                  borderColor: "#000",
                                  borderWidth: 2,
                                },
                              },
                              "& input": {
                                fontWeight: "bold",
                                fontSize: "1rem",
                                color: "#000",
                              },
                            }}
                          />
                        )}
                      />
                    </Box>
                  </Grid>
                </Grid>
                <Alert severity="info" sx={{ mt: 3 }}>
                  <Typography variant="body2">
                    <strong>ℹ️ Información:</strong> Estos datos se utilizan
                    para programar la siguiente inspección del vehículo.
                  </Typography>
                </Alert>
              </Paper>
            )}
          </>
        )}

        {/* STEP 4: FIRMAS Y OBSERVACIONES */}
        {activeStep === 4 && (
          <>
            {/* Conclusión */}
            {config.conclusion?.enabled && (
              <ObservationsSection
                config={config.conclusion}
                register={register}
                errors={errors}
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
              />
            )}

            {/* Aprobación */}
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
                  initialData!.status === InspectionStatus.APPROVED ||
                  initialData!.status === InspectionStatus.REJECTED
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
                : () => void handleSubmit(handleFormSubmit, handleInvalidSubmit)()
            }
            isSubmitting={isSubmitting}
            inspectionId={initialData?._id}
            formType="vehicle"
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
            formType="vehicle"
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
                  onClick={() => void handleSubmit(handleSaveDraftWithImage)()}
                  disabled={isSubmitting}
                >
                  Guardar Borrador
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
