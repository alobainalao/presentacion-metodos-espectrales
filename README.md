# Presentación interactiva (React + Vite)

Integración temporal para métodos espectrales 1D. Versión para una exposición de **30 minutos**: 19 diapositivas
narradas (norma y orden → ecuaciones → métodos espaciales y temporales → rigidez y estabilidad → experimentos →
conclusiones) y, después de «Fuentes», material de **respaldo** sin narración: 37 fichas (una por norma, ecuación,
método espacial y esquema temporal, en `src/v2/fichas/`) y 25 diapositivas para preguntas. Todos los datos salen de
`../resultados/*.json` (los copia `../codigo/build_site_data.py`) y de `../codigo/e12_animation_data.py` (animaciones);
nada se escribe a mano salvo el texto.

## Abrir

- **Alias:** `pres-espectral` (servidor de desarrollo en el puerto 5173).
- **Sin instalar nada:** abrir `dist/index.html` en el navegador (un solo archivo con los datos; el audio va en `dist/audio/`).
- **Desarrollo:** `npm install` (ya hecho; `node_modules/` puede borrarse) y `npm run dev`.
- **Reconstruir `dist/`:** `npm run build`.

## Uso

- ← → / Espacio: cambiar de diapositiva · `O`/Esc: índice con el minuto de inicio de cada diapositiva · `F`: pantalla completa.
- `A`: narración (`J`/`L` ±10 s) · `N`: transcripción sincronizada · `D`: versión detallada original de la diapositiva.
- Clic en una fila de las tablas (norma, ecuaciones, métodos) abre su ficha; `⌫` o el botón «volver» regresa.
- `T`: cronómetro de ensayo (clic sobre él para reiniciar); se pone ámbar a los 25 min y rojo a los 30.
- El modo «continuo» pasa sola a la siguiente diapositiva al terminar el audio y se detiene al final de la exposición.

## Narración

- Texto: `src/narracion.md` (una sección `## id` por diapositiva narrada). La versión larga anterior está en
  `src/narracion_extendida.md`, solo como referencia.
- `npm run narrar` regenera con Piper (voz local) solo las diapositivas cuyo texto cambió, y arma `../narracion_completa.mp3`.
- `npm run guion` exporta `../guion_narrado.md` y `../guion_explicativo.md`. Las preguntas probables están en `../preguntas_comite.md` y las fichas en `../fichas_respaldo.md`.
- Las diapositivas se declaran en `src/slides/index.jsx`: `S(...)` exposición (con narración), `R(...)` respaldo.

## Versión Beamer (PDF principal)

`../presentacion.tex` tiene las mismas 19 diapositivas y, después, el respaldo: 2 diapositivas por ficha y 16 con datos completos.

- **Tablas y fichas:** se generan desde `src/v2/fichas/*.js` con `npm run beamer`, que también compila con `latexmk -xelatex`. Así, cambiar una ficha la cambia en las dos versiones.
- **Navegación:** las filas y los esquemas de las tablas son enlaces a su ficha; el pie de cada ficha tiene «← volver».
- **Figuras:** con unidades en los ejes, en `../presentacion_fig/`. Se regeneran con `python3 ../presentacion_fig/figuras.py`, que lee los mismos JSON de `src/data/`.
- **Ajuste automático:** si una diapositiva no cabe, se reduce. La escala de cada página queda en el log como `AUTOFIT`.
- **Versión anterior:** `../presentacion_v1.tex`.

## Regenerar los datos

```
cd ../codigo
python3 e12_animation_data.py   # animaciones (≈1 min)
python3 build_site_data.py      # copia/calcula el resto (regiones de estabilidad, Δt máx por eigenvalores)
cd ../presentacion_react && npm run build
```

## Estructura

`src/components/` (Plot SVG propio, explorador de estabilidad, animaciones, KaTeX), `src/v2/` (diapositivas del rediseño), `src/slides/` (índice y versiones detalladas partA–F), `src/data/` (JSON).

## Diseño y uso (versión pulida)
- Tipografía Inter y JetBrains Mono embebidas (el HTML sigue siendo un único archivo, funciona sin red).
- Cabecera con insignia de sección, pie con número y navegación, color por parte; las de respaldo usan gris.
- Teclas: ← → / Espacio navegar · `O`/Esc índice agrupado por sección · `F` pantalla completa · Inicio/Fin.
- URL: `#N` abre la diapositiva N; `?static` desactiva animaciones de entrada (útil para capturas); `?index` abre el índice.
