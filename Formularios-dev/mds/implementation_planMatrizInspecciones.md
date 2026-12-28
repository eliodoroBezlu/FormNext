# Matriz de inspecciones (28/12/2026)

Configuración › Matriz de inspecciones: **qué inspecciona cada área**. Reemplaza al control en Excel solo en la
parte de decir qué le toca a quién. Diseño acordado: https://claude.ai/artifact/FhaTvBG8BArEggFgANdLNq

## Qué hace y qué no
- Una celda está marcada (le toca) o **libre**. Lo libre se puede inspeccionar igual: no bloquea nada.
- **Solo configura.** Por decisión del usuario no calcula cumplimiento y no cambia «Gráficos › Herramientas y
  equipos», «Mis inspecciones» ni los formularios. Si algún día se conectan, la fuente es `GET /matriz-inspecciones`.
- Compara lo marcado con el inventario y lista las diferencias; cada una se corrige o se da por buena.

## Cómo está hecho
- Backend `src/modules/matriz-inspecciones/`: un solo documento en `matriz_inspecciones` con las columnas, las
  filas (ids del maestro, no nombres) y las diferencias confirmadas. `version` evita que dos personas se pisen.
- Mientras nadie la guarde, `GET` devuelve lo del Excel (`matrizInicial`) con `version: 0`. No hay script que correr.
- Los equipos por celda salen de los `tiposEquipo` de las plantillas de la columna. Cilindros, manlift y puente grúa
  no tienen tipo de equipo: cuando su plantilla lo tenga, la cantidad aparece sola.
- Una columna quitada queda oculta y conserva lo marcado.
- **Áreas que van juntas** (`area/domain/areas-juntas.ts`, la misma regla que las charlas): Lubricación con Maq.
  Herramientas, y Recursos Hídricos con Vías Férreas.
- Solo administración: `/dashboard/config` ya lo exige y el servidor también. Burbuja en el dashboard con rol `admin`.
