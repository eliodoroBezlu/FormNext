export interface ResponseOption {
  label: string;
  value: string | number | boolean;
  color?: string;
}

export type ResponseType =
  | 'si_no_na'
  | 'bueno_malo_na'
  | 'bien_mal'
  | 'operativo_mantenimiento'
  | 'text'
  | 'textarea'
  // Lista cerrada: las alternativas viajan en `responseConfig.options`. A
  // diferencia de `si_no_na` y compañía, aquí no hay opciones por defecto —
  // sin opciones declaradas la pregunta no ofrece nada que elegir.
  | 'select'
  | 'number'
  | 'boolean'
  | 'date';

export const FIXED_OPTION_COLORS: readonly string[] = ['#1976d2', '#607d8b', '#ffffff'];

export const DEFAULT_OPTIONS_MAP: Partial<Record<ResponseType, ResponseOption[]>> = {
  boolean: [
    { value: true, label: 'Sí' },
    { value: false, label: 'No' },
  ],
  si_no_na: [
    { value: 'si', label: 'Sí' },
    { value: 'no', label: 'No' },
    { value: 'na', label: 'N/A' },
  ],
  bueno_malo_na: [
    { value: 'bueno', label: 'Bueno' },
    { value: 'malo', label: 'Malo' },
    { value: 'na', label: 'N/A' },
  ],
  bien_mal: [
    { value: 'bien', label: 'Bien' },
    { value: 'mal', label: 'Mal' },
  ],
  operativo_mantenimiento: [
    { value: 'operativo', label: 'Operativo' },
    { value: 'mantenimiento', label: 'Mantenimiento' },
  ],
};

/**
 * La respuesta de una pregunta «Sí/No» como `true` o `false`. Se guardó de dos
 * formas (`true` y `"si"`) y las dos son la misma respuesta.
 */
export const valorDeRespuesta = (tipo: ResponseType, valor: unknown): unknown => {
  if (tipo !== 'boolean') return valor;
  if (valor === 'si' || valor === 'true') return true;
  if (valor === 'no' || valor === 'false') return false;
  return valor;
};

/**
 * Los botones que ofrece una pregunta. «Sí/No» ofrece solo eso, aunque la
 * plantilla traiga guardadas las opciones de otro tipo (el servidor le ponía
 * SI/NO/N/A). «N/A» aparece solo si ya se había respondido así.
 */
export const opcionesDeRespuesta = (
  tipo: ResponseType,
  opciones: ResponseOption[] | undefined,
  valor: unknown,
): ResponseOption[] => {
  const propias = DEFAULT_OPTIONS_MAP[tipo] ?? [];
  if (tipo !== 'boolean') return opciones?.length ? opciones : propias;
  return valor === 'na' ? [...propias, { value: 'na', label: 'N/A' }] : propias;
};

export interface ResponseConfig {
  type: ResponseType;
  options?: ResponseOption[];
  placeholder?: string;
  min?: number;
  max?: number;
  groupedConfig?: {
    columns: Array<{
      key: string;
      label: string;
      applicability: 'required' | 'notApplicable' | 'requiredWithCount';
    }>;
    instructionText?: string;
  };
}

export interface GroupedQuestionData {
  values: {
    [key: string]: string; // "si", "no", "na"
  };
  observacion: string;
}

export interface ColumnConfig {
  key: string;
  label: string;
  applicability: 'required' | 'notApplicable' | 'requiredWithCount';
}

export interface Question {
  _id?: string;
  text: string;
  obligatorio: boolean;
  responseConfig: ResponseConfig;
  order?: number;
  image?: {
    url: string;
    caption: string;
  };
  isGrouped?: boolean;
}

export interface QuestionResponse {
  value: string | number | boolean;
  observacion?: string;
  description?: string;
}

export type QuestionResponseUnion = QuestionResponse | GroupedQuestionData;

export const isGroupedQuestionData = (obj: unknown): obj is GroupedQuestionData => {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'values' in obj &&
    'observacion' in obj &&
    typeof (obj as GroupedQuestionData).values === 'object' &&
    (obj as GroupedQuestionData).values !== null &&
    typeof (obj as GroupedQuestionData).observacion === 'string'
  );
};

export const isQuestionResponse = (obj: unknown): obj is QuestionResponse => {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'value' in obj &&
    (typeof (obj as QuestionResponse).value === 'string' ||
     typeof (obj as QuestionResponse).value === 'number' ||
     typeof (obj as QuestionResponse).value === 'boolean')
  );
};
