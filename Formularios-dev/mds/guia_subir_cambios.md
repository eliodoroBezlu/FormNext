# Guía para subir los cambios sin chocar

Preparada el 2026-12-24. Es la **hoja de ruta única**: junta el código y la base de datos. El detalle de cada cambio está en [despliegue_produccion_cambios_bd.md](despliegue_produccion_cambios_bd.md).

**Regla principal:** respaldo → backend → scripts de la base → frontend → revisar. Un paso a la vez; si algo no sale como dice aquí, se para.

Quién hace qué: los commits los puede preparar Claude; **todo lo de producción lo hace usted**.

## Qué se sube

| | Cambios | Qué trae |
|---|---|---|
| `BackendForm` | 82 archivos | Inventario con tipos de equipo, tecles y control de usos, estados y paradas de planta, control inteligente, gráficos de herramientas, charlas |
| `FormNext` | 135 archivos | Las pantallas de lo mismo, la burbuja «Charlas» y los avisos de la campana |

No hay librerías nuevas ni variables de entorno nuevas.

## Dónde podemos chocar

| Riesgo | Cómo se evita |
|---|---|
| Subir a `master` puede publicar solo en Railway | Se trabaja en una rama. A `master` se une el día del cambio, primero el backend |
| Una plantilla se actualiza mientras alguien llena una inspección | Hacerlo fuera de turno y avisar |
| Reemplazar colecciones con JSON borra lo que se registró mientras tanto | **No** usar esa vía esta vez: correr los scripts directo contra producción |
| Llevar a producción los datos locales | No exportar la base local: tiene datos de prueba y pisaría lo que producción tenga distinto. El inventario corregido se sube por Excel (paso 7) |
| El control inteligente bloquea por algo que el formato no marca en rojo (Vehículos) | Corregirlo **antes** del script 4 (paso 4) |
| La regla de los 6 usos del tecle queda apagada al subir el backend | Correr el script 6 enseguida |
| Los archivos subidos se borran en cada despliegue | Ver «Archivos de las charlas» |
| Cruzarse con la subida del IAM | No hacer las dos el mismo día. Esta no depende de ella |

## Paso 1. Antes del día (sin tocar producción)

- [ ] Commit en una rama `feat/herramientas-y-charlas`, en los dos repositorios.
- [ ] Confirmar en Railway si `master` publica solo (*Settings › Source*).
- [ ] Confirmar en producción:
  - [x] la plantilla F19 «Arnés y conectores» (Rev 4) está **obsoleta**;
  - [x] el inventario está cargado (1.901 equipos). 1.878 apuntan a ubicaciones que en producción no existen: las repone el Excel del paso 7;
  - [x] la limpieza del 27 de noviembre (`limpieza-datos/`) ya se subió.
- [ ] Decidir dónde van los archivos de las charlas.
- [ ] Elegir día y hora fuera de turno, y avisar.

## Paso 2. Respaldo

Solo lee producción. Se corre **dos veces**: unos días antes, para ensayar los scripts sobre una copia con los datos reales, y el mismo día, como respaldo.

Desde `BackendForm/BackendForm`, en PowerShell. La cadena de conexión la pone usted.

```powershell
$env:MONGODB_URI = "<cadena de conexión de producción>"
```

```powershell
node scripts/respaldar-colecciones.cjs templateherraequipos equipos config_formularios inspections_herra_equipos equipment_inspection_tracking clasificaciones ubicacions plantillas_monitoreo reportes_monitoreo prestamos_spcc solicitudes_prestamo areas superintendencias gerencias trabajadors
```

- [ ] La salida dice la base de **producción** y se creó la carpeta en `respaldos/`.

## Paso 3. Subir el backend

- [ ] Unir la rama a `master` en `BackendForm` y esperar a que Railway termine.
- [ ] `https://<backend>/salud/listo` responde bien.

El frontend viejo sigue funcionando con el backend nuevo, salvo la edición de equipos: que nadie edite el inventario hasta terminar.

## Paso 4. Que las preguntas críticas sean las del formato oficial

**Criterio (usuario, 2026-12-24): si en el Excel oficial la casilla está en rojo, es crítica; si no, no.** «Obligatorio» en el constructor tiene que coincidir con ese rojo.

Comparado con los Excel de `src/templates`:

| Plantilla | Resultado |
|---|---|
| F39 Amoladora, F40 Esmeril, F05 Taladro, F42 Equipos de soldar, F33 Escaleras | Coinciden todas |
| F19 SPCC | Coincide; las 4 distintas son datos («Tipo de arnés»…), no pueden fallar |
| **3.04.P48.F03 Vehículos** | Sobran 3: **Interior, Placa y Micas**, en «Luces», no están en rojo |

La 13 de la F42 («Presenta fugas…») **se queda como está**: la columna del formato es «Condición es estándar: SI / NO», así que «Sí» es la condición correcta.

- [ ] *Configuración › Herramientas*, **3.04.P48.F03**: **Nueva revisión** → en «Luces», quitar «Obligatorio» a Interior, Placa y Micas → guardar → **Publicar revisión**. Sin esto, 10 de las 444 inspecciones de vehículos habrían dejado el vehículo inoperativo por algo que el formato no considera crítico.

## Paso 5. Scripts de la base, en este orden

Cada uno se corre primero **sin** `--apply`: solo muestra lo que haría. Si está bien, se repite con `--apply` al final. Repetir un script no daña nada.

1. Tipos de equipo:
   ```powershell
   node scripts/completar-tipos-equipo.cjs
   ```
2. Nombre del taladro:
   ```powershell
   node scripts/renombrar-tipo-equipo.cjs --de "Taldro de banco" --a "Taladro de banco"
   ```
3. Responsables de los equipos:
   ```powershell
   node scripts/migrar-responsables-padron.cjs
   ```
4. Conectar plantillas con el inventario. **Desde aquí se enciende el control inteligente** en F19, F33, F39, F40, F42, F05 y F03:
   ```powershell
   node scripts/vincular-plantillas-equipos.cjs
   ```
5. Conectar las inspecciones anteriores con su equipo:
   ```powershell
   node scripts/vincular-inspecciones-equipos.cjs
   ```
6. Control de usos de los tecles:
   ```powershell
   node scripts/configurar-control-de-usos.cjs --plantilla 3.04.P37.F24 --usos 6 --siguiente 3.04.P37.F25
   ```
7. Frecuencia mensual:
   ```powershell
   node scripts/configurar-frecuencias.cjs
   ```

- [ ] Al terminar, soltar la conexión:

```powershell
Remove-Item Env:MONGODB_URI
```

Lo que tienen que mostrar, según la copia de producción del 24 de diciembre:

| Script | Resultado |
|---|---|
| 1 | 12 tipos que se completan, 2 nuevos; corrige las claves de Escalera, Amoladora y Esmeril |
| 2 | 9 equipos |
| 3 | 39 equipos |
| 4 | 8 plantillas |
| 5 | unas 960 inspecciones |
| 6 | 142 cuentas; 28 renombradas y 3 repetidas que se descartan |
| 7 | 6 plantillas en mensual |

Los scripts 4 y 5 solo muestran estos números si los anteriores ya se aplicaron: simular, aplicar y pasar al siguiente.

## Paso 6. Subir el frontend

- [ ] Unir la rama a `master` en `FormNext` y esperar a que Railway termine.

## Paso 7. Datos del inventario y ajustes, en la aplicación

Las correcciones del inventario hechas en local (2 y 3 de diciembre) viven en un Excel. **Se sube el Excel, no la base local.**

- [ ] *Áreas*: dar de baja la «Generacion» repetida (código 3368). Se queda la 3316. Antes, ver que ningún equipo use la 3368.
- [ ] *Inventario › Subir Inventario Excel*: `importaciones/Inventario-corregido-v2.xlsx`.
  - Trae 13 amoladoras y 4 escaleras nuevas, los responsables con su nombre del padrón y el «código antiguo» sin nombres de personas.
  - Con la copia de producción del 24 de diciembre: **17 creados, 1.877 actualizados y 1 omitido (L-262)**. Son tantos porque a casi todos les repone la ubicación.
  - **Revisar la vista previa antes de aceptar.** El Excel manda: si alguien corrigió un equipo directamente en producción, lo pisa. Si dice que omite 16 o más, falta dar de baja la «Generacion» 3368. Si los creados no son 17, no aceptar.
  - Después, ponerle a mano la ubicación al vehículo **L-262**: su responsable figura en una superintendencia que no está en el maestro.
  - Los avisos de «ESCALERA DOBLE O DE TIJERA no es una opción» son esperados: no impiden la carga.
- [ ] *Tipos de equipo*: crear «Tecle» con: Accionamiento (lista: Cadena / Palanca, obligatoria), Capacidad (número, t, obligatoria), Cadena (mm), Color, Año de fabricación (número), Carga de prueba (número, kg), Organismo certificador, N° de certificado, Fecha de certificación (fecha) y Vencimiento del certificado (fecha).
- [ ] *Inventario › Subir Inventario Excel*: `importaciones/Inventario-Tecles-2026-v2.xlsx`. Tienen que salir 327 creados y ninguna característica nueva.
- [ ] Constructor, F24 y F25: elegir el tipo «Tecle» y conectar TAG, área, tipo y capacidad. Si la plantilla ya tiene inspecciones, pide nueva revisión.
- [ ] Repetir el script 5 (`vincular-inspecciones-equipos.cjs`), para conectar las inspecciones de los equipos recién cargados.
- [ ] Con la L-262 ya corregida, correr el script de ubicaciones. Quita una regla vieja que impide repetir un nombre de ubicación en dos áreas. Antes de los Excel no corre, porque encuentra ubicaciones perdidas:
  ```powershell
  node scripts/migrar-ubicaciones-jerarquia.cjs
  ```
- [ ] *Configuración › Paradas de planta*: anotar los meses de parada. La pregunta de frecuencia empieza apagada; se enciende cuando usted quiera.

## Paso 8. Revisar

- [ ] Como **técnico**: Amoladora muestra áreas y códigos. Es lo primero que hay que mirar.
- [ ] Como técnico: abrir F24, elegir un tecle y ver «X de 6 usos».
- [ ] Como **administrador**: Gráficos › Herramientas y equipos, la campana y Charlas.
- [ ] Bajar el PDF de una inspección.

## Si algo sale mal

1. **Código:** en Railway, volver al despliegue anterior (backend y frontend).
2. **Datos:** restaurar la colección del respaldo, por ejemplo:

```powershell
node scripts/respaldar-colecciones.cjs --restaurar respaldos/<carpeta>/equipos.json
```

Si se vuelve al backend viejo hay que restaurar `equipos`: el viejo no entiende la lista de responsables. La restauración devuelve los documentos del respaldo a como estaban; no toca los creados después.

## Archivos de las charlas

El material se guarda en la carpeta `uploads` del servidor. Según `docs/DESPLIEGUE.md`, el disco de Railway se borra en cada despliegue, así que un PDF subido se perdería y su QR dejaría de abrir.

- **Desde el primer día:** cargar el material como **enlace** (Drive o donde ya esté).
- **Para subir archivos:** antes, un volumen de Railway montado en `/app/uploads`.

Las firmas y las listas de asistencia no corren ese riesgo: están en la base de datos.

## Qué se probó

- **Todo el recorrido (scripts y Excel) sobre una copia de producción del 2026-12-24** (4.684 inspecciones, 1.901 equipos): sin errores. El inventario quedó como el local, salvo la L-262. Ahí se encontró y corrigió que el script 1 duplicaba características.
- Los 7 scripts, en este orden, sobre una copia temporal hecha con el respaldo local del 2026-12-03 (2.055 inspecciones y 1.918 equipos): sin errores, y la segunda corrida no encontró nada por cambiar. Los datos de producción pueden diferir: por eso primero se simula.
- El inventario: sobre el respaldo **sin corregir** del 2026-12-02 se corrieron los scripts y se cargaron los dos Excel. Quedó idéntico al inventario local, sin faltantes ni diferencias.
- Backend: 1.295 pruebas, todas pasan, y compila.
- Frontend: 207 pruebas, todas pasan, y compila igual que en producción.
