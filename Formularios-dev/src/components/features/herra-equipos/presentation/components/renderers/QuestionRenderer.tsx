"use client";

import React, { useId } from "react";
import {
  Controller,
  Control,
  FieldErrors,
  FieldPath,
  ControllerRenderProps,
  useWatch,
} from "react-hook-form";
import {
  Box,
  Typography,
  MenuItem,
  TextField,
  ToggleButtonGroup,
  ToggleButton,
  FormControl,
  FormLabel,
  Paper,
  FormHelperText,
} from "@mui/material";
import {
  FormDataHerraEquipos,
  getNestedError,
  Question,
  QuestionResponse,
  FormFeatureConfig,
  opcionesDeRespuesta,
  valorDeRespuesta,
  MENSAJE_JUSTIFICAR,
  avisoDeFalla,
  esPreguntaCritica,
  faltaJustificar,
  noCumple,
} from "../../../types/IProps";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useInspeccionDeEquipo } from "../../context/InspeccionDeEquipoContext";

// Semantic colors for toggle buttons
const OPTION_COLORS: Record<
  string,
  { bg: string; fg: string; border: string }
> = {
  si: { bg: "#1b5e20", fg: "#fff", border: "#1b5e20" },
  no: { bg: "#b71c1c", fg: "#fff", border: "#b71c1c" },
  true: { bg: "#1b5e20", fg: "#fff", border: "#1b5e20" },
  false: { bg: "#b71c1c", fg: "#fff", border: "#b71c1c" },
  na: { bg: "#546e7a", fg: "#fff", border: "#546e7a" },
  nr: { bg: "#455a64", fg: "#fff", border: "#455a64" },
  bueno: { bg: "#1b5e20", fg: "#fff", border: "#1b5e20" },
  malo: { bg: "#b71c1c", fg: "#fff", border: "#b71c1c" },
  bien: { bg: "#1b5e20", fg: "#fff", border: "#1b5e20" },
  mal: { bg: "#b71c1c", fg: "#fff", border: "#b71c1c" },
  operativo: { bg: "#0d47a1", fg: "#fff", border: "#0d47a1" },
  mantenimiento: { bg: "#e65100", fg: "#fff", border: "#e65100" },
};

interface QuestionRendererProps<
  T extends FormDataHerraEquipos = FormDataHerraEquipos,
> {
  question: Question;
  sectionPath: string;
  questionIndex: number;
  control: Control<T>;
  errors: FieldErrors<T>;
  readonly?: boolean;
  formConfig: FormFeatureConfig;
}

export const QuestionRenderer = <
  T extends FormDataHerraEquipos = FormDataHerraEquipos,
>({
  question,
  sectionPath,
  questionIndex,
  control,
  errors,
  readonly = false,
  formConfig,
}: QuestionRendererProps<T>) => {
  const uid = useId();
  const fieldName = `${sectionPath}.q${questionIndex}` as FieldPath<T>;
  const errorId = `${uid}-err`;
  const labelId = `${uid}-lbl`;

  const descriptionConfig = formConfig.questionDescription;
  const observationConfig = formConfig.questionObservations;

  const showDescription = descriptionConfig?.enabled ?? false;
  const descriptionRequired = descriptionConfig?.required ?? false;
  const descriptionLabel = descriptionConfig?.label ?? "Descripción";
  const descriptionPlaceholder =
    descriptionConfig?.placeholder ?? "Describa el elemento...";

  const showObservations = observationConfig?.enabled ?? true;
  const observationRequired = observationConfig?.required ?? false;
  const observationLabel = observationConfig?.label ?? "Observaciones";
  const observationPlaceholder =
    observationConfig?.placeholder ?? "Ingrese observaciones adicionales...";

  const { type, options, placeholder, min, max } = question.responseConfig;

  // Crítica: si no cumple, el equipo no debe usarse. Solo en los formularios
  // que inspeccionan un equipo del inventario.
  const { conControl, criticas, porConclusion } = useInspeccionDeEquipo();
  const esCritica = conControl && esPreguntaCritica(question);
  const respuesta: unknown = useWatch({ control, name: fieldName, disabled: !esCritica });
  const fallo =
    esCritica &&
    noCumple(respuesta && typeof respuesta === "object" && "value" in respuesta ? respuesta.value : undefined);

  const getCurrentValue = (fieldValue: unknown): QuestionResponse => {
    if (fieldValue && typeof fieldValue === "object" && "value" in fieldValue) {
      return fieldValue as QuestionResponse;
    }
    return {
      value: "",
      description: "",
      observacion: "",
    };
  };

  const error =
    getNestedError(errors, `${fieldName}.value`) ??
    getNestedError(errors, fieldName as string);
  const descripcionError = getNestedError(errors, `${fieldName}.description`);
  const observacionError = getNestedError(errors, `${fieldName}.observacion`);
  // Falta la justificación: el error se muestra en la observación, no en la respuesta.
  const sinJustificar = error?.message === MENSAJE_JUSTIFICAR;

  const updateValue = (
    currentFieldValue: unknown,
    newValue: string | number | boolean,
  ): QuestionResponse => {
    const current = getCurrentValue(currentFieldValue);
    return { value: newValue, description: current.description, observacion: current.observacion };
  };

  const updateDescripcion = (
    currentFieldValue: unknown,
    newDescripcion: string,
  ): QuestionResponse => {
    const current = getCurrentValue(currentFieldValue);
    return { value: current.value, description: newDescripcion, observacion: current.observacion };
  };

  const updateObservacion = (
    currentFieldValue: unknown,
    newObservacion: string,
  ): QuestionResponse => {
    const current = getCurrentValue(currentFieldValue);
    return { value: current.value, description: current.description, observacion: newObservacion };
  };

  // Shared validate function — one rule covers value + description + observacion
  const buildValidate = (valueType: string) => (value: unknown) => {
    const response = getCurrentValue(value);

    const numValue = Number(response.value);
    if (response.value === "" || response.value === undefined || response.value === null)
      return "Este campo es obligatorio";
    if (valueType === "number" && isNaN(numValue))
      return "Debe ser un número válido";
    if (valueType === "number" && min !== undefined && numValue < min)
      return `Mínimo: ${min}`;
    if (valueType === "number" && max !== undefined && numValue > max)
      return `Máximo: ${max}`;

    if (conControl && faltaJustificar(question, response)) return MENSAJE_JUSTIFICAR;

    if (descriptionRequired && showDescription && !response.description?.trim())
      return "La descripción es obligatoria";
    if (observationRequired && showObservations && !response.observacion?.trim())
      return "La observación es obligatoria";

    return true;
  };

  // Inline description field — uses parent Controller's field (no separate Controller)
  const renderDescripcionInline = (
    field: ControllerRenderProps<T, FieldPath<T>>,
  ) => {
    if (!showDescription) return null;
    const current = getCurrentValue(field.value);
    return (
      <Box mt={2}>
        <TextField
          value={current.description || ""}
          onChange={(e) =>
            field.onChange(updateDescripcion(field.value, e.target.value))
          }
          fullWidth
          size="small"
          label={descriptionLabel}
          placeholder={descriptionPlaceholder}
          multiline
          rows={2}
          error={!!descripcionError}
          helperText={descripcionError?.message}
          disabled={readonly}
          required={descriptionRequired}
          inputProps={{
            "aria-required": descriptionRequired ? "true" : undefined,
            "aria-invalid": !!descripcionError ? "true" : undefined,
          }}
        />
      </Box>
    );
  };

  // Inline observacion field — uses parent Controller's field (no separate Controller)
  const renderObservacionInline = (
    field: ControllerRenderProps<T, FieldPath<T>>,
  ) => {
    const obsErrorId = `${uid}-obs-err`;
    const current = getCurrentValue(field.value);
    const debeJustificar = esCritica && noCumple(current.value);
    if (!showObservations && !debeJustificar) return null;
    const obligatoria = observationRequired || debeJustificar;
    const mensajeDeError = observacionError?.message ?? (sinJustificar ? MENSAJE_JUSTIFICAR : undefined);
    return (
      <Box mt={2}>
        <TextField
          value={current.observacion || ""}
          onChange={(e) =>
            field.onChange(updateObservacion(field.value, e.target.value))
          }
          fullWidth
          size="small"
          label={debeJustificar ? "Justifique la observación" : observationLabel}
          placeholder={debeJustificar ? "Qué encontró y por qué no cumple" : observationPlaceholder}
          multiline
          rows={2}
          error={!!mensajeDeError}
          helperText={mensajeDeError}
          disabled={readonly}
          required={obligatoria}
          inputProps={{
            "aria-required": obligatoria ? "true" : undefined,
            "aria-invalid": mensajeDeError ? "true" : undefined,
            "aria-describedby": mensajeDeError ? obsErrorId : undefined,
          }}
          FormHelperTextProps={{ id: obsErrorId }}
        />
      </Box>
    );
  };

  const renderInput = () => {
    switch (type) {
      case "boolean":
      case "si_no_na":
      case "bueno_malo_na":
      case "bien_mal":
      case "operativo_mantenimiento":
        return (
          <Controller
            name={fieldName}
            control={control}
            rules={{ validate: buildValidate(type) }}
            render={({ field }) => {
              const current = getCurrentValue(field.value);
              const resolvedOptions = opcionesDeRespuesta(type, options, current.value);
              const elegido = valorDeRespuesta(type, current.value);

              return (
                <>
                  <FormControl
                    component="fieldset"
                    error={!!error && !sinJustificar}
                    fullWidth
                    aria-required={question.obligatorio ? "true" : undefined}
                  >
                    <FormLabel
                      component="legend"
                      id={labelId}
                      sx={{ display: "none" }}
                    >
                      {question.text}
                    </FormLabel>
                    <ToggleButtonGroup
                      // «No» se guarda como `false`: solo lo vacío es «sin responder».
                      value={elegido === "" ? null : elegido}
                      exclusive
                      onChange={(_, newValue) => {
                        if (newValue !== null || !question.obligatorio) {
                          field.onChange(updateValue(field.value, newValue ?? ""));
                        }
                      }}
                      aria-labelledby={labelId}
                      size="small"
                      disabled={readonly}
                      sx={{ flexWrap: "wrap", gap: 0.5 }}
                    >
                      {resolvedOptions.map((option) => {
                        const colors = OPTION_COLORS[String(option.value)];
                        const isSelected = elegido === option.value;
                        return (
                          <ToggleButton
                            key={String(option.value)}
                            value={option.value}
                            aria-pressed={isSelected}
                            sx={{
                              borderRadius: "32px !important",
                              border: "none !important",
                              px: 2.5,
                              py: 0.75,
                              boxShadow: "none",
                              transition: "all 0.2s",
                              fontWeight: isSelected ? 500 : 400,
                              fontSize: "0.875rem",
                              textTransform: "none",
                              "&.Mui-selected": {
                                backgroundColor: colors?.bg ?? "#1976d2",
                                color: colors?.fg ?? "#fff",
                                "&:hover": {
                                  backgroundColor: colors?.bg ?? "#1976d2",
                                  filter: "brightness(0.92)",
                                },
                              },
                              "&:not(.Mui-selected)": {
                                backgroundColor: (theme) => theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "#e9ecef",
                                color: (theme) => theme.palette.mode === "dark" ? "text.primary" : "#495057",
                                "&:hover": {
                                  backgroundColor: (theme) => theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "#dee2e6",
                                },
                              },
                            }}
                          >
                            {option.label}
                          </ToggleButton>
                        );
                      })}
                    </ToggleButtonGroup>
                    {error && !sinJustificar && (
                      <FormHelperText id={errorId}>{error.message}</FormHelperText>
                    )}
                  </FormControl>
                  {renderDescripcionInline(field)}
                  {renderObservacionInline(field)}
                </>
              );
            }}
          />
        );

      case "text":
        return (
          <Controller
            name={fieldName}
            control={control}
            rules={{ validate: buildValidate("text") }}
            render={({ field }) => {
              const current = getCurrentValue(field.value);
              return (
                <>
                  <TextField
                    value={current.value || ""}
                    onChange={(e) =>
                      field.onChange(updateValue(field.value, e.target.value))
                    }
                    fullWidth
                    size="small"
                    placeholder={placeholder || "Ingrese su respuesta"}
                    error={!!error}
                    helperText={error?.message}
                    disabled={readonly}
                    required={question.obligatorio}
                    inputProps={{
                      "aria-required": question.obligatorio ? "true" : undefined,
                      "aria-invalid": !!error ? "true" : undefined,
                      "aria-describedby": error ? errorId : undefined,
                    }}
                    FormHelperTextProps={{ id: errorId }}
                  />
                  {renderDescripcionInline(field)}
                  {renderObservacionInline(field)}
                </>
              );
            }}
          />
        );

      // Lista cerrada de opciones. Nace del SPCC, donde el tipo de
      // autorretráctil (E/F/G) decide cuántos códigos pide el formulario: con
      // texto libre esa decisión dependía de cómo lo escribiera cada inspector.
      // Es aditivo — ninguna pregunta existente usa este tipo.
      case "select":
        return (
          <Controller
            name={fieldName}
            control={control}
            rules={{ validate: buildValidate("select") }}
            render={({ field }) => {
              const current = getCurrentValue(field.value);
              return (
                <>
                  <TextField
                    select
                    value={current.value ?? ""}
                    onChange={(e) =>
                      field.onChange(updateValue(field.value, e.target.value))
                    }
                    fullWidth
                    size="small"
                    error={!!error}
                    helperText={error?.message}
                    disabled={readonly}
                    required={question.obligatorio}
                    slotProps={{
                      formHelperText: { id: errorId },
                      htmlInput: {
                        "aria-required": question.obligatorio ? "true" : undefined,
                        "aria-invalid": error ? "true" : undefined,
                        "aria-describedby": error ? errorId : undefined,
                      },
                    }}
                  >
                    <MenuItem value="">
                      <em>Seleccione…</em>
                    </MenuItem>
                    {(options ?? []).map((opcion) => (
                      <MenuItem
                        key={String(opcion.value)}
                        value={String(opcion.value)}
                      >
                        {opcion.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  {renderDescripcionInline(field)}
                  {renderObservacionInline(field)}
                </>
              );
            }}
          />
        );

      case "textarea": {
        const textareaMaxLength = 1000;
        return (
          <Controller
            name={fieldName}
            control={control}
            rules={{ validate: buildValidate("textarea") }}
            render={({ field }) => {
              const current = getCurrentValue(field.value);
              const charCount = String(current.value || "").length;
              return (
                <>
                  <Box>
                    <TextField
                      value={current.value || ""}
                      onChange={(e) =>
                        field.onChange(updateValue(field.value, e.target.value))
                      }
                      fullWidth
                      multiline
                      rows={4}
                      size="small"
                      placeholder={placeholder || "Ingrese su respuesta"}
                      error={!!error}
                      helperText={error?.message}
                      disabled={readonly}
                      required={question.obligatorio}
                      inputProps={{
                        maxLength: textareaMaxLength,
                        "aria-required": question.obligatorio ? "true" : undefined,
                        "aria-invalid": !!error ? "true" : undefined,
                        "aria-describedby": error ? errorId : undefined,
                      }}
                      FormHelperTextProps={{ id: errorId }}
                    />
                    {!readonly && (
                      <Typography
                        variant="caption"
                        color="text.disabled"
                        sx={{ display: "block", textAlign: "right", mt: 0.5 }}
                      >
                        {charCount}/{textareaMaxLength}
                      </Typography>
                    )}
                  </Box>
                  {renderDescripcionInline(field)}
                  {renderObservacionInline(field)}
                </>
              );
            }}
          />
        );
      }

      case "number":
        return (
          <Controller
            name={fieldName}
            control={control}
            rules={{ validate: buildValidate("number") }}
            render={({ field }) => {
              const current = getCurrentValue(field.value);
              return (
                <>
                  <TextField
                    value={current.value || ""}
                    onChange={(e) => {
                      const newValue = e.target.value ? Number(e.target.value) : "";
                      field.onChange(updateValue(field.value, newValue));
                    }}
                    type="number"
                    size="small"
                    placeholder={placeholder || "0"}
                    inputProps={{
                      min,
                      max,
                      "aria-required": question.obligatorio ? "true" : undefined,
                      "aria-invalid": !!error ? "true" : undefined,
                      "aria-describedby": error ? errorId : undefined,
                    }}
                    error={!!error}
                    helperText={error?.message}
                    disabled={readonly}
                    required={question.obligatorio}
                    FormHelperTextProps={{ id: errorId }}
                  />
                  {renderDescripcionInline(field)}
                  {renderObservacionInline(field)}
                </>
              );
            }}
          />
        );

      case "date":
        return (
          <Controller
            name={fieldName}
            control={control}
            rules={{ validate: buildValidate("date") }}
            render={({ field }) => {
              const current = getCurrentValue(field.value);
              return (
                <>
                  <TextField
                    value={current.value || ""}
                    onChange={(e) =>
                      field.onChange(updateValue(field.value, e.target.value))
                    }
                    type="date"
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    error={!!error}
                    helperText={error?.message}
                    disabled={readonly}
                    required={question.obligatorio}
                    inputProps={{
                      "aria-required": question.obligatorio ? "true" : undefined,
                      "aria-invalid": !!error ? "true" : undefined,
                      "aria-describedby": error ? errorId : undefined,
                    }}
                    FormHelperTextProps={{ id: errorId }}
                  />
                  {renderDescripcionInline(field)}
                  {renderObservacionInline(field)}
                </>
              );
            }}
          />
        );

      default:
        return (
          <Typography color="error">Tipo de pregunta no soportado</Typography>
        );
    }
  };

  return (
    <Paper
      elevation={1}
      data-question-error={error ? "true" : undefined}
      sx={{
        p: 2,
        mb: 2,
        backgroundColor: (theme) =>
          theme.palette.mode === "dark" ? "background.paper" : "action.hover",
        border: "1px solid",
        borderLeftWidth: 3,
        // En rojo solo cuando hay algo que atender: falta responder o no cumple.
        borderColor: error || fallo ? "error.main" : "transparent",
        transition: "border-color 0.2s ease",
      }}
    >
      <Box display="flex" gap={2}>
        {question.image && (
          <Box
            sx={{
              flexShrink: 0,
              width: 120,
              height: 120,
              borderRadius: 1,
              overflow: "hidden",
              border: "1px solid #ddd",
            }}
          >
            <Box
              component="img"
              src={question.image.url}
              alt={question.image.caption}
              sx={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Box>
        )}
        {conControl && (
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 20, lineHeight: 1.7 }}>
            {questionIndex + 1}
          </Typography>
        )}
        <Box flex={1} minWidth={0}>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", mb: 1 }}>
            <FormLabel component="legend" id={labelId} sx={{ display: "block", flex: 1 }}>
              <Typography variant="body1" fontWeight="medium" component="span">
                {question.text}
                {question.obligatorio && (
                  <Typography
                    component="span"
                    color="error"
                    sx={{ ml: 0.5 }}
                    aria-hidden="true"
                  >
                    *
                  </Typography>
                )}
              </Typography>
            </FormLabel>
            {esCritica && criticas === "algunas" && <EstadoChip etiqueta="Crítica" color="error" />}
          </Box>
          {question.image?.caption && (
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              mb={1}
            >
              {question.image.caption}
            </Typography>
          )}
          {renderInput()}
          {esCritica && (
            <Typography variant="body2" color="error" aria-live="polite" sx={{ mt: fallo ? 1 : 0 }}>
              {fallo && (readonly ? "No cumple." : avisoDeFalla(porConclusion))}
            </Typography>
          )}
        </Box>
      </Box>
    </Paper>
  );
};
