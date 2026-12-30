# Textos editables (30/12/2026)

Administración cambia textos de la pantalla sin publicar una versión nueva. Son 194: **burbujas del inicio**, **tarjetas
de Charlas**, **menú**, **tarjetas de Configuración** y **título y explicación de cada pantalla**. En Charlas también los títulos de sección.

Dos formas de hacerlo:

- **Con el lápiz:** menú de usuario › «Editar textos» (solo `admin`). Aparece un lápiz junto a cada texto, en su propia
  pantalla. Se apaga con «Terminar» o al recargar.
- **Configuración › Textos:** todos en una lista, con buscador y los cambios anteriores.

Cómo funciona:

- **El original está en el código** (`ORIGINALES`, en `features/textos/domain/models/textos.ts`). Se muestra si nadie lo
  cambió, si se borra el cambio o si el servidor no responde.
- **El servidor decide qué se puede guardar** (`textos-editables/domain/textos.ts`): el lugar de la clave
  (`inicio`, `charlas`, `menu`, `configuracion`, `pagina`), su largo máximo, sin etiquetas, enlaces ni caracteres
  invisibles. Los largos están en los dos sitios y deben ser iguales.
- **Para habilitar otro texto** de esos lugares basta el frontend: se agrega a `ORIGINALES` y se muestra con
  `<TextoEditable clave="…" />`.
- Leer: cualquiera con sesión. Cambiar y ver el historial: `admin`. Se recuerdan los últimos 20 cambios de cada uno.
- `EdicionDeTextos` va una vez en la plantilla del panel: trae los textos al cambiar de pantalla (como mucho uno por
  minuto) y muestra la barra y el cuadro de edición. `useTextos()` solo lee lo ya traído.
- No se habilitan: etiquetas de campos, botones, avisos, errores, preguntas de formularios (constructor) ni códigos de
  formatos. Las rutas y los roles del menú siguen en el código.
