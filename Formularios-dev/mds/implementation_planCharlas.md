# Plan de implementación: charlas y listas de asistencia

Estado: **programado y probado en local** (2026-12-24), con la gestión en 12 tarjetas (propuesta 3). Falta desplegar.

Queda para después: archivo del roster y su calendario, avance automático del PGR, avisos de fin de mes, corregir contratistas y uso sin internet.

Diseño: https://claude.ai/artifact/3Xf6CAimsbEELiE1sXsdhD

## Qué se construye

En la tablet del área se registran las charlas y la asistencia, con el formato 1.01.P02.F03. Hay cuatro tipos:

| Tipo | De dónde sale el tema | Meta | Qué cuenta |
|---|---|---|---|
| PGR | Actividades del PGR marcadas en Configuración | Cuáles charlas por mes | Dos difusiones por charla, más el alcance del grupo |
| HSDMS | Hojas de seguridad cargadas | Cuántas por mes | Cada charla dada |
| Medio ambiente | Lo escribe el facilitador | Cuántas por mes (2 o 3) | Cada charla dada |
| Libre | Lo escribe el facilitador | Ninguna | Solo se registra |

Todo se ve por mes y por gestión.

## Lo que ya existe y se aprovecha

- **Grupos y miembros:** `pgr_grupos_responsables` y `PgrCatalogoService.miembrosDelGrupo`. Dan la lista de personas a las que debe llegar cada charla.
- **Programado y ejecutado por mes:** `Actividad.programacion[]` guarda `programado`, `realDelMes`, `realMesPasado` y `realMesAdelantado`. La regla de «atrasada» ya está ahí, y `pgr-kpi.util.ts` ya calcula por mes de corte y por gestión.
- **Firma:** `common/firma/firma.service.ts` sella la firma en el servidor con fecha y huella. En la web están `SignatureCanvas` y `SignatureField`.
- **Excel y QR:** `exceljs` y `qrcode` ya están en el backend.
- **Padrón:** `trabajadores`, con CI, nómina, puesto, área y superintendencia.

## Datos nuevos (módulo `charlas`)

| Colección | Contenido | Regla importante |
|---|---|---|
| `charlas_metas` | Área, año, mes, charlas del PGR elegidas (actividad, grupo, material), número de HSDMS y de medio ambiente | Única por área, año y mes |
| `charlas_hojas` | Hojas de seguridad: nombre, uso, material, revisión, vigente | No se borran: pasan a no vigentes |
| `charlas_difusiones` | Tipo, tema, área, fecha, horario, lugar, organizador, 1ª o 2ª, estado, mes al que cuenta, copia del grupo | La fecha real y el mes al que cuenta son campos distintos |
| `charlas_asistencias` | Difusión, CI, datos copiados de la persona, si cuenta, firma, hora | Única por difusión y CI: así nadie firma dos veces |
| `charlas_contratistas` | CI, nombre, empresa, gerencia o departamento, cargo | CI único |
| `roster_periodos` | CI, desde, hasta, en sitio, descanso o vacaciones | Se carga desde el archivo del roster |

Decisiones de diseño:

- **Contratistas en colección aparte.** `trabajadores` es el espejo del IAM y exige superintendencia, área y fecha de ingreso. Mezclarlos los haría aparecer en los grupos y buscadores del personal. Al buscar un CI se mira primero el padrón y después los contratistas.
- **Se copian los datos en cada firma y en cada difusión.** Si alguien cambia de cargo o de grupo, la lista ya cerrada sigue diciendo lo mismo.
- **El avance se calcula desde las listas cerradas**, no sumando de uno en uno. Así, anular una lista o cerrarla dos veces no descuadra el PGR.
- **El organizador firma una sola vez.** Si se lo elige del padrón, la misma firma vale como organizador y como asistente, la ponga en la lista o al cerrar. Si es de afuera, solo firma al cerrar.
- **Asistencias fuera del documento de la difusión**, porque las firmas son imágenes y pesan.

## Material de cada charla: archivo o enlace

Cada charla del PGR y cada hoja HSDMS tiene un material de uno de dos tipos: archivo subido al sistema o enlace a donde ya está el PDF.

- **El QR apunta siempre a una dirección propia del sistema** (por ejemplo `/charla/<código>`), que abre el archivo o redirige al enlace. Así se cambia el material sin reimprimir el QR.
- **Archivo:** se aprovecha `POST /upload` (PDF, hasta 10 MB), con una carpeta nueva en `carpetas-permitidas.ts`.
- **Enlace:** solo `https`. La redirección usa el enlace guardado, nunca uno que llegue en la dirección.
- **A decidir:** lo que está en `/uploads` se sirve sin iniciar sesión. Eso permite abrirlo con el QR sin cuenta, pero también lo ve cualquiera que tenga la dirección. Si algún material es interno, hay que protegerlo o dejarlo como enlace a SharePoint.

## Conexión con el PGR

Al cerrar una lista se recalcula la actividad en el mes al que cuenta:

- dentro del mes: `realDelMes`;
- después del mes: `realMesPasado` (atrasada: cuenta para la eficacia, no para la eficiencia).

Cada charla debe tener `programado: 2` en su mes, una por difusión. **Falta confirmar** cómo está cargado hoy en los PGR reales.

Antes hay que cerrar el pendiente PGR-03: el seguimiento no comprueba quién lo registra.

## Recomendación de fechas

Función pura del dominio, con pruebas:

1. Para cada charla del PGR sin 1ª difusión: el próximo día con más personas del grupo en sitio.
2. La 2ª: siete días después. Sirve para 14×7 y 7×7 porque el descanso dura 7 días.
3. Si la 2ª ya cae en el mes siguiente, se avisa al elegir la 1ª.
4. Se listan aparte las personas que no estarán en ninguna de las dos fechas.

Si aparece otro roster, la separación se comprueba contra los periodos cargados y no contra una constante.

## Fases

1. **Registrar.** Tipos de charla, lista en la tablet, firma, contratistas, cierre y Excel F03. Ya sirve sin roster.
2. **Metas y vistas.** Configuración por mes, hojas HSDMS, vista por mes y por gestión, exportaciones.
3. **PGR.** Avance automático desde las listas cerradas.
4. **Roster.** Carga del archivo, calendario y recomendaciones. Espera el archivo.
5. **Sin conexión.** Guardar en la tablet y enviar al volver la señal. Hoy la web no tiene nada de esto, así que conviene saber pronto si hace falta: cambia la fase 1.

## Lo que falta diseñar

- Revisión y vigencia de las hojas HSDMS.
- Corregir o anular una lista cerrada, con motivo.
- Lista con más de 30 firmas: el formato trae 30 filas, continúa en otra hoja.
- Avisos cuando se acerca fin de mes y falta una charla.
- Administrar contratistas: corregir, unir repetidos y dar de baja.

## Decisiones pendientes

1. Si la 2ª difusión cae en el mes siguiente, ¿cuenta para el mes en que empezó? Propuesta: sí, como atrasada.
2. ¿Quién configura las metas, quién da charlas y quién solo mira? Los roles se piden a la subsesión de IAM.
3. ¿La tablet tiene internet en la sala?
4. ¿Qué propuesta queda para ver la gestión? Hay cinco en el diseño y se pueden combinar.
5. ¿HSDMS o HDSM?
6. Roster: archivo pendiente.

## Cambios del 28/12/2026: firmar sin buscarse

- La lista muestra a **quiénes deben firmar** (el grupo de la charla o, sin grupo, el personal del área), cada
  uno con su botón. Buscarse queda para quien no está en la lista.
- En la lista ya no hay QR ni columna «¿Cuenta?». El material se abre con el botón «Ver la charla». El QR queda
  solo en Configurar. El Excel y el PDF de la lista tampoco lo llevan, y en observaciones va únicamente lo que
  escribió la persona. El PDF se saca convirtiendo ese mismo Excel (`ExcelToPdfService`).
- **Alcance:** el total es fijo (el personal del área ese día, o el grupo elegido) y lo cubre cualquiera de MSC,
  aunque sea de otra área: 7 del área más 2 de otra son 9 de 10, sin pasar de 10. Los de otras empresas se
  muestran aparte. Vale también para lo ya firmado. Toda lista guarda a su personal al empezar.
- «¿Dónde?» viene con el área. «¿Quién da la charla?» ofrece al personal del área al tocar el campo, y si la
  búsqueda falla lo dice.
- **Áreas que van juntas en charlas** (`area/domain/areas-juntas.ts` del backend): Lubricación con Maq.
  Herramientas, y Recursos Hídricos con Vías Férreas. En el maestro siguen separadas. Lo guardado con los
  nombres de antes se sigue viendo.
- El backend se publica **antes** que el frontend: la pantalla usa `GET /charlas/areas` y `GET /charlas/personal`.

## Cambios del 28/12/2026: HSDMS y medio ambiente programados

- La meta de un mes tiene **programadas** (qué hojas HSDMS y qué temas ambientales) y **a elección** (cuántas más
  elige el facilitador). `hsdms` y `ambiente` siguen siendo el total, así lo ya configurado vale como «a elección».
- Una programada se cumple solo con la suya. Las repetidas y las demás van a las que son a elección, y las que pasan
  del total también se ven. La regla está en `charlas/domain/avance.ts` (`porNumero`).
- Los temas ambientales se reconocen por el texto, sin que importen tildes ni mayúsculas.
- Cualquiera se puede repetir. El título de la hoja se copia en la meta: si se retira, el mes se sigue entendiendo.
- «Copiar al resto del año» copia también las programadas.
