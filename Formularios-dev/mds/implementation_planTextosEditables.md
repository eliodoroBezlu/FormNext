# Textos editables (29/12/2026)

Configuración › Textos: administración cambia lo que dicen las **burbujas del inicio** y las **tarjetas de
Charlas** sin publicar una versión nueva.

- **El original está en el código** (`features/textos/domain/models/textos.ts`). Se muestra si nadie lo cambió, si se
  borra el cambio o si el servidor no responde.
- **El servidor decide qué se puede guardar** (`textos-editables/domain/textos.ts`): solo las claves de su lista, con su
  largo máximo, sin etiquetas, enlaces ni caracteres invisibles. Para habilitar otro texto se agrega en los dos sitios.
- Leer: cualquiera con sesión. Cambiar y ver el historial: `admin`. Se recuerdan los últimos 20 cambios de cada uno.
- `useTextos()` devuelve `t(clave)`. Pinta con lo último guardado en el navegador y se actualiza detrás.
- La vista previa usa los mismos componentes que la pantalla real: `BurbujaServicio` y `TarjetaDeTipo`.
- No se habilitan: preguntas de formularios (constructor), códigos de formatos, botones ni avisos de error.

De paso, el texto de las burbujas ya no cambia de tamaño en el celular: `body1` lo agrandaba y se salía del círculo.
