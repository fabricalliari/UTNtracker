# UTrackerN

Árbol de habilidades interactivo del plan **2023 de Ingeniería en Sistemas de Información**
de la **UTN Facultad Regional Tucumán**. El estudiante marca su avance y ve en tiempo real qué
materias se le desbloquean, qué finales tiene habilitados y cuánto le falta para el título
intermedio de Analista.

Fork de [UTNtracker, de Mateo Rusconi](https://github.com/mateorusconi/UTNtracker).
El mapa de Ingeniería sigue la grilla regional del Plan 2023. El seguimiento del título
intermedio usa los estados compartidos de las materias y el Seminario Integrador.

**[Abrir el tracker](https://fabricalliari.github.io/UTNtracker/)**

La versión independiente permite elegir Campus, Valle de bloques, Acero y ceniza, Matrix, Liquid Glass o Frutiger Aero,
con acento propio y modo claro u oscuro. Dentro de ModernSysacad hereda esos ajustes de la
extensión. Para llevar tu avance desde el sitio original o entre vistas, exportá un respaldo
JSON desde el menú lateral e importalo donde quieras continuar.

---

## Deploy

GitHub Pages, con el workflow de [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
Cada push a `main` valida, buildea y publica.

El paso de validación corre `npm run check` **antes** de publicar: un dato académico mal cargado
es peor que la página caída.

Tres detalles que hacen falta para que Pages sirva un export de Next:

- El sitio vive en `/UTNtracker`, no en la raíz del dominio, así que el `basePath` entra por la
  variable `PAGES_BASE_PATH`. En `npm run dev` queda vacía y todo corre en `/`.
- `trailingSlash: true`, para que cada ruta se emita como `carpeta/index.html`. Sin eso Pages
  responde 404 al entrar directo a cualquier URL que no sea la raíz.
- `.nojekyll` en `out/`, porque Jekyll ignora las carpetas que empiezan con guion bajo y se
  llevaría puesto todo `_next/`.

El avance vive en el `localStorage` de cada navegador: no hay cuentas ni servidor, así que cada
uno ve solo lo suyo y nada viaja a ningún lado.

**Ojo con esto:** el `localStorage` es por navegador y por origen. Sobrevive a cerrar la pestaña y
a reiniciar la máquina, pero **no sincroniza entre dispositivos** y se pierde si borrás los datos
del navegador o entrás en incógnito. Para eso está el respaldo en JSON (abajo).

GitHub Pages sirve todos los repos de una cuenta desde el mismo origen
(`usuario.github.io`), así que **comparten `localStorage`** con cualquier otro proyecto que
publiques ahí. Por eso la clave va con prefijo: `utrackern:v1`.

---

## Respaldo del avance (`src/lib/respaldo.ts`)

Dos íconos en el rail: **descargar** el avance como JSON y **cargar** uno guardado. Es lo que
suple la falta de cuentas: te llevás el archivo a otro dispositivo y lo cargás ahí.

El archivo que entra es **dato ajeno**, no código nuestro: puede estar corrupto, ser de otra app,
traer slugs de una versión vieja del plan o estados inventados. Por eso `leerRespaldo` nunca tira
una excepción — valida entrada por entrada y devuelve qué ignoró:

| Entrada | Qué hace |
|---|---|
| No es JSON | Error claro, no toca el avance |
| Slug que no existe en el plan | Lo descarta y lo cuenta como "sin reconocer" |
| Estado inventado (`promocionada`) | Lo descarta |
| `nota` o `fecha` con tipo raro | Descarta el campo, conserva la materia |
| Archivo de otro plan | Avisa, pero importa lo que reconoce |
| Nada válido | Error, no borra nada |

Importar **pisa** el avance actual, así que sale con `Deshacer` en el toast. También acepta un
`Progreso` pelado, sin el envoltorio, por si alguien copia y pega solo esa parte.

---

## Alcance

Este tracker modela **un solo plan de estudios**: Ingeniería en Sistemas de Información,
**Plan 2023** (Ord. CS N° 1877/2022) de la UTN FRT, más su título intermedio de Analista
Desarrollador/a.

Queda explícitamente **afuera**:

- El **Plan 2008** y el régimen de transición entre planes.
- Otras carreras de FRT, y el "subir plan" genérico del rail lateral del §4.1 del prompt
  maestro. El rail arranca con inicio · exportar · buscar · mapa · estadísticas; sin
  selector de carrera ni de plan. El `#2023` del panel es una etiqueta, no un desplegable.
- Equivalencias, pases y reconocimientos de materias de otras instituciones.
- La Fase 6 opcional del prompt maestro (backend multi-carrera).

No hay datos ni lógica de otros planes en el repo. Las únicas dos menciones al Plan 2008 están
en comentarios del dataset y solo citan el alcance de la Res. CD 2386/2025, que habilita las
mismas electivas para los dos planes.

---

## Comandos

```bash
npm run dev         # http://localhost:3000
npm run build       # export estático a out/
npm run validar     # valida el dataset contra las ordenanzas (16 reglas)
npm test            # 114 tests de Vitest
npm run typecheck   # tsc --noEmit, strict, sin any
npm run check       # typecheck + validar + test
```

---

## Árbol de carpetas

Lo que existe hoy (`✔`) y dónde va a caer lo de cada fase.

```
UtnFRTracker/
├── package.json                         ✔
├── tsconfig.json                        ✔  strict + noUncheckedIndexedAccess
├── vitest.config.ts                     ✔
├── next.config.ts                       ✔  output: 'export'
├── postcss.config.mjs                   ✔  Tailwind v4
├── components.json                      ✔  para futuros `npx shadcn add`
│
├── scripts/
│   └── validar-plan.ts                  ✔  corré esto antes de tocar la UI
│
├── tests/
│   ├── ayudas.ts                        ✔  habla en N° oficiales del Anexo I
│   ├── correlativas.test.ts             ✔  criterios de aceptación del §6
│   ├── reglas-especiales.test.ts        ✔  PF, PPS, Seminario, electivas
│   ├── layout.test.ts                   ✔  posiciones determinísticas
│   ├── seleccion.test.ts                ✔  subgrafo resaltado
│   ├── mesas.test.ts                    ✔  calendario y prioridad de finales
│   └── respaldo.test.ts                 ✔  archivos rotos, ajenos y a medias
│
├── public/
│   ├── manifest.json                    ·  Fase 5
│   └── icons/                           ·  Fase 5
│
└── src/
    ├── data/
    │   ├── plan-utn-frt-isi-2023.ts     ✔  DATASET SAGRADO — no se inventa nada acá
    │   └── mesas-2026.ts                ✔  calendario oficial de mesas
    │
    ├── lib/
    │   ├── tipos.ts                     ✔  Progreso / RegistroProgreso
    │   ├── progreso.ts                  ✔  primitivas puras sobre el avance
    │   ├── grafo.ts                     ✔  el motor de correlativas
    │   ├── layout.ts                    ✔  x = (nivel-1) × (ANCHO + GAP)
    │   ├── etiquetas.ts                 ✔  la línea meta de la tarjeta
    │   ├── theme.ts                     ✔  ACENTO y los 7 estados visuales
    │   ├── mesas.ts                     ✔  contador de mesas y prioridad de finales
    │   ├── respaldo.ts                  ✔  exportar e importar el avance en JSON
    │   └── demo.ts                      ✔  andamio: avance falso para ver los 7 estados
    │
    ├── store/
    │   ├── usar-progreso.ts             ✔  Zustand + persist `utrackern:v1`
    │   └── usar-mapa.ts                 ✔  selección, capas y paneles (efímero)
    │
    ├── app/
    │   ├── layout.tsx                   ✔
    │   ├── page.tsx                     ✔
    │   └── globals.css                  ✔  tokens con nombres de shadcn
    │
    └── components/
        ├── tema.tsx                     ✔  claro/oscuro (sin persistir hasta la Fase 4)
        ├── ui/
        │   └── context-menu.tsx         ✔  wrapper shadcn sobre Radix
        ├── layout/
        │   ├── topbar.tsx               ✔  identidad, capas, ejemplo, información
        │   ├── rail.tsx                 ✔  rail de 64 px + respaldo
        │   └── info-dialog.tsx          ✔  totales + leyenda de estados
        ├── mapa/
        │   ├── canvas.tsx               ✔  React Flow
        │   ├── materia-node.tsx         ✔  tarjeta + menú de estados
        │   ├── correlativa-edge.tsx     ✔  color por estado, estilo por tipo
        │   ├── columnas-anio.tsx        ✔  etiquetas de año y cuatrimestre
        │   └── controles.tsx            ✔  zoom, encuadre y tema
        └── paneles/
            ├── panel-lateral.tsx        ✔  contenedor flotante
            ├── anillo.tsx               ✔  donut SVG de progreso
            ├── estadisticas.tsx         ✔  anillos y contadores
            ├── seleccion.tsx            ✔  MATERIA PRIORITARIA y requisitos
            ├── electivas.tsx            ✔  catálogo de las 21 y horas por nivel
            └── finales.tsx              ✔  próximas mesas y qué final priorizar
```

---

## El motor (`src/lib/grafo.ts`)

Todas las funciones son **puras**. El `Grafo` es un índice inmutable que se construye una vez
con `construirGrafo(PLAN)` y se pasa como último argumento.

### Los dos ejes

| Función | Devuelve | Regla |
|---|---|---|
| `puedeCursar(materia, progreso, grafo)` | `boolean` | Las de `paraCursar.regularizadas` están `regular` **o** `aprobada`, y las de `paraCursar.aprobadas` están `aprobada`. |
| `puedeRendirFinal(materia, progreso, grafo)` | `boolean` | La materia está `regular` **y** todas las de `paraRendir.aprobadas` están `aprobada`. `false` para la PPS. |
| `getHabilitacion(materia, progreso, grafo)` | `'disponible' \| 'bloqueada' \| 'final-habilitado' \| 'final-bloqueado'` | Deriva los cuatro estados visuales. |
| `derivar(materia, progreso, grafo)` | `MateriaDerivada` | Todo lo anterior de una pasada, más `faltaFinalCorrelativo`, `requisitosFaltantes` e `inconsistente`. |
| `derivarTodas(progreso, grafo)` | `Map<slug, MateriaDerivada>` | Un solo cálculo por cambio de progreso. |

### Topología

| Función | Devuelve |
|---|---|
| `requisitosDirectos(slug, grafo, tipos?)` | Aristas entrantes → sección `REQUISITOS DIRECTOS` |
| `desbloqueaDirectamente(slug, grafo, tipos?)` | Aristas salientes → `DESBLOQUEA DIRECTAMENTE (n)` |
| `ancestros(slug, grafo, tipos?)` | `Set<slug>` transitivo hacia arriba → resaltado `· Requisito` |
| `descendientes(slug, grafo, tipos?)` | `Set<slug>` transitivo hacia abajo → `· Desbloquea materia` |
| `desbloqueaEnCadena(slug, progreso, grafo)` | `slug[]` de lo que hoy está **bloqueado** y se destrabaría → caja `MATERIA PRIORITARIA` |
| `detectarCiclos(grafo, tipos?)` | `string[][]` — tiene que dar `[]` |

`tipos` es `['cursar']` por defecto. El grafo de `'rendir'` incluye las 35 previas de Proyecto
Final y satura la vista: por eso la capa arranca apagada (§4.3).

**Sobre `desbloqueaEnCadena`:** la simulación aprueba la materia elegida y después, en cascada,
**solo** las descendientes que van quedando habilitadas. Nunca regala requisitos de afuera de la
cadena. Por eso aprobar Algoritmos (6) con Lógica (5) y Sistemas y Procesos de Negocio (8) ya
aprobadas destraba 13, 14, 16, 19 y 20 — pero **no** Diseño de SI (23), que además exige Inglés I.
Devuelve también electivas y el Seminario; filtrá con `esDelPlan` si querés el número
"solo carrera".

### Agregados

| Función | Devuelve |
|---|---|
| `estadisticas(progreso, grafo)` | Contadores sobre **36 obligatorias + PPS = 37**. No incluye electivas ni Seminario. |
| `horasElectivasPorNivel(progreso, grafo)` | Horas semanales aprobadas vs. 4 / 6 / 10 por nivel. |
| `progresoTituloIntermedio(progreso, grafo)` | Avance sobre las 24 del Analista (1..23 + Seminario). |

### Lo que se persiste

Solo `Progreso = Record<slug, { estado, nota?, fecha? }>`. Una materia ausente del record es
`pendiente`, así que el `localStorage` arranca en `{}`. **Nada derivado se guarda**: cuando se
actualice el plan, los datos viejos mentirían.

---

## El mapa (`src/lib/layout.ts` + `src/components/mapa/`)

### Layout determinístico

Nada de dagre: `calcularLayout(materias)` es una función pura, misma entrada → mismas
coordenadas. El estudiante construye memoria espacial del mapa y este no puede reacomodarse solo
entre renders.

| Constante | Valor | Qué es |
|---|---|---|
| `ANCHO_NODO` / `ALTO_NODO` | 250 / 74 | La tarjeta |
| `GAP_COLUMNAS` | 150 | Aire entre columnas (paso de 400) |
| `GAP_NODOS` | 26 | Aire vertical entre tarjetas (paso de 100) |
| `ALTO_ETIQUETA_ANIO` | 44 | Aire arriba para la etiqueta `1° Año` |

**No hay contenedor de año.** El §4.1 pedía un panel translúcido por nivel, pero React Flow dibuja
las aristas *encima* de cualquier cosa que pongamos detrás de los nodos, así que el panel quedaba
cruzado de líneas. La referencia no usa paneles: solo una etiqueta de texto arriba de cada
columna. Sin superficie, no hay nada que cruzar.

El aire salió de medir la referencia: usa 420 px entre columnas y un paso vertical de 130 para
tarjetas de 51 px —dos veces y media el alto de la tarjeta—. No pudimos igualar esa proporción
porque sus nombres entran en una línea y los nuestros necesitan dos, pero subimos el aire de 14 a
26 px.

Las 38 materias del plan quedan repartidas **8 · 8 · 8 · 7 · 7**: 3° suma el Seminario
Integrador y 5° suma la PPS. Las electivas **no** van al mapa principal — tienen su vista propia
en la Fase 4.

**El separador de `2° Cuatrimestre` está implementado pero hoy no se dibuja nunca:** en el Plan
2023 las 36 obligatorias son todas anuales. Hay un test que lo verifica y otro que comprueba que
el separador sí aparece si el nivel mezcla regímenes (usando las electivas de 3°).

### Los 7 estados visuales

Salen de `varianteDe(estado, habilitacion)` en `theme.ts`, el único archivo donde se tocan los
colores. El acento es **naranja** (`orange-500`, en `ACENTO`); el ámbar quedó reservado para el
estado `regular` y para los avisos, que son cosas distintas.

Las superficies son **sólidas**, no velos translúcidos: antes las tarjetas eran
`bg-white/[0.03]` sobre un fondo casi negro y se leían como manchas. Ahora cada estado tiene su
color de tarjeta y el color fuerte vive en el borde y el ícono. El lienzo (`#141315`) va **más
claro que la barra y el rail** (`#0c0b0d`), así el mapa se lee como la superficie de trabajo y el
chrome se hunde.

| Variante | Cuándo | Ícono |
|---|---|---|
| `aprobada` | verde | `CircleCheck` |
| `cursando` | cian + glow | `PencilLine` |
| `regular` | ámbar — la línea meta dice `Final habilitado` o `Falta final correlativo` | `Hourglass` |
| `recursa` | rojo | `CalendarX` |
| `disponible` | pendiente y con las correlativas cumplidas | `Circle` |
| `bloqueada` | pendiente y trabada, texto al 40 % | `Lock` |
| `electiva` | overlay de borde punteado violeta | badge del área |

Las **integradoras** (16, 23, 30, 36 y Seminario) llevan una barrita ámbar sobre el borde
izquierdo: son los cuellos de botella reales del plan.

### Aristas

Bezier de **1 px, sin punta de flecha**. **Color** según el estado de la materia origen; **estilo**
según para qué sirve: sólida para *cursar*, punteada para *rendir*.

Sin `markerEnd` a propósito: la punta se dibuja sobre el handle, que está pegado al borde de la
tarjeta, y con muchas aristas convergiendo en la misma materia se apilan contra el borde y
ensucian. La dirección ya la da el layout, que siempre va de izquierda a derecha. Las aristas
quedan **detrás de las tarjetas**: React Flow pinta `.react-flow__edges` antes que
`.react-flow__nodes`. La capa de *rendir* arranca
apagada y se prende desde la barra — son 150 aristas y sola la de Proyecto Final aporta 35, así
que las dos juntas son ilegibles.

Desvío del prompt: para el estado `pendiente` usamos `zinc-500` en vez de `neutral-700`, que
desaparece sobre el fondo casi negro y pesa demasiado sobre el blanco.

---

## Estado e interacción (`src/store/`)

### Dos stores, uno solo se guarda

| Store | Qué tiene | ¿Persiste? |
|---|---|---|
| `usar-progreso.ts` | `Record<slug, { estado, nota?, fecha? }>` | **Sí** — `localStorage`, clave `utrackern:v1` |
| `usar-mapa.ts` | selección, capas de aristas, panel y rail abiertos | No — se resetea en cada sesión |

El `partialize` del middleware `persist` deja pasar **solo** `progreso`. Nada derivado se guarda:
habilitaciones, estadísticas y resaltados se recalculan con las funciones puras de `grafo.ts`.

**Sobre la hidratación:** la página es un export estático prerenderizado con el avance vacío. Si
el store se rehidratara solo, el primer render del cliente no coincidiría con el HTML servido y
React tiraría un error de hidratación. Por eso el store usa `skipHydration: true` y
`useHidratarProgreso()` llama a `rehydrate()` después de montar.

### Cambiar de estado (§4.7)

Clic derecho —o *long-press* en touch, que Radix maneja solo— abre el menú con los cinco estados.
Al elegir uno sale un toast con **`Deshacer`** que guarda el estado anterior de esa materia:
marcar mal una materia y perder el estado previo es la peor fricción posible.

La PPS tiene **`Regular` deshabilitado**: no rinde final, se acredita.

### Selección (§4.6)

`calcularResaltado(slug, grafo)` devuelve el subgrafo: `requisitos` (ancestros transitivos),
`desbloquea` (descendientes) y la unión. Con eso:

- lo no relacionado baja a `opacity: .25`;
- la línea meta de los relacionados cambia a `· Requisito` / `· Desbloquea materia`;
- las aristas ajenas caen a `.12` y las del subgrafo pasan a punteadas animadas en ámbar;
- clic en el fondo o `Esc` limpia la selección.

El panel de selección lista solo materias **del plan**: las electivas no están en el mapa, así que
se cuentan aparte (`+ 3 electivas`) en vez de ofrecer un clic que no llevaría a ningún lado.

### Andamios que todavía quedan

- **Botón `Ejemplo` / `Vaciar`** en la barra: carga un avance de mentira (`src/lib/demo.ts`) para
  ver los estados y el color de las aristas, o vuelve todo a pendiente. Las dos acciones tienen
  `Deshacer`.
- **`InfoDialog` usa el `<dialog>` nativo**, no shadcn/ui. Los tokens de `globals.css` ya usan los
  nombres de shadcn, así que `npx shadcn add` va a entrar sin retoques.
- El tema claro/oscuro funciona pero **no se persiste** hasta la Fase 4.
- Los íconos de buscar y exportar del rail están deshabilitados: son de la Fase 4.

---

## Electivas

El catálogo se abre desde la barra superior o el panel de estadísticas. Incluye las 19
electivas de la grilla regional y dos de la Res. CD FRT N.º 1082/2026. Permite buscarlas
por nombre y registrar el estado. El mínimo es de 4 horas semanales en tercero, 6 en cuarto
y 10 en quinto. Cada tarjeta indica el dictado, las horas y las correlativas disponibles.

Cuando todavía falta un dato publicado, la tarjeta lo indica. En Programación de Aplicaciones
Distribuidas el plan indica segundo cuatrimestre y 4 horas semanales. Las correlativas están
por confirmar. Las dos incorporaciones de la resolución tienen cuatrimestre por confirmar.

### El tag de régimen

Aparece donde el dato varía y donde hace falta: en las tarjetas del catálogo, en el panel de
selección de cualquier materia, y en el `title` de las tarjetas del mapa.

**No va en la cara de las tarjetas del mapa** a propósito: en el Plan 2023 las 36 obligatorias son
todas anuales, así que serían 38 tarjetas repitiendo "Anual" en una línea meta que ya carga el N°
y el sufijo contextual.

---

## Próximos finales (`src/lib/mesas.ts`)

Cruza el calendario oficial de mesas con el avance cargado para responder dos preguntas: **cuándo
es la próxima mesa** y **qué final conviene rendir**. Se abre desde el rail o desde el panel de
estadísticas.

`src/data/mesas-2026.ts` transcribe el calendario de la Secretaría de Asuntos Estudiantiles: diez
llamados de tres mesas. Dos detalles que el código respeta y que es fácil pasar por alto:

- El **8°, 9° y 10° llamado son del ciclo 2026 pero se rinden en 2027**. Las fechas van con año
  explícito; guardadas como día/mes, el contador daría negativo justo cuando más se necesita.
- Las inscripciones cierran **a las 15:00**, no a medianoche. A las 14:59 del día de cierre
  todavía se puede anotar; a las 15:01 la mesa sigue por rendirse pero ya no admite inscripción.

Las fechas se parsean a **medianoche local**, nunca con `new Date(iso)`: eso parsea como UTC y en
Argentina devuelve el día anterior a las 21:00, corriendo todos los contadores un día.

### Cómo se prioriza

Para cada materia en estado `regular`, se simula aprobar **solo ese final** y se mide qué cambia:
cuántas materias bloqueadas pasan a disponibles y cuántos otros finales se destraban.

El impacto se calcula **sin cascada**, a diferencia de `desbloqueaEnCadena`. Es la diferencia
entre *"rendí esto y la semana que viene te anotás a tres materias más"* y una promesa que en
realidad depende de otros cinco finales.

El orden es: primero lo que se puede rendir ya, después por impacto, y a igualdad por orden de
plan. Una materia que no podés rendir nunca va arriba de una que sí, por mucho que destrabe — la
lista tiene que ser accionable.

### En qué mesa se rinde cada materia — leer antes de confiar

`src/data/mesas-materias.ts` dice en qué mesa cae cada materia, pero **el dato es frágil y hay que
tratarlo como tal**.

Se verificó que ni la página de Diseño Curricular ni la de Horarios publican esta información. La
única distribución que circula es el calendario de un **centro de estudiantes** (Alternativa
Tecnológica), escrito con nombres del **Plan 2008**: Gestión de Datos, Matemática Discreta,
Sistemas y Organizaciones, Modelos Numéricos.

Por eso cada asignación lleva su nivel de confianza:

| | Cuántas | Cómo se muestra |
|---|---|---|
| `exacta` | 17 | El nombre coincide con el del Plan 2023 |
| `interpretada` | 19 | Leímos el nombre del 2008 como su equivalente. Se muestra con ⚠ |
| sin entrada | 5 | Dice "mesa no publicada" en vez de inventar una |

Las cinco sin mesa son Desarrollo de Software (20), Ingeniería y Calidad de Software (25), Ciencia
de Datos (32), Seguridad en los SI (35) y el Seminario Integrador (100): no figuran en el listado.

**El riesgo de fondo**, que la app no puede resolver sola: si esa distribución está definida para
el Plan 2008, puede que directamente **no aplique** al 2023 y que la facultad maneje otra sin
publicar. Confirmá siempre antes de anotarte.

---

## Validación y fuentes del plan

Ejecutá `npm run check` para verificar tipos, estructura académica y pruebas. El dataset
incluye 36 asignaturas de Ingeniería, la PPS, el Seminario Integrador y 21 electivas.
Los códigos regionales se muestran en el mapa. Los identificadores internos de las materias
se conservan para abrir respaldos anteriores.

- [Grilla regional publicada por UTN Tucumán](https://frt.utn.edu.ar/wp-content/uploads/2026/09/planEstudio-ISI-2023.pdf) para niveles, dictado y horas de la carrera.
- [Diseño curricular del Departamento de Sistemas](https://sistemasfrtutn.ar/institucional/diseno-curricular/) para complementar el listado de correlativas.
- [Res. CD FRT N.º 1082/2026](https://sistemasfrtutn.ar/wp-content/uploads/2026/07/Ampliar-Res.-2386-25-agregando-Electivas.-Res.-1082.pdf) para las incorporaciones al catálogo.

El validador informa los requisitos de rendida de electivas que conviene validar con el
Departamento y las asignaciones de mesas inferidas a partir de los nombres del Plan 2008.

---

## Notas técnicas

- **TypeScript 7.** Eliminó la opción `baseUrl`; los `paths` se resuelven relativos al
  `tsconfig.json`. Si en la Fase 2 alguna herramienta de Next se queja, bajá con
  `npm i -D typescript@5`.
- Los imports son **relativos** en todo el proyecto. El alias `@/*` queda configurado por si
  hace falta más adelante.
- **Next 16 + React 19 + Tailwind 4 + React Flow 12.** `next build` reescribió `jsx` a
  `react-jsx` en el `tsconfig.json`; es esperable.
- **Verificar el mapa en un navegador headless:** React Flow mide los nodos con un
  `ResizeObserver`, y en una pestaña oculta (`document.hidden`) ni ese observer ni
  `requestAnimationFrame` disparan, así que **no dibuja aristas ni encuadra**. No es un bug: hay
  que mirarlo en una ventana visible, o sacar la captura con
  `chrome --headless=new --screenshot`, que sí compone frames.

- **shadcn/ui está sin inicializar a propósito.** `npx shadcn init` reescribe `globals.css` y se
  llevaría puestos los tokens. El único componente que hizo falta hasta ahora
  (`ui/context-menu.tsx`) está escrito a mano sobre `@radix-ui/react-context-menu`, que es
  exactamente lo que shadcn copia. `components.json` ya está configurado por si querés traer más.

---

## Fuentes normativas

- **Ord. CS N° 1877/2022** — estructura curricular (carga horaria y régimen)
- **Ord. CS N° 1878/2022** — régimen de correlatividades ISI, Anexo I
- **Ord. CS N° 1910/2022** — título intermedio: Analista Desarrollador/a Universitario/a de SI
- **Ord. CS N° 1911/2022** — régimen de correlatividades del Analista, Anexo I
- **Ord. CS N° 1939/2023** — amplía el régimen de equivalencias del Analista
- **Res. CD FRT N° 2386/2025** — electivas habilitadas 2026–2029
- **Res. CD FRT N° 1082/2026** — amplía la 2386
- **Res. CD FRT N° 1064/2026** — contenidos de Diseño de Redes LAN Modernas (no cambia correlativas)
