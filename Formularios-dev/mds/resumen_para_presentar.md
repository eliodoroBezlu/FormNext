# Sistema de inspecciones y gestión de riesgos

**Avances, diciembre 2026** · versión para presentar
*(La versión técnica, para el equipo, es `plan_de_trabajo_pendientes.md`.)*

---

## En una frase

Estamos llevando a un sistema digital todo el ciclo de la seguridad en planta: desde identificar
los riesgos de cada área hasta comprobar, con inspecciones, que los controles se cumplen. La
idea es que nada dependa de planillas sueltas ni de la memoria de alguien.

## ¿Por qué se hacen las inspecciones?

Las inspecciones no son un trámite aislado. Son la última pieza de una cadena:

```
1. MATRIZ DE RIESGOS     Cada área identifica sus peligros y qué tan graves son,
                         y define cómo controlarlos.
        ↓
2. PGR                   El Programa de Gestión de Riesgos ordena esos controles
   (programa anual)      en el año: qué se hace, cuándo y quién lo hace.
        ↓
3. INSPECCIONES          Se comprueba en terreno que los controles funcionan:
   Y TAREAS              herramientas, extintores, IRO/ISOP, capacitaciones…
        ↓
4. HALLAZGOS             Lo que no cumple genera un plan de acción para corregirlo,
                         y vuelve a alimentar la matriz.
```

Por eso, para armar el PGR hace falta la matriz, y para que las inspecciones tengan sentido hace
falta el PGR.

## Dónde estamos

| Etapa | Qué hace hoy el sistema | Estado |
|---|---|---|
| **Matriz de riesgos** | Se carga desde el Excel de cada área o se arma en pantalla. El sistema calcula el nivel de cada riesgo con la metodología oficial, se envía a revisión y el superintendente la aprueba. | Construido. Falta poder descargarla en el formato oficial. |
| **PGR** | Toma las matrices aprobadas y **propone solo** las actividades del programa. Luego se programan por mes, el superintendente las aprueba y se registra el avance con evidencias. | Construido y en mejora. Faltan reglas de quién puede editar, avisos de atraso y el manejo de tareas que valen por varios años. |
| **Inspección de herramientas y equipos** | Con inventario de herramientas: el inspector elige la herramienta y el formulario se llena solo con sus datos. Los tecles exigen su inspección frecuente después de 6 usos. Se ve qué herramientas faltan inspeccionar en el mes. | Funcionando. En diseño: que el sistema decida solo si una herramienta queda fuera de uso. |
| **Extintores y sistemas de emergencia** | Estado mes a mes de cada extintor: inspeccionado, con observaciones o pendiente. | Funcionando. |
| **IRO / ISOP** | Al terminar una inspección con puntaje bajo, se genera solo el plan de acción. | Funcionando. |
| **Planes de acción** | Seguimiento de las correcciones hasta su cierre. | Funcionando. |

## Lo que viene

1. **Herramientas que quedan fuera de uso.** Cuando una pregunta crítica del formulario no se
   cumple, el sistema marcará la herramienta como inoperativa y avisará al supervisor al momento.
   El diseño ya está hecho y está en revisión.
2. **Gráficos de herramientas y equipos**, como los que ya existen para extintores: cumplimiento
   por área, herramientas atrasadas y las fallas más comunes.
3. **PGR más completo:**
   - permisos claros de quién puede editar;
   - avisos cuando una actividad se atrasa;
   - tareas que, una vez hechas, quedan vigentes por uno o dos años.
4. **Matriz en el formato oficial**, para descargarla e imprimirla.
5. **Llevar a producción** lo ya terminado.

## Lo que necesitamos que nos expliquen o decidan

Estas respuestas cambian cómo se construye lo que falta:

1. **Tareas con vigencia en el PGR.** Algunas tareas, una vez hechas, valen uno o dos años (por
   ejemplo, una capacitación o una certificación):
   - ¿Cuáles tareas tienen vigencia y de cuánto tiempo?
   - ¿Quién define esa vigencia?
   - ¿Con qué se demuestra que la tarea se hizo (certificado, acta, lista de asistencia)?
   - Cuando vence, ¿vuelve sola al programa del año siguiente?
2. **Herramienta fuera de uso:**
   - ¿Quién la revisa después de la reparación y la vuelve a habilitar?
   - Si no tiene arreglo, ¿quién pide y quién aprueba su reposición?
3. **PGR aprobado:**
   - ¿Se puede modificar durante el año?
   - Si se puede, ¿con una nueva versión aprobada otra vez?
4. **Seguimiento del PGR:** ¿quién registra el avance de cada actividad? ¿Solo su responsable, o
   también el supervisor?
5. **Matriz de riesgos:** cuando se actualiza, ¿se parte de la versión anterior o se vuelve a
   cargar el Excel completo?

## Palabras clave

- **Matriz de riesgos (IPER):** lista de los peligros de cada área, con su nivel de riesgo y sus
  controles. Formato 1.02.P06.F01.
- **PGR:** Programa de Gestión de Riesgos. Es el plan anual que convierte los controles de la
  matriz en actividades con fecha y responsable.
- **Gestión:** el año de trabajo.
- **Inspección pre-uso / frecuente:** la pre-uso se hace antes de usar la herramienta; la
  frecuente es más completa y se hace cada cierto tiempo.
- **Plan de acción:** las tareas para corregir algo que no cumplió.
