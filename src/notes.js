// Explicación para cada diapositiva: qué se ve, cómo leerla y qué mensaje debe quedar.
// Se muestra en la app con la tecla N y se exporta a ../../guion_explicativo.md (node scripts/export_notes.mjs).
export default {
  title: {
    ve: 'Portada: el tema, el alcance (17 esquemas temporales, 7 discretizaciones espaciales, 5 EDP de prueba) y la cifra de validación (22/22 comprobaciones automáticas). La ilustración son los polinomios de Chebyshev (línea continua) y Legendre (punteada) con sus nodos.',
    lee: 'No hay resultados todavía. Sirve para fijar el vocabulario: método de líneas (discretizar en espacio, luego integrar en tiempo) y la pareja espacial × temporal como objeto de estudio.',
    msg: 'El proyecto no busca “el mejor integrador” en abstracto, sino qué parejas espacial × temporal conservan la convergencia espectral a costo razonable. Todo número que sigue sale del código incluido.',
  },
  ruta: {
    ve: 'La pregunta central, el esquema u_t = Lu + N(u,t) → ṡ = As + g(s,t) → sⁿ⁺¹ y las tres partes de la exposición.',
    lee: 'La flecha “espacio” produce una EDO en dimensión N; la flecha “tiempo” es un integrador. La matriz A que produce el método espacial es la que el integrador tiene que soportar: las dos decisiones no son independientes.',
    msg: 'Tres partes: teoría (error, convergencia, rigidez, estabilidad, familias), experimentos (qué se midió) y combinaciones (cuáles funcionan, cuáles fallan y por qué).',
  },
  normas: {
    ve: 'Definición de norma y la tabla de normas usadas: L², L∞, H¹ (seminorma y norma), L² con peso de Chebyshev y la norma discreta; a la derecha, para qué sirven sus propiedades.',
    lee: 'Una norma convierte “el error es pequeño” en una afirmación matemática. En dimensión infinita no todas son equivalentes: L² pequeño no garantiza L∞ pequeño ni derivadas pequeñas. En el subespacio P_N sí son equivalentes, pero con constantes que dependen de N (desigualdad inversa ‖v′‖ ≤ CN²‖v‖), y de ahí sale la rigidez N⁴ de ∂ₓₓ.',
    msg: 'Convergencia = ‖e_h‖→0 en una norma elegida; la desigualdad triangular justifica separar el error espacial del temporal; estabilidad es acotación de ‖R(ΔtA)ⁿ‖ en esa norma, y si A no es normal (tau, Chebyshev, advección) el espectro no basta.',
  },
  get 'normas-def'() { return this.normas },
  metrica: {
    ve: 'La descomposición del error total en espacial + temporal + redondeo, cómo se evalúa la norma en el código y las métricas operativas (orden observado, Δt máx, tiempo hasta tolerancia, condicionamiento).',
    lee: 'El error temporal se mide contra una referencia del mismo semidiscreto (ETDRK4 con muchos pasos), de modo que el error espacial no contamina la pendiente. El orden p se ajusta por mínimos cuadrados en escala log–log con un piso de 2·10⁻¹¹.',
    msg: 'En los problemas de prueba de Legendre, con N≈16 el error espacial ya es ≈10⁻¹¹: por debajo de ese nivel decide el error temporal, y conviene orden 3–4 o pasos muy pequeños.',
  },
  conv: {
    ve: 'Error L² frente a N en el problema estacionario −u″ = f para seis discretizaciones (Legendre y Chebyshev en tres formas, más DF y EF). Se alterna entre solución analítica y de regularidad finita.',
    lee: 'En ejes log–log la caída exponencial es casi vertical hasta el piso de redondeo (~10⁻¹³ con N≈24); las DF de 2.º orden y los EF P1 usados decaen como N⁻². Con regularidad finita los espectrales quedan algebraicos: medido N^{−1.3…−1.7}, pero lo limita la cuadratura de la carga singular f∼|x−0.3|^{1/2}; con la carga integrada exactamente Galerkin da N⁻³ (codigo/e10b_carga_exacta.py).',
    msg: 'La convergencia espectral es condicional a la regularidad de la solución; el “orden” de un método espectral no es un número fijo.',
  },
  cond: {
    ve: 'Número de condición κ₂ de la matriz del sistema frente a N y las pendientes medidas, para los seis métodos.',
    lee: 'Tau y colocación (Legendre y Chebyshev) crecen como N⁴; Galerkin de Shen crece ≈N y Chebyshev–Galerkin ≈N². DF/EF crecen como N². Lo que importa en la práctica es que la cota κ·ε_mach es pesimista: el error medido es mucho menor.',
    msg: 'La rigidez N⁴ es del operador, no de la base: Shen arregla κ pero no ρ(A) (Galerkin 1.13× colocación). Un explícito paga Δt ∼ N⁻⁴ con cualquier base polinomial.',
  },
  trade: {
    ve: 'Tabla de ventajas y desventajas del método espectral frente a DF 2.º orden y EF P1: precisión, regularidad, estructura de la matriz, condicionamiento, rigidez, geometría y no linealidad.',
    lee: 'Cada fila es un compromiso: el espectral compra precisión por grado de libertad con matrices densas (o banda con Shen), peor condicionamiento y mayor rigidez; DF/EF son robustos, dispersos y flexibles en geometría.',
    msg: 'La factura del método espectral llega como condicionamiento (estacionario) y como rigidez (evolutivo): esa factura es lo que el integrador temporal debe saber pagar.',
  },
  rigidez: {
    ve: 'Radio espectral ρ(A) frente a N para ∂ₓₓ, ∂ₓ y las discretizaciones espectrales, con las pendientes medidas.',
    lee: 'En escala log–log, la pendiente es el exponente: ≈3.9–3.97 para ν∂ₓₓ y ≈2 para −∂ₓ en Legendre; en Fourier 1.06, 2.12 y 3.18 (N, N², N³; algo mayores porque k_máx=N/2−1).',
    msg: 'Un esquema explícito exige Δt·ρ(A) ≤ c, es decir Δt ∼ N⁻⁴ en difusión con Legendre o Chebyshev (N⁻² con Fourier): mejorar la precisión espacial multiplica el costo temporal. Esto motiva tratar la parte rígida de forma implícita o exponencial.',
  },
  espectros: {
    ve: 'Eigenvalores de los operadores (ordenados por módulo) para Dirichlet y para entrada, con leyenda interactiva por discretización.',
    lee: 'Todos los eigenvalores de ν∂ₓₓ son reales y negativos; los primeros coinciden con los exactos y solo el extremo superior (no convergido) fija la rigidez. En difusión tau tiene ρ ≈ 3.5× la de Galerkin (≈4× colocación); en advección es ≈3× menor. No aparecen eigenvalores con parte real positiva (en advección todos son complejos, como debe ser).',
    msg: 'La desventaja de tau en difusión es una constante (rigidez), no un signo (inestabilidad). El espectro no basta para operadores no normales; el límite de RK4 en el calor se verificó por simulación.',
  },
  familias: {
    ve: 'Tres columnas (explícitos, IMEX, exponenciales) con el prototipo de primer orden de cada familia, su factor de amplificación R(z) y los esquemas de orden alto que probamos.',
    lee: 'Explícito: R = 1+z, región acotada ⇒ Δt ≲ c/ρ(L). IMEX (Euler implícito en L): R = 1/(1−z), |R| ≤ 1 en todo Re z ≤ 0 ⇒ L no limita el paso. Exponencial: R = e^z, L exacta; el costo es precalcular e^{ΔtL} y φₖ (gratis si L es diagonal). BDF3/BDF4 solo son A(α)-estables (86° y 73°): no cubren todo el semiplano.',
    msg: 'Lo que distingue a las familias es qué hacen con la parte lineal rígida L: explícita (paso limitado por N⁻⁴), implícita (IMEX) o exacta (exponenciales).',
  },
  estab: {
    ve: 'Explorador interactivo: región de estabilidad del esquema elegido y los puntos Δt·λᵢ de los eigenvalores del operador. Se cambian operador, discretización, esquema y Δt.',
    lee: 'Si algún Δt·λᵢ sale de la región, el esquema explota (el recuadro pasa a INESTABLE). El Δt máx se calcula por bisección sobre la malla de eigenvalores; para RK4 en el calor (N=16) se contrastó con simulación (0.95·Δt₀ decae, 1.05·Δt₀ explota).',
    msg: 'Pruebe tau + RK4 con difusión (explota donde colocación no) y BDF3/4 con advección periódica (inestables en el tramo del eje imaginario cercano al origen).',
  },
  cauchy: {
    ve: 'Problema de Cauchy resuelto con todos los esquemas: error frente a Δt en escala log–log para Prothero–Robinson (λ=1, λ=1000), un oscilador y un problema no lineal.',
    lee: 'La pendiente de cada recta es el orden observado (en la leyenda). Con λ=1 coinciden con la teoría; con λ=1000 reducen el orden los de varias etapas (ARS, ARK4(3)6L, ETDRK4, Radau-5, SDC), CN, SBDF2–4 y Gauss-2 lo conservan, y los explícitos explotan sin curva.',
    msg: 'Un integrador de orden alto en el sentido clásico no necesariamente conserva su orden en problemas rígidos; esto importa porque las discretizaciones espectrales son rígidas.',
  },
  orden: {
    ve: 'Orden teórico (hueco) frente a orden medido con λ=1000 (relleno) para cada esquema; en rojo, los que se apartan ≥0.45.',
    lee: 'CN, SBDF2–4 y Gauss-2 mantienen el orden en el problema rígido; ARS(2,2,2) 1.55, ARS(4,4,3) 1.65, SDC 1.59, ARK4(3)6L 2.15, ETDRK4 2.85 y Radau-5 3.22 lo pierden (pendientes en λΔt=3–25). IFRK4 no tiene pendiente limpia; CN/RK3 da errores irregulares.',
    msg: 'En PDE no hace falta orden rígido alto: basta que el error temporal quede por debajo del espacial con pocos pasos. Orden ≥4 solo vale si la estabilidad permite un Δt razonable.',
  },
  st: {
    ve: 'Dos ideas de alta precisión: colocación de Chebyshev también en el tiempo (un único sistema espacio–tiempo) y SDC IMEX. Gráficas de convergencia en N_t y de trabajo–precisión.',
    lee: 'En el espacio–tiempo el error cae exponencialmente en N_t hasta el piso espacial (≈10⁻¹¹ con N_t≈12). SDC sube un orden por barrido, con reducción de orden en problemas rígidos.',
    msg: 'Son alternativas de muy alta precisión, no sustitutos generales. En este calor lineal ETDRK4 ya es exacto en tiempo, así que la comparación de tiempos no discrimina; la diapositiva siguiente cubre el caso no lineal.',
  },
  stnl: {
    ve: 'Espacio–tiempo no lineal resuelto con Newton global (Burgers y Allen–Cahn) y la capa interna de Burgers (ν=0.01) con órdenes medidos por esquema.',
    lee: 'Newton converge en 4–6 iteraciones y el error llega a 10⁻¹¹ con N_t≈8–12. En la capa conservan el orden 9 de 10 esquemas; solo IFRK4 baja a ≈3. El 3.7 de SBDF4 sale de un punto en el piso ≈10⁻¹¹ (entre pasos da 4.0) y CN/RK3 (2.13) está en su orden nominal 2. Los órdenes se midieron con N=64 (capa sin resolver, error espacial 1.2·10⁻²); el error espacial baja a 5.5·10⁻⁵ con N=192.',
    msg: 'Cubre dos límites declarados: espacio–tiempo solo lineal, y ausencia de capas internas. Quedan fuera capas de contorno, choques con Fourier y los tiempos del espacio–tiempo no lineal.',
  },
  dtmax: {
    ve: 'Δt máximo de RK4 (por eigenvalores) frente a N, y tabla de Δt máx empírico de IMEX/exponenciales en Burgers.',
    lee: 'Las rectas tienen pendiente −3.92 en difusión y −1.93 en advección. En la tabla, “frente a RK4” indica cuánto mayor es el paso estable; ETDRK4 llega al tope (1.0), así que 794× es una cota inferior. Las barras de 63–398× son IMEX de orden 2; SBDF3 da 68× y SBDF4 22× (e9). Es Burgers ν=0.1 con N=32: el cociente crece con N.',
    msg: 'IMEX/exponenciales eliminan la restricción de la parte lineal rígida: el paso lo fija la convección o la precisión, no la difusión.',
  },
  costo: {
    ve: 'Tiempo por paso para estructuras banda, densa y diagonal, y tabla de costos de pre-cálculo (factorización LU, φₖ).',
    lee: 'Con la implementación general (E5), a N≤256 las diferencias banda/densa quedan dentro del ruido; con solvers banda (E14) la banda ya gana 5× por paso en N=256. El pre-cálculo de φₖ cuesta O(N³) para toda A no diagonal (φₖ de una banda es densa); con A diagonal (Fourier) es despreciable. Aquí CN/AB2, AB3 y SBDF2–4 arrancan con ETDRK4 y pagan ese pre-cálculo.',
    msg: 'Con Δt constante y geometría fija, el pre-cálculo se amortiza en ≳2·10⁴ pasos; la ventaja de la banda se ve completa a N grande (diapositiva «N hasta 4096»).',
  },
  ranking: {
    ve: 'Para un problema y una tolerancia, el tiempo de la corrida más barata de cada esquema que cumple el error, como barras en escala logarítmica.',
    lee: 'A tol=10⁻⁹ casi solo llegan esquemas de orden ≥ 3; de los de orden 2 solo CN/RK3 llega, en Burgers y Allen–Cahn. Entre los dos primeros la diferencia es <30 % en 17 de 21 casos (corridas únicas). La tolerancia es de error temporal frente al mismo semidiscreto. Los multipaso cargan su arranque con ETDRK4.',
    msg: 'A 10⁻⁹, IFRK4 o ETDRK4 son 1.º o 2.º en los 7 problemas (IFRK4 encabeza 5, por 1–12 %); Gauss-2/Radau-5 son 1.º en 3 de 6 casos lineales. Con N=16 y Python hay un sesgo conocido: con N grande RK4 pierde por Δt∼N⁻⁴.',
  },
  kdveq: {
    ve: 'KdV de dos solitones (N=128): error frente a tiempo de cómputo para 8 esquemas, y tabla de los dos primeros por tolerancia, más RK4.',
    lee: 'Se compara a igual error, no a igual Δt. ETDRK4 es primero o segundo en 10⁻³…10⁻⁶ (claramente primero solo a 10⁻⁵; ARS(4,4,3) gana a 10⁻⁴); SBDF3/4 no llegan a ninguna tolerancia; RK4 solo compite a 10⁻⁶ porque es estable solo con Δt≤2.5·10⁻³.',
    msg: 'Corrige una lectura anterior hecha a Δt distintos. Es un solo problema dispersivo: no se generaliza a otros sin medirlo.',
  },
  cheb: {
    ve: 'Radio espectral y Δt máx real de Chebyshev (CGL) frente a Legendre (LGL) en colocación.',
    lee: 'Mismas pendientes (N⁴ y N²); en N=64, ρ(∂ₓₓ) es 1.81× mayor en Chebyshev. Solo RK4 depende de la base (1.5–1.8× en difusión, casi igual en advección); los IMEX y exponenciales dan el mismo Δt máx en ambas (N=32).',
    msg: 'La elección Chebyshev/Legendre desplaza una constante del Δt explícito, no cambia el escalamiento ni la clasificación de esquemas.',
  },
  seis: {
    ve: 'Las seis discretizaciones (Legendre y Chebyshev × Galerkin, tau y colocación): radio espectral de ν∂ₓₓ, Δt máx de RK4 y radio de −∂ₓ.',
    lee: 'Chebyshev–tau es la más rígida (ρ ≈ 11× la colocación LGL, Δt de RK4 ≈ 11× menor); Chebyshev–Galerkin ≈2×. En advección, Chebyshev–tau llega a ρ=600 frente a 85, mientras Legendre–tau es menos rígido (30).',
    msg: 'Los órdenes temporales son idénticos en las seis discretizaciones; la base cambia la estabilidad (constantes), no la convergencia temporal.',
  },
  largen: {
    ve: 'Tiempo por paso y de factorización con N hasta 4096, banda (Galerkin de Shen) frente a densa; mediana de 7 corridas.',
    lee: 'A N=4096 la factorización banda es ≈8000× más barata y el paso implícito ≈171×. A N=256 ya gana (LU 22×, CN 5×, IQR ≤10 %); con la implementación general (E5) no se veía.',
    msg: 'La ventaja estructural de Galerkin–Shen es real y crece con N. Solo se midió el núcleo lineal, no la PDE completa a N>256.',
  },
  matriz: {
    ve: 'Matriz de decisión: cada pareja espacial × temporal con su estabilidad, precisión/costo, estructura, veredicto (Recomendada, Condicional, Evitar) y nota.',
    lee: 'Los veredictos son juicios sobre los datos de este proyecto (problemas suaves, 1D, N≤256), no teoremas. Cada fila remite al experimento que la respalda.',
    msg: 'Recomendadas: Fourier + ETDRK4/IFRK4 y colocación o Galerkin + IMEX de orden 3–4 sin dispersión. A evitar: tau + RK4 en difusión, RK4 con difusión de N grande, AB2/AB3, y SBDF3/4 o AB3 en KdV.',
  },
  a1: {
    ve: 'Animación del calor (N=32): seis corridas con distinto método y Δt, cada una comparada con una referencia gris.',
    lee: 'Verde = estable, rojo = explota (y en qué instante). Con Δt=5·10⁻⁵ colocación (0.51·Δt máx) es estable, tau (2.03·Δt máx) explota. Reproduzca, pause o deslice el tiempo.',
    msg: 'Mala combinación: tau + RK4 en difusión. Mismo integrador y mismo Δt: tau explota y colocación no, porque en difusión ρ(tau) ≈4× la de colocación (3.5× la de Galerkin).',
  },
  a2: {
    ve: 'Animación de Burgers viscosa (ν=0.01, Legendre N=64) con RK4 a tres Δt, tau + RK4, SBDF3, CN/RK3, ARS(4,4,3), ARK4(3)6L y ETDRK4.',
    lee: 'RK4 es estable a 4·10⁻⁴, “contaminada” a 10⁻³ (termina, pero con error ≥10 % del máximo) y explota a 10⁻²; SBDF3, CN/RK3, ARS(4,4,3), ARK4(3)6L y ETDRK4 llegan a T=1 con el mismo Δt=10⁻² de la corrida que explota.',
    msg: 'Ilustra la diferencia entre inestabilidad explosiva y contaminación silenciosa, y por qué el tratamiento implícito/exponencial de la difusión permite pasos ≈16× mayores que el límite de RK4 (25× el de su corrida estable).',
  },
  a3: {
    ve: 'Animación de KdV con Fourier: dos solitones que se cruzan, seis esquemas.',
    lee: 'Con Δt=0.01 explotan RK4 (|λ|Δt≈10>2.83), SBDF4 (BDF4 es inestable en 0<|Im z|<4.7, donde caen los modos con |λ|<470) y AB3 (cubre el eje imaginario solo hasta 0.72). IFRK4 y ETDRK4 siguen el cruce con error 7·10⁻⁴ y 1.4·10⁻⁴; también ARS(4,4,3) (2·10⁻⁵) y ARK4(3)6L (5·10⁻⁵).',
    msg: 'En problemas dispersivos la región debe contener el eje imaginario: lo logran los exponenciales y los IMEX-RK con parte implícita A-estable, no SBDF3/4 ni AB3.',
  },
  a4: {
    ve: 'Animación de Allen–Cahn periódica (ε=0.01, Fourier N=128): el dato pequeño satura a ±1 y quedan dos interfaces estacionarias, con distintos esquemas.',
    lee: 'Con Δt=0.2, RK4 explota (a t≈2); SBDF2, ARS(4,4,3), IFRK4 y ETDRK4 reproducen la dinámica con Δt ≈3× el límite de RK4 (0.07) y 4× el de su corrida estable.',
    msg: 'Para reacción–difusión rígida los esquemas IMEX/exponenciales dan el comportamiento cualitativo correcto con pasos grandes.',
  },
  diag: {
    ve: 'Tabla de diagnóstico de todas las corridas animadas: caso, pareja, Δt, pasos, estado, tiempo final, error frente a la referencia y milisegundos.',
    lee: '“Explota” = algún componente del estado supera 10¹⁰; “contaminada” = termina con error ≥10 % del máximo. Cada fila es una ejecución real de integrators.run; el tiempo de ETDRK4 incluye el pre-cálculo de φₖ.',
    msg: 'Respalda numéricamente lo que se ve en las animaciones; no hay valores ajustados a mano.',
  },
  req: {
    ve: 'Tabla que traduce cada hallazgo del análisis espectral (rigidez N⁴ y N², espectro imaginario de Fourier, error espacial 10⁻¹¹, constante de tau, estructura del operador, no normalidad) en una exigencia sobre el integrador, y los cinco criterios C1–C5.',
    lee: 'Se lee de izquierda a derecha: dato medido → consecuencia para el paso de tiempo → qué debe cumplir el esquema. Es el puente entre la primera mitad (espacial) y la segunda (temporal).',
    msg: 'La selección no es por gusto: los criterios salen del espectro de los operadores. Rigidez ⇒ tratar L implícita o exactamente; error 10⁻¹¹ (problemas de Legendre) ⇒ orden 3–4; dispersión ⇒ eje imaginario.',
  },
  embudo: {
    ve: 'Los esquemas frente a C1–C5 con valores medidos (✔ cumple, ≈ parcial, ✘ falla) y veredicto Núcleo / Condicional / Descartar.',
    lee: 'C3 usa el error en KdV a Δt=0.01; C4 el orden medido en la capa de Burgers (ν=0.01). “—” indica que no se midió ese criterio para ese esquema.',
    msg: 'Quedan como núcleo ETDRK4, IFRK4, ARS(4,4,3), ARK4(3)6L, SBDF3 y SBDF4 (estos dos, sin dispersión); el resto es condicional o se descarta, cada uno con su razón medida.',
  },
  eleccion: {
    ve: 'Resumen de la elección: tres columnas (núcleo, condicional, descartar) y la tabla de parejas recomendadas por caso.',
    lee: 'Cada pareja liga tipo de problema, discretización espacial y esquema temporal. Fourier va con exponenciales; Dirichlet con colocación o Galerkin e IMEX de orden 3–4.',
    msg: 'Respuesta al objetivo del proyecto: del análisis espectral se derivan criterios, y esos criterios seleccionan unos pocos integradores que valen la pena combinar.',
  },
  recs: {
    ve: 'Esquemas apropiados por tipo de problema: con qué combinar y qué evitar, más el criterio general.',
    lee: 'Se lee por filas: difusión/reacción–difusión, advección con entrada, Burgers viscosa, Allen–Cahn, KdV y advección periódica.',
    msg: 'Criterio: una pareja es apropiada si (i) la región de estabilidad contiene Δt·σ(A) para un Δt que no se encoja como N⁻⁴, (ii) el orden deja el error temporal bajo el espacial con pocos pasos, (iii) el pre-cálculo no domina el costo.',
  },
  clas: {
    ve: 'Hechos clásicos (límites de estabilidad de RK4, SSP-RK3, AB2/AB3, ángulos de BDF3/4) recalculados numéricamente, y el estado de verificación de la bibliografía.',
    lee: 'Cada fila compara teoría y medición; los ángulos coinciden dentro de la resolución de 0.25°. La tabla de fuentes distingue “verificada en línea” de “sin confirmar” (solo volumen y páginas de Shu–Osher).',
    msg: 'Nada de lo “clásico” se tomó de memoria sin comprobar; verificar un registro bibliográfico no equivale a haber leído el texto completo.',
  },
  valid: {
    ve: 'Las 22 comprobaciones automáticas agrupadas por propiedad, y cómo reproducirlas.',
    lee: 'Cubren órdenes, convergencia espectral, autovalores exactos, escalamiento de rigidez, criterio de estabilidad frente a simulación (RK4), recálculo de 2 corridas animadas, tableau del ARK y coherencia de cifras citadas con los JSON.',
    msg: 'Ejecutar python3 codigo/tests_validacion.py debe imprimir “22/22 checks passed”.',
  },
  lim: {
    ve: 'Tabla de los límites declarados: qué se hizo, el resultado y lo que queda pendiente.',
    lee: 'Cada fila convierte un límite anterior en una medición (ARK de Kennedy–Carpenter, Chebyshev completo, espacio–tiempo no lineal, N hasta 4096, ruido de tiempos, KdV a error igual, choque, hechos clásicos, fuentes).',
    msg: 'Quedan fuera de alcance: 2D/3D, pasos adaptativos, capas de contorno y choques con Fourier, y la PDE completa a N>256.',
  },
  concl: {
    ve: 'Siete conclusiones y la respuesta corta a “¿cuál es la mejor combinación?”.',
    lee: 'El error temporal decide; la rigidez es el precio espectral; la estabilidad se lee en el plano complejo; buenas y malas parejas medidas; la base solo mueve constantes; los implícitos de alto orden y el espacio–tiempo dan alta precisión pero solo a N pequeño.',
    msg: 'No hay una única mejor pareja: periódico → Fourier + ETDRK4 o IFRK4; no periódico y difusivo → colocación o Galerkin + IMEX de orden 3–4. Evitar tau + RK4 en difusión, explícitos en difusión con N grande y SBDF3/4 en KdV.',
  },
  refs: {
    ve: 'Fuentes principales: textos de métodos espectrales, métodos IMEX, exponenciales, SDC y el informe del ARK.',
    lee: 'Se contrastaron en línea los registros de Shen (1994), Minion (2003), Gottlieb–Shu–Tadmor (2001), Kennedy–Carpenter (2003) y los libros; de Shu y Osher, año y DOI. Verificar un registro no equivale a haber leído el texto.',
    msg: 'La tabla de verificación está en la diapositiva “Hechos clásicos y fuentes” y en el reporte.',
  },
  error: {
    ve: 'La cota del error total por la suma del error espacial (∼ρ^{−N}) y el temporal (∼CΔt^p), la definición de norma con las tres normas usadas (L², L∞, H¹) y la consecuencia para el integrador.',
    lee: 'La desigualdad triangular de la norma es la que permite separar el error en dos piezas. L² es la métrica principal. El orden p se mide como pendiente log–log contra una referencia del mismo semidiscreto, para aislar el error temporal.',
    msg: 'En los problemas de prueba de Legendre, con N≈16 el error espacial ya es ≈10⁻¹¹: decide el error temporal, y eso exige orden 3–4 o pasos muy pequeños.',
  },
  exp: {
    ve: 'El diseño experimental: 17 esquemas, 7 discretizaciones (6 polinomiales + Fourier), 5 EDP (calor, advección, Burgers, Allen–Cahn, KdV) más Poisson y Cauchy, las cuatro métricas y la validación 22/22. Son experimentos dirigidos, no un factorial completo.',
    lee: 'Cada métrica responde a una predicción teórica: el orden observado al orden, el Δt máximo a la rigidez y la región de estabilidad, el tiempo hasta tolerancia al costo, y las corridas animadas a la estabilidad real.',
    msg: 'Cada afirmación de la teoría se comprobó con un experimento reproducible; las 22 comprobaciones automáticas pasan.',
  },
  parejas: {
    ve: 'Dos columnas: combinaciones que funcionan (Fourier + ETDRK4/IFRK4; colocación o Galerkin + IMEX 3–4 sin dispersión; RK4 con rigidez moderada, condicional) y las que fallan (tau + RK4 en difusión; explícitos en difusión con N grande; SBDF3/4 o AB3 en KdV; AB2 en advección), cada una con su razón teórica.',
    lee: 'Todas las razones se reducen a si los Δt·λ caen dentro de la región de estabilidad: parte lineal exacta (exponenciales), implícita (IMEX), o explícita con ρ ∼ N² (advección) frente a ρ ∼ N⁴ (difusión).',
    msg: 'Regla general: la parte lineal rígida, implícita o exacta, con una región que contenga sus Δt·λ; la no lineal, explícita. Legendre o Chebyshev solo cambian la constante del Δt explícito.',
  },
  respaldo: {
    ve: 'Índice del material de respaldo, agrupado por tema. Cada título abre la diapositiva correspondiente.',
    lee: 'No se presenta: sirve para responder preguntas con los datos completos (costo, Chebyshev frente a Legendre, gran N, choque, corridas, matriz de decisión, validación y límites).',
    msg: 'Material de apoyo para preguntas: no forma parte de los 30 minutos.',
  },
  ordendef: {
    ve: 'La definición de orden ‖e(h)‖ ≤ C hᵖ (h = Δt o 1/N), el orden observado como pendiente log–log y la descomposición del error total en espacial + temporal; a la derecha, qué significa el orden en espacio y en tiempo.',
    lee: 'En espacio: en DF/EF el orden lo fija el método (esténcil de orden p; EF de grado k ⇒ h^{k+1} en L²) y no mejora con la suavidad; las de referencia aquí (DF 2.º orden, EF P1) dan N⁻². Espectral: N^{-s} o ρ^{-N} según la suavidad. Con p-EF o hp-EF también hay convergencia exponencial: el espectral es el caso de un solo elemento con grado N. En tiempo: error local O(Δt^{p+1}), global O(Δt^p); consistencia + estabilidad ⇒ convergencia (Dahlquist con N fijo; Lax–Richtmyer si N crece a la vez, con estabilidad uniforme en N). El enlace abre la diapositiva de orden clásico frente a rígido.',
    msg: 'En los problemas de prueba de Legendre, N≈16 ya da ≈10⁻¹¹: el error temporal decide y exige orden 3–4 o pasos muy pequeños.',
  },
  ecs: {
    ve: 'Tabla de las ecuaciones resueltas (Poisson, calor, advección, Burgers, Allen–Cahn, KdV, problemas de Cauchy) con su tipo, dominio, frontera y base, y la razón por la que se eligió cada una. Cada fila abre su ficha.',
    lee: 'Cada ecuación aísla un tipo de rigidez: difusión N⁴ con Legendre (calor), advección N² (eje imaginario), convección no lineal + difusión (Burgers), reacción (Allen–Cahn), dispersión N³ imaginaria (KdV). Poisson mide la convergencia sin tiempo y Cauchy mide el orden con solución exacta.',
    msg: 'Las ecuaciones se eligieron para cubrir los tipos de espectro que enfrenta un integrador: real negativo grande, imaginario y no lineal.',
  },
  esp: {
    ve: 'Tabla de los métodos espaciales (Legendre y Chebyshev con Galerkin, tau y colocación, y Fourier): cómo imponen la ecuación, la estructura de la matriz, la rigidez relativa ρ(ν∂ₓₓ) a N=32 y cuándo conviene cada uno. Cada fila abre su ficha.',
    lee: 'En difusión, Galerkin y colocación tienen rigidez parecida; tau ≈4× y Chebyshev–tau ≈11× la de colocación LGL (en advección Legendre–tau es menos rígido). La rigidez cambia el Δt de los explícitos, no la precisión.',
    msg: 'Mismo espacio de polinomios, distinta forma de imponer la ecuación: eso cambia la matriz y su rigidez, no la convergencia.',
  },
  temp: {
    ve: 'Tabla de las familias de esquemas temporales con sus esquemas (con orden), cómo tratan la parte lineal L, su estabilidad y su costo por paso. Cada esquema abre su ficha.',
    lee: 'Explícitos: región acotada. IMEX: L implícita (CN, BDF o etapas DIRK), N explícita. Exponenciales: L exacta con e^{ΔtL} y φₖ. Implícitos y alto orden: muy precisos; competitivos en lineales pequeños, caros a N grande.',
    msg: 'Lo que distingue a las familias es qué hacen con la parte lineal rígida L.',
  },
  fichas: {
    ve: 'Índice de las fichas de respaldo: una por norma, ecuación, método espacial y esquema temporal.',
    lee: 'Cada ficha tiene la fórmula, sus propiedades, lo que se midió en este trabajo y una o dos preguntas típicas con su respuesta.',
    msg: 'Material para preguntas: no forma parte de los 30 minutos.',
  },
}
