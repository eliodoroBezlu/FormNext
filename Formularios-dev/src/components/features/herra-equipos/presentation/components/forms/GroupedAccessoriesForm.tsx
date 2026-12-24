"use client";

import React, { useEffect, useState } from "react";
import { Controller, useForm, useWatch, FieldErrors, Path } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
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
import { AlertSection } from "../../../common/AlertSection";
import { ColorCodeSection } from "../../../common/ColorCodeSection";
import { InspectorSignature } from "../../../common/InspectorSignature";
import { SupervisorSignature } from "../../../common/SupervisorSignature";
import { ApprovalSection } from "../../../common/ApprovalSection";
import { getFormConfig } from "../../../config/form-config.helpers";
import { ObservationsSection } from "../../../common/ObservationsSection";
import { GroupedQuestionWithGeneralObservation } from "../renderers/GroupedQuestionWithGeneralObservation";
import { VerificationFields } from "../renderers/VerificationsFields";
import { useUserRole } from "@/hooks/useUserRole";
import { Role } from "@/lib/routePermissions";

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
interface GroupedAccessoriesFormProps {
  template: FormTemplateHerraEquipos;
  onSubmit: (data: FormDataHerraEquipos) => void;
  onSaveDraft?: (data: FormDataHerraEquipos) => void;
  readonly?: boolean;
  initialData?: FormDataHerraEquipos;
  startStep?: number;
  isViewMode?: boolean;
  equipos?: EquipoBackend[];
  areas?: string[];
}

export function GroupedAccessoriesForm({
  template,
  onSubmit,
  onSaveDraft,
  readonly = false,
  initialData,
  startStep,
  isViewMode = false,
  equipos,
  areas,
}: GroupedAccessoriesFormProps) {
  const config = getFormConfig(template.code);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isViewModeUrl = searchParams.get("mode") === "view";

  // Usar cualquiera de los dos (por prop o por URL)
  const currentViewMode = isViewMode || isViewModeUrl;
  const { user, hasRole } = useUserRole();

  const [approvalDecision, setApprovalDecision] = useState<{
    status: "approved" | "rejected" | null;
    comments: string;
  }>({ status: null, comments: "" });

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
    !readonly &&
    initialData?.status === InspectionStatus.PENDING_APPROVAL &&
    canApprove();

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
      !config?.signatures ||
      typeof config.signatures.supervisor !== "object" ||
      !config.signatures.supervisor.enabled
    ) {
      return false;
    }
    if (!config.approval?.enabled) return true;

    if (initialData) {
      if (initialData.status === "approved") return true;
      if (initialData.status === "pending_approval" && canApprove())
        return true;
    }
    return false;
  };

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

  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    reset,
    trigger,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormDataHerraEquipos>({
    mode: "onTouched",
    defaultValues: {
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

  const handleInvalidSubmit = (errors: FieldErrors<FormDataHerraEquipos>) => {
    console.log("errors", errors);
    setHasSubmitErrors(true);
    irAlPrimerError('[data-question-error="true"], [aria-invalid="true"]');
  };

  const handleFormSubmit = (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    setHasSubmitErrors(false);
    const completeData = { ...data };
    const requiresApproval = config?.approval?.enabled === true;

    if (requiresApproval && !readonly) {
      if (approvalDecision.status === "approved" && canApprove()) {
        completeData.status = InspectionStatus.APPROVED;
        completeData.approval = {
          ...completeData.approval,
          status: "approved",
          approvedBy: user?.username || "Supervisor",
          approvedAt: new Date().toISOString(),
          supervisorComments: approvalDecision.comments,
        };
      } else if (approvalDecision.status === "rejected" && canApprove()) {
        completeData.status = InspectionStatus.REJECTED;
        completeData.approval = {
          ...completeData.approval,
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
        completeData.status = resuelto.status;
        completeData.requiresApproval = resuelto.requiresApproval;
        completeData.approval =
          resuelto.status === InspectionStatus.PENDING_APPROVAL
            ? { status: "pending" }
            : initialData?.approval;
      }
    } else {
      completeData.status = InspectionStatus.COMPLETED;
      completeData.requiresApproval = false;
    }

    autorizarSalida();
    onSubmit(completeData);
  };

  const handleDraftSave = (data: FormDataHerraEquipos) => {
    data.verification = rebuildVerification(
      getValues,
      template.verificationFields,
    );
    onSaveDraft?.(data);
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
      // Validate step 2 fields + accesoriosConfig count inputs
      // Always validate ALL verification fields
      const step2FieldNames = template.verificationFields.map((f) =>
        verificationFieldPath(f.label),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const step2Valid = await trigger(step2FieldNames as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const configValid = await trigger("accesoriosConfig" as any);
      if (step2Valid && configValid) handleStepChange(3);
    } else if (activeStep === 3) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const isValid = await trigger("responses" as any);
      // Si falta algo, llevar a lo primero que falta (no solo pintarlo de rojo).
      if (isValid) handleStepChange(4);
      else irAlPrimerError();
    } else if (activeStep === 4) {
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
          // Firmar cierra el llenado: se guarda con su estado definitivo, no
          // como borrador. El envío del paso 5 se puede no pulsar, y entonces
          // la inspección firmada no llega a ningún supervisor.
          const resuelto = estadoAlTerminarDeLlenar({
            estadoPrevio: initialData?.status,
            requiereAprobacion: config?.approval?.enabled === true,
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
              readonly={readonly}
              setValue={setValue}
              isEditMode={!!initialData}
              templateCode={template.code}
              tiposEquipo={template.tiposEquipo}
            />
          ))}

        {/* STEP 2: DATOS GENERALES + CANTIDADES */}
        {activeStep === 2 && (
          <>
            <VerificationFields
              fields={template.verificationFields}
              control={control}
              errors={errors}
              readonly={readonly}
              setValue={setValue}
              isEditMode={!!initialData}
              templateCode={template.code}
              tiposEquipo={template.tiposEquipo}
            />

            {config.formType === "grouped" && (
              <Paper
                elevation={3}
                sx={{ p: 3, mb: 3, border: "2px solid #2196f3" }}
              >
                <Box sx={{ mt: 3 }}>
                  <Typography
                    variant="subtitle1"
                    gutterBottom
                    sx={{
                      fontWeight: "bold",
                      color: "#000",
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    📊 Cantidad de Accesorios de Izaje a Inspeccionar
                  </Typography>

                  <Grid container spacing={2}>
                    {config.groupedConfig?.columns
                      .filter(
                        (col) => col.applicability === "requiredWithCount",
                      )
                      .map((column) => (
                        <Grid size={{ xs: 6, sm: 3 }} key={column.key}>
                          <Controller
                            name={`accesoriosConfig.${column.key}.cantidad`}
                            control={control}
                            defaultValue={0}
                            rules={{
                              required: "Ingrese cantidad",
                              min: { value: 0, message: "Mínimo 0" },
                            }}
                            render={({ field, fieldState }) => (
                              <TextField
                                {...field}
                                fullWidth
                                type="number"
                                label={column.label}
                                placeholder="0"
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                                disabled={readonly}
                                InputProps={{
                                  inputProps: { min: 0 },
                                }}
                                sx={{
                                  "& .MuiOutlinedInput-root": {
                                    backgroundColor: "#fff9c4",
                                    "& fieldset": {
                                      borderColor: "#fbc02d",
                                      borderWidth: 2,
                                    },
                                    "&:hover fieldset": {
                                      borderColor: "#f9a825",
                                    },
                                    "&.Mui-focused fieldset": {
                                      borderColor: "#f57f17",
                                    },
                                  },
                                  "& .MuiInputLabel-root": {
                                    fontWeight: "bold",
                                    color: "#000",
                                  },
                                  "& input": {
                                    fontWeight: "bold",
                                    fontSize: "1.1rem",
                                    textAlign: "center",
                                  },
                                }}
                              />
                            )}
                          />
                        </Grid>
                      ))}
                  </Grid>
                </Box>
              </Paper>
            )}
          </>
        )}

        {/* STEP 3: INSPECCIÓN / CUERPO */}
        {activeStep === 3 && (
          <>
            {config.alert && <AlertSection config={config.alert} />}

            {template.sections.map((section, sectionIndex) => (
              <Box key={sectionIndex}>
                {section.title && (
                  <Typography variant="h5" gutterBottom sx={{ mt: 3, mb: 2 }}>
                    {section.title}
                  </Typography>
                )}

                {section.questions.map((question, questionIndex) => (
                  <GroupedQuestionWithGeneralObservation
                    key={`${sectionIndex}-${questionIndex}`}
                    question={question}
                    sectionPath={`responses.${sectionIndex}.questions`}
                    questionIndex={questionIndex}
                    control={control}
                    errors={errors}
                    readonly={readonly}
                    formConfig={config}
                  />
                ))}
              </Box>
            ))}
          </>
        )}

        {/* STEP 4: FIRMAS Y OBSERVACIONES */}
        {activeStep === 4 && (
          <>
            {config.colorCode && (
              <ColorCodeSection
                config={config.colorCode}
                register={register}
                setValue={setValue}
                watch={watch}
                errors={errors}
              />
            )}

            {config.generalObservations?.enabled && (
              <ObservationsSection
                config={config.generalObservations}
                register={register}
                errors={errors}
              />
            )}

            {config.signatures?.inspector && (
              <InspectorSignature
                register={register}
                control={control}
                errors={errors}
                setValue={setValue}
                config={config.signatures.inspector}
              />
            )}

            {showSupervisorSignature() && !isApprovalReview && (
              <SupervisorSignature
                register={register}
                control={control}
                errors={errors}
                setValue={setValue}
                config={config.signatures!.supervisor}
              />
            )}

            {shouldShowApprovalSection() && !isApprovalReview && (
              <ApprovalSection
                status={initialData!.status || "pending_approval"}
                approval={initialData!.approval}
                canApprove={canApprove()}
                onApprove={handleLocalApprove}
                onReject={handleLocalReject}
                readonly={
                  initialData!.status === "approved" ||
                  initialData!.status === "rejected"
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
                : handleSubmit(handleFormSubmit, handleInvalidSubmit)
            }
            isSubmitting={isSubmitting}
            inspectionId={initialData?._id}
            formType="grouped"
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
            formType="grouped"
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
                  onClick={handleSubmit(handleDraftSave)}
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
