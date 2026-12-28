"use client";

import { useEffect } from "react";
import { Paper, Typography } from "@mui/material";
import { getFormType } from "../../../config/form-config.helpers";
import { FormTemplateHerraEquipos, FormDataHerraEquipos } from "../../../types/IProps";
import { StandardInspectionForm } from "./StandardInspectionForm";
import { GroupedAccessoriesForm } from "./GroupedAccessoriesForm";
import { VehicleInspectionForm } from "./VehicleInspectionForm";
import { ScaffoldInspectionForm } from "./ScaffoldInspectionForm";
import { EquipoBackend } from "@/lib/actions/equipo-actions";
import { InspeccionDeEquipoProvider } from "../../context/InspeccionDeEquipoContext";

interface UnifiedFormRouterProps {
  template: FormTemplateHerraEquipos;
  onSubmit: (data: FormDataHerraEquipos) => void;
  onSaveDraft?: (data: FormDataHerraEquipos) => void;
  onSaveProgress?: (data: FormDataHerraEquipos) => void; // ✅ NUEVO
  onFinalize?: (data: FormDataHerraEquipos) => void;
  initialData?: FormDataHerraEquipos; // ✅ AGREGAR
  readonly?: boolean; // ✅ AGREGAR
  startStep?: number; // ✅ NUEVO
  equipos?: EquipoBackend[]; // ✅ NUEVO
  areas?: string[]; // ✅ NUEVO
}

/**
 * La firma y el dibujo del vehículo aparecen varios pasos después. Se traen al
 * abrir el formulario: si se pedían al llegar, una versión publicada entretanto
 * o un corte de señal los dejaba sin aparecer.
 */
function useTraerLoDeLosUltimosPasos(readonly: boolean) {
  useEffect(() => {
    if (readonly) return;
    // Si falla no pasa nada: se vuelve a pedir al llegar al paso.
    void import("@/components/ui/signature/SignatureField").catch(() => {});
    void import("@/components/ui/autocomplete/AutocompleteCustom").catch(() => {});
    new Image().src = "/image.png";
  }, [readonly]);
}

/** Elige el formulario de la plantilla, con lo que sus preguntas necesitan saber del equipo. */
export function UnifiedFormRouter(props: UnifiedFormRouterProps) {
  useTraerLoDeLosUltimosPasos(props.readonly ?? false);
  return (
    <InspeccionDeEquipoProvider template={props.template}>
      <FormularioDePlantilla {...props} />
    </InspeccionDeEquipoProvider>
  );
}

function FormularioDePlantilla({
  template,
  onSubmit,
  onSaveDraft,
  onSaveProgress,
  onFinalize,
  initialData,
  readonly = false,
  startStep,
  equipos,
  areas,
}: UnifiedFormRouterProps) {
  const formType = getFormType(template.code);

  // ✅ Wrapper para interceptar y loggear los datos
  const handleSubmitWithLog = (data: FormDataHerraEquipos) => {
    // Pasar al siguiente nivel (FormularioDinamicoPage)
    onSubmit(data);
  };


  const handleDraftWithLog = (data: FormDataHerraEquipos) => {
    if (onSaveDraft) {
      onSaveDraft(data);
    }
  };

  const commonProps = {
    template,
    onSubmit: handleSubmitWithLog,
    onSaveDraft: handleDraftWithLog,
    initialData,
    readonly,
    startStep,
    equipos,
    areas,
  };

  const scaffoldProps = {
    ...commonProps,
    onSaveProgress,  // ✅ SOLO para scaffold
    onFinalize,      // ✅ SOLO para scaffold
  };

  switch (formType) {
    case "standard":
      return <StandardInspectionForm {...commonProps} />;

    case "grouped":
      return <GroupedAccessoriesForm {...commonProps} />;

    case "vehicle":
      return <VehicleInspectionForm {...commonProps} />;

    case "scaffold":
      return <ScaffoldInspectionForm {...scaffoldProps} />;

    default:
      return (
        <Paper elevation={2} sx={{ p: 3, bgcolor: "error.light" }}>
          <Typography color="error.dark" align="center">
            Tipo de formulario no reconocido: {template.code}
          </Typography>
        </Paper>
      );
  }
}
