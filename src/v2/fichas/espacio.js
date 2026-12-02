// Fichas de normas, ecuaciones y métodos espaciales. Mini-marcado: $...$ = fórmula KaTeX en línea, **...** = negrita.
// Fuentes: reporte.tex, tablas/*.tex, codigo/*.py (spatial, spatial_cheb, problems_t, e10–e17) y src/data/*.json.
// Lo que no se midió en este trabajo se marca "(clásico)". ρ y Δt máx de RK4 con ν = 1 y N = 32 (tablas/cheb_full.tex).

export const NORMAS = {
  l2: {
    name: 'Norma L²',
    full: 'Métrica principal: error cuadrático integrado en (−1, 1)',
    family: 'Norma',
    idea: 'Mide el error promedio sobre todo el dominio. Es la norma de las cotas espectrales y la métrica principal del proyecto.',
    formula: [
      '\\|e\\|_{L^2}=\\Big(\\int_{-1}^{1}e(x)^2\\,dx\\Big)^{1/2}',
      '\\|u-P_Nu\\|_{L^2}\\le C\\rho^{-N}\\quad(u\\ \\text{analítica},\\ \\rho>1)',
      '\\|u-P_Nu\\|_{L^2}\\le C N^{-s}\\,\\|u\\|_{H^s}\\quad(u\\in H^s)',
    ],
    props: [
      ['Qué mide', 'Error cuadrático medio: un pico muy localizado pesa poco'],
      ['Cómo se evalúa', 'Gauss de 400 puntos (evolutivos, Legendre/Chebyshev), trapecio en 4001 (estacionario), RMS en la malla (Fourier)'],
      ['Por qué en malla fina', 'Para no favorecer al método que interpola bien en sus propios nodos'],
      ['Dónde se usa', 'Convergencia espacial, estacionario, error contra la exacta, espacio–tiempo'],
    ],
    measured: [
      'Estacionario analítico: ~10⁻¹³ con N ≈ 24 (espectrales) frente a 3.1·10⁻⁴ con DF y N = 256.',
      'Evolutivos de Legendre: 10⁻¹³–3·10⁻¹¹ en N = 16 y piso de 10⁻¹⁴–10⁻¹² para N ≥ 20 (redondeo, o error temporal de ETDRK4 en Allen–Cahn), igual en G/T/C.',
      'Espacio–tiempo con Newton: 1.1·10⁻¹¹ en Burgers con $N_t=8$ y 1.5·10⁻¹¹ en Allen–Cahn con $N_t=12$.',
    ],
    qa: [
      ['¿Por qué L² y no L∞ como métrica principal?', 'Porque es la norma de las cotas de la proyección ortogonal y se calcula con cuadratura precisa. L∞ la usamos como control del peor punto en el estacionario y en Cauchy.'],
      ['¿Por qué no medir solo en los nodos?', 'Porque la colocación interpola bien en sus propios nodos y saldría favorecida. Con 400 puntos de Gauss medimos la función completa, igual para los seis métodos polinomiales.'],
    ],
    see: ['normas', 'metrica', 'conv'],
  },

  linf: {
    name: 'Norma L∞',
    full: 'Peor error puntual, muestreado en una malla fina',
    family: 'Norma',
    idea: 'Mide el peor error puntual. Es la más exigente de las normas usadas y detecta picos locales que L² promedia.',
    formula: [
      '\\|e\\|_{L^\\infty}=\\sup_{x\\in[-1,1]}|e(x)|\\ \\ge\\ \\max_{j}\\,|e(x_j)|',
      '\\|e\\|_{L^2(-1,1)}\\le\\sqrt2\\,\\|e\\|_{L^\\infty},\\qquad \\|v\\|_{L^\\infty}\\le C\\,\\|v\\|_{H^1}',
    ],
    props: [
      ['Qué mide', 'El peor error puntual: $L^2\\to0$ no implica $L^\\infty\\to0$ en dimensión infinita'],
      ['Cómo se evalúa', 'Máximo en 4001 puntos uniformes: es una cota inferior del supremo'],
      ['Dónde se usa', 'Estacionario (piso de redondeo) y Cauchy (máximo de las componentes en t = T)'],
      ['Relaciones (clásico)', 'Controla a L² en (−1, 1) y, en 1D, H¹ controla a L∞ (Sobolev)'],
    ],
    measured: [
      'Colocación LGL en N = 256: 2.5·10⁻¹², muy por debajo de la cota pesimista κ·ε ≈ 10⁻⁸.',
      'DF con N = 256 (solución analítica): 5.6·10⁻⁴ en L∞ frente a 3.1·10⁻⁴ en L².',
      'Cauchy: los órdenes se miden con el error máximo en t = T (RK4: 3.9–4.1 en los no rígidos).',
      'Animaciones: el integrador se detiene si algún componente del estado supera $10^{10}$; «inestable» = error final $>0.1\\max|u_{\\mathrm{ref}}|$ o $\\max|u|>10\\max|u_{\\mathrm{ref}}|$.',
    ],
    qa: [
      ['¿Si el error L² converge, el error puntual también?', 'No en general: en dimensión infinita las normas no son equivalentes. En 1D la norma H¹ sí controla a L∞ (clásico). En nuestros casos suaves ambos errores llegan al redondeo.'],
      ['¿Por qué el máximo en malla fina es una cota inferior?', 'Porque el supremo puede caer entre dos puntos de la malla, y el máximo muestreado nunca lo excede. Por eso usamos 4001 puntos y no solo los nodos de cada método.'],
    ],
    see: ['normas', 'cond', 'cauchy'],
  },

  h1: {
    name: 'Norma H¹',
    full: 'Función y derivada: la norma de energía de −u″ = f',
    family: 'Norma',
    idea: 'Añade al error L² el de la derivada. Es la norma de energía del problema modelo y se usa en la teoría, no en las mediciones.',
    formula: [
      "\\|e\\|_{H^1}^2=\\|e\\|_{L^2}^2+\\|e'\\|_{L^2}^2,\\qquad |e|_{H^1}=\\|e'\\|_{L^2}",
      "\\|v'\\|\\le CN^2\\|v\\|\\ \\Rightarrow\\ \\|v''\\|\\le CN^4\\|v\\|\\quad(v\\in P_N)",
    ],
    props: [
      ['Qué mide', 'Error de la función y de su derivada: gradientes y flujos'],
      ['Seminorma', '$|e|_{H^1}$ anula las constantes y es norma en $H^1_0$ por Poincaré'],
      ['Poincaré (clásico)', "$\\|v\\|\\le\\tfrac{2}{\\pi}\\|v'\\|$ en $H^1_0(-1,1)$: $(\\pi/2)^2$ es el primer eigenvalor"],
      ['Dónde se usa', 'Solo en la teoría: desigualdad inversa y error de Galerkin (clásico)'],
    ],
    measured: [
      'No se evaluó numéricamente: en el reporte es una herramienta teórica.',
      'Su huella medida es la rigidez en Legendre/Chebyshev: $\\rho(\\partial_{xx})\\sim N^{3.8}$ a $N^{3.97}$ y $\\kappa\\sim N^{3.94}$ en tau y colocación.',
      'Las seis discretizaciones reproducen el primer eigenvalor $-(\\pi/2)^2$ con error menor que 10⁻⁸.',
    ],
    qa: [
      ['¿Por qué no se midió el error en H¹?', 'Porque la pregunta es temporal y L² basta para separar errores. H¹ entra por la teoría: la desigualdad inversa en $P_N$ explica que ∂ₓₓ cueste N⁴, y eso es lo que medimos como rigidez.'],
      ['¿Qué se esperaría en H¹ con solución suave?', 'También convergencia exponencial, pero con un factor polinomial en N: cada derivada cuesta potencias de N. Es un resultado clásico que aquí no medimos.'],
    ],
    see: ['normas', 'rigidez', 'cond'],
  },

  discreta: {
    name: 'Norma discreta y L² ponderada',
    full: 'Cuadratura en los nodos, peso de Chebyshev y RMS de Fourier',
    family: 'Norma',
    idea: 'Variantes de L² con la cuadratura del método o con el peso de Chebyshev. La discreta LGL equivale a L² con constantes fijas (1 y $\\sqrt3$); la ponderada no: en $P_N$, $\\|v\\|\\le\\|v\\|_w\\lesssim\\sqrt N\\,\\|v\\|$.',
    formula: [
      '\\|v\\|_N=\\Big(\\sum_{j=0}^{N}w_j\\,v(x_j)^2\\Big)^{1/2}\\quad\\text{(nodos LGL)}',
      '\\|v\\|_{L^2_w}=\\Big(\\int_{-1}^{1}\\frac{v(x)^2}{\\sqrt{1-x^2}}\\,dx\\Big)^{1/2}',
      '\\mathrm{RMS}(v)=\\Big(\\frac1N\\sum_{j}|v(x_j)|^2\\Big)^{1/2}\\quad\\text{(Fourier)}',
    ],
    props: [
      ['Equivalencia (clásico)', '$\\|v\\|\\le\\|v\\|_N\\le\\sqrt{2+1/N}\\,\\|v\\|$ para $v\\in P_N$, nodos LGL'],
      ['Peso de Chebyshev', 'Los $T_k$ son ortogonales en $L^2_w$: forma débil de Chebyshev–Galerkin'],
      ['En el código', 'dnorm: cuadratura del método (Legendre: Gauss 2N+2 en G/T, LGL en colocación)'],
      ['Dónde se usa', 'Error temporal contra la referencia (órdenes, capa de Burgers) y todo error en Fourier'],
    ],
    measured: [
      'Autochequeo de la referencia temporal (mitad de pasos): diferencia ≤ 8.7·10⁻¹³ en norma discreta.',
      'Chebyshev–Galerkin: con el peso se pierde la identidad de energía L²; su advección sale amortiguada (máx. Re λ = −3.0 en N = 32), como en colocación CGL y en tau.',
      'Fourier (RMS): 3·10⁻¹⁴ en advección periódica con N = 32 y 7.1·10⁻¹² en KdV con N = 256.',
      'Animaciones: RMS en 257 puntos (Legendre) o en los nodos (Fourier) contra una referencia ETDRK4.',
    ],
    qa: [
      ['¿La norma discreta no favorece a la colocación?', 'No se usa para comparar métodos: el error contra la exacta se mide en L² con 400 puntos de Gauss. La discreta solo compara dos soluciones del mismo semidiscreto, y en $P_N$ equivale a L².'],
      ['¿Por qué Chebyshev usa un peso?', 'Porque los Tₖ son ortogonales con $w=(1-x^2)^{-1/2}$, lo que simplifica la forma débil. Con el peso se pierde la identidad de energía de Legendre–Galerkin, pero el amortiguamiento de la advección aparece también en colocación CGL y en tau: no es exclusivo del peso.'],
    ],
    see: ['normas', 'metrica', 'seis'],
  },
}

export const ECUACIONES = {
  poisson: {
    name: 'Poisson (estacionario)',
    full: 'Problema modelo −u″ = f con Dirichlet homogéneo en (−1, 1)',
    family: 'Elíptica',
    idea: 'Problema estacionario, sin integrador temporal: aísla la precisión espacial y el condicionamiento de cada discretización.',
    formula: [
      "-u''(x)=f(x),\\quad x\\in(-1,1),\\qquad u(\\pm1)=0",
      'u_1=(1-x^2)\\,e^{2x}\\qquad\\text{(analítica)}',
      'u_2=(1-x^2)\\,|x-0.3|^{5/2}\\qquad\\text{(regularidad finita)}',
    ],
    props: [
      ['Dominio y frontera', '(−1, 1), Dirichlet homogéneo'],
      ['Soluciones exactas', 'Una entera y otra con singularidad interior en x = 0.3, fuera de los nodos'],
      ['Métodos', 'Las seis espectrales (Legendre y Chebyshev), DF de 2.º orden y EF P1'],
      ['Medición', 'L² y L∞ en 4001 puntos uniformes, N de 4 a 256, y κ₂ de la matriz'],
    ],
    measured: [
      'Analítica: los espectrales llegan a ~10⁻¹³ con N ≈ 24; DF da 3.1·10⁻⁴ con N = 256.',
      'Regularidad finita (ajuste N = 24–128): pendientes −1.3 a −1.7 (espectrales) frente a −1.96 (DF) y −1.81 (EF).',
      'No es la tasa $N^{-3}$ de $H^{3-\\varepsilon}$: la limita la carga $f\\sim|x-0.3|^{1/2}$ (cuadratura en G/T, interpolación nodal en colocación). Con carga exacta, Legendre–Galerkin da $N^{-3}$.',
      'κ crece como $N^{3.94}$ en tau y LGL, $N^{2}$ en DF/EF y $N^{1.01}$ con Shen. La cota κ·ε ≈ 10⁻⁸ es pesimista: LGL da 2.5·10⁻¹² en N = 256.',
    ],
    qa: [
      ['¿Para qué un problema estacionario si el tema es la integración temporal?', 'Porque separa lo espacial de lo temporal. Muestra que con N ≈ 24 el error espacial ya es 10⁻¹³ (solución analítica), y que el κ ∼ N⁴ de tau y colocación viene del mismo operador que luego da la rigidez ρ ∼ N⁴ (Legendre/Chebyshev).'],
      ['¿Por qué la singularidad está en x = 0.3?', 'Para que no coincida con un nodo de ninguna malla usada (0.3 es nodo de las mallas uniformes solo si N es múltiplo de 20) y el resultado no dependa de esa coincidencia.'],
    ],
    see: ['conv', 'cond', 'trade'],
    row: { eq: "-u''=f,\\quad u(\\pm1)=0", tipo: 'elíptica (estacionaria)', donde: '(−1,1) · Dirichlet · espectrales, DF, EF', por: 'Aísla precisión y condicionamiento: κ ∼ N⁴ (tau/colocación; Galerkin de Shen ∼N) anticipa la rigidez' },
  },

  calor: {
    name: 'Ecuación del calor',
    full: 'Difusión lineal pura con Dirichlet: el caso más rígido',
    family: 'Parabólica',
    idea: 'Difusión lineal pura: su espectro es real negativo y, en Legendre/Chebyshev, crece como N⁴, así que aísla la rigidez que obliga a tratar la difusión implícita.',
    formula: [
      'u_t=u_{xx},\\quad x\\in(-1,1),\\qquad u(\\pm1,t)=0',
      'u=e^{-\\pi^2t/4}\\sin\\tfrac{\\pi}{2}(x+1)+\\tfrac12\\,e^{-9\\pi^2t/4}\\sin\\tfrac{3\\pi}{2}(x+1)',
      'u_0=e^{-(x/0.15)^2}\\qquad\\text{(animación del calor, }T=0.05)',
    ],
    props: [
      ['Dominio y frontera', '(−1, 1), Dirichlet homogéneo, ν = 1'],
      ['Solución exacta', 'Dos modos propios, T = 0.2 (órdenes temporales con N = 16)'],
      ['Animación del calor', 'Pulso gaussiano, N = 32, T = 0.05, seis parejas método–esquema'],
      ['Eigenvalores', '$-(m\\pi/2)^2$: Legendre G/T/C aciertan 19 de 31 (error < 1 %) en N = 32'],
      ['Bases usadas', 'Legendre G/T/C y Chebyshev (colocación, Galerkin y tau)'],
    ],
    measured: [
      'Error espacial ≈10⁻¹¹ en N = 16 con Galerkin, tau y colocación. Con tau crece a 4.6·10⁻¹² en N = 48.',
      'RK4 exige Δt ≤ 6.3·10⁻⁶ en N = 64 (colocación): $\\Delta t_{\\max}\\propto N^{-3.92}$.',
      'Animación del calor, Δt = 5·10⁻⁵: colocación + RK4 estable (4·10⁻¹⁴), tau + RK4 explota en t ≈ 5.5·10⁻⁴.',
      'Espacio–tiempo (Galerkin, N = 16): alcanza el piso ≈10⁻¹¹ con $N_t\\approx12$.',
    ],
    qa: [
      ['¿Por qué no RK4, si el problema es lineal y suave?', 'Porque el límite no es la precisión sino la estabilidad: ρ crece como N⁴ (Legendre/Chebyshev) y RK4 necesita Δt ≈ 6·10⁻⁶ en N = 64. SBDF2 y ETDRK4 aguantan Δt = 2·10⁻⁴ en la animación con N = 32.'],
      ['¿Por qué ETDRK4 queda «bajo el piso» en calor?', 'Porque es exacto para un problema lineal homogéneo: usa la exponencial de A, así que su error temporal queda por debajo de 2·10⁻¹¹ con cualquier paso.'],
    ],
    see: ['rigidez', 'espectros', 'dtmax', 'a1'],
    row: { eq: 'u_t=u_{xx},\\quad u(\\pm1,t)=0', tipo: 'difusión (parabólica)', donde: '(−1,1) · Dirichlet · Legendre, Chebyshev', por: 'Rigidez pura: espectro real negativo O(N⁴), exige difusión implícita o exacta' },
  },

  adveccion: {
    name: 'Advección',
    full: 'Transporte con entrada (Legendre) y periódico (Fourier)',
    family: 'Hiperbólica',
    idea: 'Transporte puro de primer orden: su espectro es casi imaginario y crece como N² en Legendre y como N en Fourier.',
    formula: [
      'u_t+u_x=f,\\quad u(-1,t)=0,\\qquad u=\\sin 2(x+1)\\,\\cos 3t',
      'u_t+u_x=0\\ \\ \\text{en }[-\\pi,\\pi]\\ \\text{periódico},\\qquad u_0=e^{\\sin x}',
    ],
    props: [
      ['Legendre (entrada)', '(−1, 1), solución manufacturada, T = 1, N = 16 en los órdenes'],
      ['Fourier (periódica)', '$u=e^{\\sin(x-t)}$, T = 2π (una vuelta completa), N = 32'],
      ['Frontera', 'Una sola condición, en la entrada x = −1 (Galerkin usa la base $P_k+P_{k+1}$)'],
      ['Bases usadas', 'Legendre G/T/C, las seis discretizaciones (eigenvalores) y Fourier'],
    ],
    measured: [
      'Error espacial ≈10⁻¹³ en N = 16 (Legendre) y 3·10⁻¹⁴ en N = 32 (Fourier).',
      '$\\rho(-\\partial_x)\\sim N^{1.9}$–$N^{2.0}$ en Galerkin y colocación (tau: $N^{1.6}$–$N^{1.85}$ en el rango medido); RK4 admite Δt = 8.5·10⁻³ en N = 64 (colocación).',
      'Tau tiene ρ(−∂ₓ) ≈3 veces menor (114 frente a 337 de Galerkin en N = 64): por eso admite un Δt de RK4 ≈2.9 veces mayor. Además su espectro está amortiguado (máx. Re λ = −6.2).',
      'AB2 en colocación: Δt máx = 9.3·10⁻⁵ en N = 64, unas 90 veces menor que el de RK4.',
    ],
    qa: [
      ['¿Aquí sí conviene un explícito?', 'Sí. La advección escala como N² en Legendre y como N en Fourier, así que RK4 con Δt ∼ N⁻² sigue siendo razonable. Lo que no conviene es AB2, que solo toca el eje imaginario en el origen; AB3 lo cubre hasta 0.72 (RK4: 2.83).'],
      ['¿Por qué solo una condición de frontera?', 'Porque la ecuación es de primer orden y la información entra por x = −1. Imponer también x = 1 sobredeterminaría el problema (clásico).'],
      ['¿Son fiables los Δt de advección por eigenvalores?', 'Son necesarios, no suficientes: las matrices son muy no normales (κ(V) ∼ 10¹¹–10¹⁵) y máx Re λ es sensible. Corridas de 2000 pasos a 0.95·Δt sí decaen.'],
    ],
    see: ['espectros', 'estab', 'dtmax'],
    row: { eq: 'u_t+u_x=f,\\quad u(-1,t)=0', tipo: 'transporte (hiperbólica)', donde: 'entrada: Legendre · periódica: Fourier', por: 'Espectro casi imaginario O(N²) u O(N): el régimen donde RK4 todavía es razonable' },
  },

  burgers: {
    name: 'Burgers viscosa',
    full: 'Convección no lineal con difusión: manufacturada, capa interna y periódica',
    family: 'Convección–difusión',
    idea: 'Convección no lineal más difusión rígida: el banco de pruebas natural de los IMEX, con difusión implícita y convección explícita.',
    formula: [
      'u_t+uu_x=\\nu u_{xx}+f,\\qquad u(\\pm1,t)=0',
      '\\nu=0.1:\\ \\ u=e^{-t}\\sin\\pi x\\quad(f\\ \\text{manufacturada},\\ T=0.5)',
      '\\nu=0.01,\\ f=0:\\ \\ u_0=-\\sin\\pi x\\quad(\\text{capa interna},\\ T=1)',
    ],
    props: [
      ['Manufacturada', 'ν = 0.1 con Legendre G/T/C (N = 16); ν = 0.01 en las seis (N = 24)'],
      ['Capa interna (animación)', 'ν = 0.01, sin forzamiento (casi choque), colocación LGL con N = 64'],
      ['Δt máx de los IMEX', 'Estado estacionario forzado $\\sin\\pi x$, ν = 0.1, N = 32, 400 pasos'],
      ['Periódica (Fourier)', 'ν = 0.05, $u_0=\\sin x+\\tfrac12\\sin(2x+1)$, N = 64, sin solución cerrada'],
    ],
    measured: [
      'Estacionaria forzada (N = 32): RK4 Δt 2.5·10⁻⁴–1.3·10⁻³; IMEX de 0.02 (SBDF4) a 0.63 (SBDF2), ≈20–800 veces más (tau hasta 2500); ETDRK4 llega al tope Δt = 1.',
      'Capa (N = 64): 9 de 10 esquemas conservan su orden (CN 2.0, SBDF3 3.0, ARK4(3)6L 3.9, ETDRK4 4.0…); el 3.7 de SBDF4 sale de un punto en el piso ≈10⁻¹¹ (sin él, 4.0). Solo IFRK4 baja, a ≈3.',
      'Error espacial de la capa: 1.2·10⁻² (N = 64), 8.5·10⁻⁴ (N = 128) y 5.5·10⁻⁵ (N = 192).',
      'Animación de Burgers: RK4 con Δt = 10⁻³ termina contaminada (0.8). ETDRK4 con Δt = 10⁻² da 3.4·10⁻⁸.',
    ],
    qa: [
      ['¿Por qué tantos valores de ν?', 'Cada uno prueba algo distinto. Con ν = 0.1 la solución manufacturada es suave y sirve para medir órdenes. Con ν = 0.01 sin forzamiento se forma una capa interna de ancho ∼ν (casi choque). Con ν = 0.05 se prueba Fourier.'],
      ['¿La capa no rompe la convergencia espectral?', 'No la rompe, pero la hace lenta: desde N = 32 el error cae geométricamente a ritmo constante, una década cada ≈55 grados (1.2·10⁻² en N = 64, 5.5·10⁻⁵ en N = 192). La capa de ancho ∼ν acerca la singularidad compleja al intervalo (clásico).'],
    ],
    see: ['a2', 'stnl', 'dtmax', 'seis'],
    row: { eq: 'u_t+uu_x=\\nu u_{xx}+f', tipo: 'advección–difusión no lineal', donde: 'Dirichlet: Legendre · periódica: Fourier', por: 'Difusión rígida más convección no lineal: el caso típico IMEX, con capa interna (casi choque) si ν = 0.01' },
  },

  allen_cahn: {
    name: 'Allen–Cahn',
    full: 'Reacción–difusión biestable: manufacturada y periódica',
    family: 'Reacción–difusión',
    idea: 'Difusión débil más una reacción cúbica que empuja la solución hacia ±1: rigidez difusiva y no linealidad local, sin convección.',
    formula: [
      'u_t=\\varepsilon u_{xx}+u-u^3+f,\\qquad u(\\pm1,t)=0',
      'u=\\big(1+\\tfrac12\\sin 3t\\big)\\sin\\pi x,\\qquad \\varepsilon=0.01,\\ T=1',
      '\\text{periódica: }f=0\\ \\text{en }[-\\pi,\\pi],\\quad \\varepsilon=0.01,\\ T=20',
    ],
    props: [
      ['Manufacturada', '(−1, 1), Dirichlet, Legendre G/T/C con N = 16'],
      ['Otros niveles', 'Colocación LGL y CGL con N = 24: ε = 10⁻² (≈5 veces más rígido que N = 16) y ε = 10⁻³ (menos rígido); las seis discretizaciones con ε = 10⁻³'],
      ['Animación de Allen–Cahn', 'Fourier N = 128, dato inicial de tres modos pequeños: crece hasta ±1 y quedan dos interfaces fijas (metaestables) hasta T = 20'],
      ['Espacio–tiempo', 'El problema manufacturado con colocación N = 16, resuelto con Newton'],
    ],
    measured: [
      'Con N = 16 y ε = 0.01, RK4 fue estable en toda la malla de pasos: la rigidez es moderada.',
      'Animación de Allen–Cahn: RK4 explota con Δt = 0.2 (t = 2). ETDRK4 llega a T = 20 con 2.4·10⁻⁸ y SBDF2 con 7.6·10⁻⁶.',
      'Espacio–tiempo: Newton converge en 6 iteraciones y llega al piso ≈1.5·10⁻¹¹ con $N_t\\approx12$.',
      'Con ε = 10⁻³ (caso poco rígido) los órdenes son idénticos en las seis discretizaciones (RK4 4.0, SBDF3 3.0, CN 2.0).',
    ],
    qa: [
      ['¿Qué aporta frente a Burgers?', 'Una no linealidad local, u − u³, sin derivadas. Prueba IMEX y exponenciales con reacción y difusión, sin el límite de la convección explícita. Con N = 16 la rigidez es moderada: RK4 aún funcionó.'],
      ['¿Por qué una versión periódica con Fourier?', 'Para ver dinámica larga, hasta T = 20: el dato pequeño crece hasta ±1 y quedan dos interfaces fijas (metaestables). Con Fourier la parte lineal es diagonal y ETDRK4 es casi gratis, mientras RK4 queda limitado a Δt ≲ 0.07.'],
    ],
    see: ['a4', 'stnl', 'seis'],
    row: { eq: 'u_t=\\varepsilon u_{xx}+u-u^3+f', tipo: 'reacción–difusión', donde: 'Dirichlet: Legendre · periódica: Fourier', por: 'Reacción cúbica local sin convección: IMEX y exponenciales en dinámica larga' },
  },

  kdv: {
    name: 'Korteweg–de Vries (KdV)',
    full: 'Solitones en caja periódica: no linealidad más dispersión',
    family: 'Dispersiva',
    idea: 'Dispersión de tercer orden: con Fourier sus eigenvalores son imaginarios puros y crecen como N³; ese eje es el punto débil de AB y de BDF3–4 (inestables cerca del origen).',
    formula: [
      'u_t+6uu_x+u_{xxx}=0,\\qquad x\\in[-20,20]\\ \\text{periódico}',
      'u=\\tfrac{c}{2}\\,\\mathrm{sech}^2\\!\\Big(\\tfrac{\\sqrt c}{2}\\,(x-ct+5)\\Big),\\qquad c=4',
      '\\dot{\\hat u}_k=ik^3\\,\\hat u_k-3ik\\,\\widehat{(u^2)}_k',
    ],
    props: [
      ['Dominio y frontera', '[−20, 20] periódico, Fourier con regla 3/2'],
      ['Solución exacta', 'Un solitón con c = 4, T = 1, N = 64 (órdenes temporales)'],
      ['Dos solitones', 'c = 4 y c = 1.5, N = 128, T = 4: animación de KdV y comparación a igual error'],
      ['Rigidez', '$\\rho\\approx k_{\\max}^3$: 115 en N = 64 y ≈10³ en N = 128, sobre el eje imaginario'],
    ],
    measured: [
      'Error espacial de 4.6·10⁻¹ (N = 8) a 7.1·10⁻¹² (N = 256): hay que resolver el ancho ~1 del solitón.',
      'Con Δt = 0.01 (N = 128) explotan RK4 (estable solo con Δt ≤ 2.5·10⁻³), SBDF4 y AB3; ETDRK4 (1.4·10⁻⁴) e IFRK4 (7.1·10⁻⁴) no.',
      'A igual error, ETDRK4 fue el más barato a 10⁻³, 10⁻⁵ y 10⁻⁶ (claramente solo a 10⁻⁵: 93 frente a 187 ms; a 10⁻³ y 10⁻⁶ por 5–7 %, una medición); ARS(4,4,3), a 10⁻⁴.',
      'SBDF3/4: $\\Delta t_{\\max}\\propto N^{-3}$ (0.04 con N = 32; 10⁻³ y 6·10⁻⁴ con N = 128), lo fija la dispersión implícita en BDF3/4. SBDF2 y CN/AB2 se estancan en 0.02–0.025 (convección explícita).',
    ],
    qa: [
      ['¿Por qué falla SBDF4 si trata implícita la dispersión?', 'Porque BDF4 no es A-estable (A(73°)): sobre el eje imaginario es inestable en $0<|\\Delta t\\lambda|<4.7$ (BDF3: $<1.9$), cerca del origen. Con Δt = 0.01 y N = 128 caen ahí los modos ik³ con |λ| < 470 (49 de 63), que crecen hasta 1.19 por paso. SBDF3 falla con todo Δt probado en N = 128 (0.002–0.04).'],
      ['¿Los exponenciales solo ganan en estabilidad?', 'No solo. A igual error ETDRK4 fue 1.º a 10⁻³, 10⁻⁵ y 10⁻⁶ y 2.º a 10⁻⁴, tras ARS(4,4,3); con margen claro solo a 10⁻⁵ (93 frente a 187 ms). Es un solo problema dispersivo y una medición: no lo generalizamos.'],
    ],
    see: ['a3', 'kdveq', 'estab'],
    row: { eq: 'u_t+6uu_x+u_{xxx}=0', tipo: 'dispersiva no lineal', donde: '[−20, 20] · periódica · Fourier', por: 'Espectro O(N³) sobre el eje imaginario: separa ETDRK4/IFRK4 de BDF3–4 y AB' },
  },

  cauchy: {
    name: 'Problemas de Cauchy',
    full: 'Cuatro EDO con solución exacta para verificar los 16 esquemas',
    family: 'EDO',
    idea: 'Cuatro EDO pequeñas con solución exacta: verifican el orden de cada esquema y exhiben la reducción de orden en régimen rígido.',
    formula: [
      "y'=-\\lambda\\,(y-\\cos t)-\\sin t,\\quad y(0)=1,\\quad y=\\cos t",
      "\\mathbf y'=\\begin{pmatrix}0&-\\omega\\\\ \\omega&0\\end{pmatrix}\\mathbf y,\\qquad \\omega=10",
      "y'=-10\\,y-y^2,\\quad y(0)=1,\\quad y=\\frac{1}{1.1\\,e^{10t}-0.1}",
    ],
    props: [
      ['Prothero–Robinson', 'λ = 1 (no rígido) y λ = 1000 (rígido con solución suave), T = 2'],
      ['Oscilador', 'ω = 10: eigenvalores ±10i sobre el eje imaginario, T = 2'],
      ['No lineal', 'Parte lineal rígida más $-y^2$, solución exacta por Bernoulli, T = 1'],
      ['Protocolo', '16 esquemas, 10 a 640 pasos, error máximo en t = T (Gauss-2, Radau-5: lineales)'],
    ],
    measured: [
      'No rígidos: todos recuperan su orden (RK4 3.9–4.1, SBDF2/3/4: 2/3/4, Gauss-2: 4, Radau-5: 5), salvo SDC en el no lineal (3.3, preasintótico).',
      'Con λ = 1000, RK4, SSP-RK3 y AB3 explotan en todos los pasos (λΔt = 3.1 en el más fino; RK4 llega a 2.79).',
      'Reducción de orden con λ = 1000: ARS(2,2,2) 1.5, ARS(4,4,3) 1.7, SDC 1.6, ETDRK4 2.8, Radau-5 3.2.',
      'Oscilador: IFRK4 y ETDRK4 son exactos (redondeo) porque la parte lineal es exacta y g = 0.',
    ],
    qa: [
      ['¿Para qué EDO si el proyecto es sobre EDP?', 'Para separar errores de implementación de efectos espaciales: si un esquema no da su orden aquí, el problema es del esquema. Además muestra la reducción de orden antes de verla en las EDP.'],
      ['¿Por qué ETDRK4 pierde orden si la parte lineal es exacta?', 'Porque ETDRK4 (Cox–Matthews) no cumple todas las condiciones de orden rígidas (Hochbruck–Ostermann 2005): con λ = 1000 baja a 2.8. Para las EDP no es grave si el error temporal queda bajo el espacial (en las pruebas de Legendre, ≈10⁻¹¹ con N ≈ 16).'],
    ],
    see: ['cauchy'],
    row: { eq: "y'=-\\lambda(y-\\cos t)-\\sin t", tipo: 'EDO con solución exacta', donde: 'escalar o 2×2 · sin espacio', por: 'Verifica el orden de los 16 esquemas y muestra la reducción de orden con rigidez' },
  },
}

export const ESPACIALES = {
  galerkin: {
    name: 'Legendre–Galerkin (Shen)',
    full: 'Forma débil con base de Shen: en difusión, masa pentadiagonal y rigidez diagonal',
    family: 'Legendre',
    idea: 'Forma débil con una base que ya cumple la frontera: en difusión, masa pentadiagonal y rigidez diagonal. Los pasos implícitos se resuelven en banda; ETDRK4 sí necesita φₖ densas.',
    formula: [
      '\\phi_k=P_k-P_{k+2},\\qquad u_N=\\sum_{k=0}^{N-2}c_k\\,\\phi_k(x)',
      "(\\partial_t u_N,\\phi_j)=-\\nu\\,(\\partial_x u_N,\\phi_j')-c\\,(\\partial_x u_N,\\phi_j)+(g,\\phi_j)\\quad\\forall j",
      'M\\dot{\\mathbf c}=K\\mathbf c+\\mathbf g,\\qquad A=M^{-1}K',
    ],
    props: [
      ['Base y prueba', '$P_k-P_{k+2}$ (Dirichlet) o $P_k+P_{k+1}$ (entrada), mismas funciones de prueba'],
      ['Frontera', 'Esencial: cada $\\phi_k$ ya la cumple, no hay filas extra'],
      ['Estructura de A', "A = M⁻¹K densa (no se forma); M penta y K diagonal en difusión con Dirichlet: $(\\phi_k',\\phi_j')=(4k+6)\\,\\delta_{kj}$"],
      ['ρ(ν∂ₓₓ), Δt RK4 (N = 32)', '3.21·10⁴ (1.1 veces LGL), Δt máx = 8.7·10⁻⁵'],
      ['κ estacionario', '$\\kappa(K)\\sim N^{1.01}$, $\\kappa(A)\\sim N^{3.85}$: depende de la escala de la base'],
    ],
    measured: [
      'N = 4096 (E14, mediana de 7): factorización banda 8084 veces más barata que la densa; paso de CN, 171 veces.',
      'ETDRK4 necesita φₖ densas: pre-cálculo de 61 s en N = 256 (en frío; 23.6 s al repetir).',
      'Estacionario analítico: 5.2·10⁻¹³ en N = 16, el mismo error que la colocación.',
      'Burgers (N = 32): Δt máx de RK4 7.9·10⁻⁴, de SBDF2 0.63 y de ETDRK4 ≥ 1.',
    ],
    verdict: ['core', 'Núcleo con IMEX: la estructura banda gana a N grande'],
    qa: [
      ['¿Si es banda, por qué no se notó en el costo?', 'En E5, a N ≤ 256, la sobrecarga de Python tapa la diferencia. Midiendo solo el núcleo (E14, mediana de 7), la banda ya gana 2× en N = 128 y 5× en N = 256 por paso de CN, y 8084×/171× (factorización/paso) en N = 4096.'],
      ['¿El κ ∼ N de la base de Shen elimina la rigidez?', 'No. κ depende de la escala de la base: el operador A = M⁻¹K tiene $\\kappa\\sim N^{3.85}$ y $\\rho\\sim N^{3.8}$. La rigidez temporal es prácticamente la de colocación (ρ ≈1.1 veces).'],
    ],
    see: ['largen', 'cond', 'seis'],
    row: { idea: 'Forma débil con base que ya cumple la frontera', matriz: 'M penta, K diag. (difusión)', rho: '1.1×', uso: 'N grande con IMEX: factorización banda' },
  },

  tau: {
    name: 'Legendre–tau',
    full: 'Residuo en coeficientes de Legendre con filas de frontera eliminadas',
    family: 'Legendre',
    idea: 'Impone la ecuación en los primeros modos de Legendre y usa los dos últimos coeficientes para la frontera: estable, pero más rígida en difusión.',
    formula: [
      'u_N=\\sum_{k=0}^{N}a_kP_k,\\qquad(\\partial_t u_N-\\mathcal L u_N-g,\\,P_k)=0,\\ \\ k\\le N-2',
      'u_N(\\pm1)=\\textstyle\\sum_k a_k(\\pm1)^k=0\\ \\Rightarrow\\ (a_{N-1},a_N)\\ \\text{eliminados}',
    ],
    props: [
      ['Base y prueba', 'Coeficientes de $P_k$; prueba con $P_0,\\dots,P_{N-2}$, que no cumplen la frontera'],
      ['Frontera', 'Dos filas $B\\mathbf a=0$ eliminadas: $a_{N-1},a_N$ dependen de los demás'],
      ['Estructura de A', 'Densa'],
      ['ρ(ν∂ₓₓ), Δt RK4 (N = 32)', '1.13·10⁵ (4.0 veces LGL), Δt máx = 2.5·10⁻⁵'],
      ['κ estacionario', '$\\kappa\\sim N^{3.94}$, en el sistema y en el operador'],
    ],
    measured: [
      'Sin eigenvalores con parte real positiva (máx Re λ < 0 en ν∂ₓₓ y −∂ₓ, N = 8–96); en ν∂ₓₓ además todos son reales.',
      'N = 64: ρ(ν∂ₓₓ) = 1.75·10⁶, ≈3.7 veces el de Galerkin, y Δt máx de RK4 3.7 veces menor.',
      'Animación del calor: tau + RK4 explota con Δt = 5·10⁻⁵ y colocación no. Animación de Burgers: tau + SBDF3 da 1.5·10⁻⁵.',
      'Advección: ρ(−∂ₓ) ≈3 veces menor (114 frente a 337 de Galerkin, N = 64), por eso RK4 admite un Δt ≈2.9 veces mayor. Además, máx Re λ = −6.2.',
    ],
    verdict: ['cond', 'En difusión, solo con implícitos o exponenciales'],
    qa: [
      ['¿Tau tiene eigenvalores espurios?', 'En esta formulación (filas de frontera eliminadas) no hay inestables: en ν∂ₓₓ todos reales negativos, en −∂ₓ todos con Re λ < 0. Los modos altos no aproximan $-(m\\pi/2)^2$ y fijan ρ ∼ N⁴. Desventaja de constante: en difusión ρ ≈3.7 veces Galerkin (4.0 veces LGL) con N = 64.'],
      ['¿Entonces tau es un mal método?', 'No. Con un integrador implícito la rigidez extra deja de importar: tau + SBDF3 da en Burgers casi el mismo error que colocación (1.5 frente a 1.4·10⁻⁵). Lo malo es tau + RK4 en difusión.'],
    ],
    see: ['espectros', 'a1', 'estab', 'dtmax'],
    row: { idea: 'Residuo en coeficientes, filas de frontera eliminadas', matriz: 'densa', rho: '4.0×', uso: 'Con implícitos o exponenciales, nunca con RK4 en difusión' },
  },

  colocacion: {
    name: 'Legendre–colocación (LGL)',
    full: 'Ecuación exacta en los nodos de Legendre–Gauss–Lobatto interiores',
    family: 'Legendre',
    idea: 'Exige la ecuación en los nodos LGL interiores, con valores nodales como incógnitas: la no linealidad se evalúa punto a punto.',
    formula: [
      '\\dot u_j=\\nu\\,(D^2\\mathbf u)_j-c\\,(D\\mathbf u)_j+g(u_j,x_j,t),\\quad 0<j<N',
      "x_j:\\ \\text{ceros de }(1-x^2)\\,P_N'(x),\\qquad u_0=u_N=0",
      'A=\\big(\\nu D^2-cD\\big)_{\\text{interior}}\\quad\\text{(densa)}',
    ],
    props: [
      ['Base y prueba', 'Interpolante de Lagrange en los nodos LGL, prueba con deltas en los nodos'],
      ['Frontera', 'Se eliminan los nodos x = ±1 (solo x = −1 con condición de entrada)'],
      ['Estructura de A', 'Densa: $\\nu D^2-cD$ restringida a los nodos interiores'],
      ['ρ(ν∂ₓₓ), Δt RK4 (N = 32)', '2.84·10⁴ (referencia, 1.0), Δt máx = 9.8·10⁻⁵'],
      ['κ estacionario', '$\\kappa\\sim N^{3.94}$'],
    ],
    measured: [
      'Difusión: Δt máx de RK4 = 6.3·10⁻⁶ en N = 64, con pendiente −3.92.',
      'Burgers (N = 16, 320 pasos): SBDF4 llega al piso de la referencia (≈3·10⁻¹³) y SBDF2 da 2.3·10⁻⁷. Con pasos fijos, el orden manda.',
      'Estacionario: error L∞ de 2.5·10⁻¹² en N = 256 pese a $\\kappa\\sim N^{3.94}$.',
      'Capa interna de Burgers (N = 64): ETDRK4 orden 4.0, ARK4(3)6L 3.9, SBDF3 3.0 y CN 2.0.',
    ],
    verdict: ['core', 'Núcleo con IMEX de orden 3–4, o ETDRK4 si N ≲ 100'],
    qa: [
      ['¿Por qué la colocación fue la discretización por defecto?', 'Porque es la más simple con no linealidades: u·uₓ se evalúa punto a punto en los nodos. Su ρ en difusión es el menor de las seis y, en problemas suaves, su error es el de Galerkin (con f singular no: 5.3·10⁻⁴ frente a 1.7·10⁻⁴ en N = 64).'],
      ['¿El κ ∼ N⁴ no arruina la precisión?', 'No en la práctica. La cota κ·ε predice ≈10⁻⁸ en N = 256, pero el error medido con LGL fue 2.5·10⁻¹²: la cota es pesimista.'],
    ],
    see: ['conv', 'cond', 'a2', 'trade'],
    row: { idea: 'Ecuación exacta en los nodos LGL interiores', matriz: 'densa', rho: '1.0×', uso: 'No linealidad simple, con IMEX o ETDRK4' },
  },

  chebgalerkin: {
    name: 'Chebyshev–Galerkin',
    full: 'Forma débil con peso de Chebyshev y base Tₖ − Tₖ₊₂',
    family: 'Chebyshev',
    idea: 'Galerkin con el peso de Chebyshev y base que cumple la frontera: masa en banda; su advección sale amortiguada, como en colocación CGL y en tau.',
    formula: [
      '\\phi_k=T_k-T_{k+2},\\qquad w(x)=(1-x^2)^{-1/2}',
      '(\\partial_t u_N,\\phi_j)_w=(\\nu\\,\\partial_{xx}u_N-c\\,\\partial_x u_N+g,\\ \\phi_j)_w',
      'M\\dot{\\mathbf c}=K\\mathbf c+\\mathbf g\\quad(\\text{cuadratura de Gauss–Chebyshev})',
    ],
    props: [
      ['Base y prueba', '$T_k-T_{k+2}$ (Dirichlet) o $T_k+T_{k+1}$ (entrada), producto con peso $w$'],
      ['Frontera', 'Esencial: incluida en la base, como en Shen'],
      ['Estructura de A', 'M pentadiagonal, K triangular superior (no diagonal como en Shen)'],
      ['ρ(ν∂ₓₓ), Δt RK4 (N = 32)', '5.63·10⁴ (2.0 veces LGL), Δt máx = 4.9·10⁻⁵'],
      ['κ estacionario', '$\\kappa\\sim N^{2.02}$ en el sistema, $\\kappa(A)\\sim N^{3.91}$'],
    ],
    measured: [
      'ρ(∂ₓₓ) ≈ 1.75 veces el de Legendre–Galerkin, con pendiente 3.92 frente a 3.88.',
      'Advección amortiguada (máx. Re λ = −3.0 en N = 32; −2.6 en N = 24), como en colocación CGL (−2.6) y en ambos tau (≈−4.9); Legendre–Galerkin, −0.27.',
      'Reproduce el eigenvalor $-(\\pi/2)^2$ con error < 10⁻⁸ y el calor con error < 10⁻⁹.',
      'Burgers (ν = 0.01) y Allen–Cahn (ε = 10⁻³), N = 24: los mismos órdenes que las otras cinco.',
    ],
    verdict: ['cond', 'Válida con IMEX, sin ventaja medida sobre Legendre'],
    qa: [
      ['¿Por qué Chebyshev–Galerkin amortigua la advección?', 'No lo explicamos del todo. Legendre–Galerkin hereda $\\tfrac{d}{dt}\\|u\\|^2=-u(1,t)^2$, que garantiza Re λ ≤ 0; con el peso esa identidad se pierde. El amortiguamiento también aparece en colocación CGL y en tau: no es exclusivo del peso.'],
      ['¿Conviene Chebyshev o Legendre en Galerkin?', 'Con estos datos, Legendre: la base de Shen da rigidez diagonal y un ρ 1.75 veces menor. Chebyshev permite usar la FFT (clásico), pero esa ventaja aquí no se midió.'],
    ],
    see: ['seis', 'cheb'],
    row: { idea: 'Forma débil con peso de Chebyshev, base Tₖ − Tₖ₊₂', matriz: 'M penta, K triang.', rho: '2.0×', uso: 'Como Legendre–Galerkin, con IMEX' },
  },

  chebtau: {
    name: 'Chebyshev–tau',
    full: 'Residuo en coeficientes de Chebyshev con frontera eliminada',
    family: 'Chebyshev',
    idea: 'El análogo de tau con polinomios de Chebyshev. Es la discretización más rígida de las seis: once veces la colocación LGL en difusión.',
    formula: [
      'u_N=\\sum_{k=0}^{N}a_kT_k,\\qquad \\dot a_k=\\big(\\nu D_c^2\\mathbf a-c\\,D_c\\mathbf a\\big)_k+g_k,\\ \\ k\\le N-2',
      '\\textstyle\\sum_k(-1)^ka_k=0,\\quad \\sum_k a_k=0\\ \\Rightarrow\\ a_{N-1},a_N\\ \\text{eliminados}',
    ],
    props: [
      ['Base y prueba', 'Coeficientes de $T_k$, residuo en los modos 0 a N − 2'],
      ['Frontera', 'Filas $u(\\pm1)=0$ eliminadas, con $T_k(\\pm1)=(\\pm1)^k$'],
      ['Estructura de A', 'Densa ($D_c$, derivación en coeficientes, es triangular superior)'],
      ['ρ(ν∂ₓₓ), Δt RK4 (N = 32)', '3.18·10⁵ (11 veces LGL), Δt máx = 8.8·10⁻⁶'],
      ['κ estacionario', '$\\kappa\\sim N^{3.99}$'],
    ],
    measured: [
      'Advección: ρ(−∂ₓ) = 600 frente a 85 de LGL en N = 32, con pendiente $N^{2.00}$.',
      'Difusión: pendiente $N^{4.00}$ y Δt máx de RK4 11 veces menor que en colocación LGL.',
      'Mismos órdenes temporales que las otras cinco (RK4 4.0, ARK4(3)6L 4.1, SBDF3 3.0, CN 2.0).',
      'Estacionario: el error sube por redondeo a 3.8·10⁻¹¹ en N = 256, el mayor de las seis.',
    ],
    verdict: ['cond', 'Solo con implícitos: la más rígida de las seis'],
    qa: [
      ['¿Por qué Chebyshev–tau es tan rígida?', 'No tenemos una explicación completa. Lo medido, con ρ ≈ cN⁴ en difusión (N = 64): c ≈ 0.30 en Chebyshev–tau, 0.10 en Legendre–tau, 0.047 en CGL y 0.026 en LGL; en advección, unas 7 veces LGL (N = 32). Con un implícito no importa, con un explícito sí.'],
      ['¿Sirve para algo, entonces?', 'Sí, con integradores implícitos: sus órdenes temporales fueron idénticos a los de las otras cinco discretizaciones. Lo que hay que evitar es combinarla con cualquier explícito.'],
    ],
    see: ['seis', 'cheb'],
    row: { idea: 'Residuo en coeficientes de Tₖ, frontera eliminada', matriz: 'densa', rho: '11×', uso: 'Solo con implícitos; evitar cualquier explícito' },
  },

  chebcol: {
    name: 'Chebyshev–colocación (CGL)',
    full: 'Ecuación exacta en los nodos de Chebyshev–Gauss–Lobatto interiores',
    family: 'Chebyshev',
    idea: 'Colocación en los nodos $x_j=\\cos(\\pi j/N)$: la misma precisión y el mismo escalamiento que LGL, con una constante de rigidez mayor.',
    formula: [
      'x_j=\\cos\\frac{\\pi j}{N},\\qquad j=0,\\dots,N',
      '\\dot u_j=\\nu\\,(D^2\\mathbf u)_j-c\\,(D\\mathbf u)_j+g(u_j,x_j,t),\\quad 0<j<N',
      'A=\\big(\\nu D^2-cD\\big)_{\\text{interior}}\\quad\\text{(densa)}',
    ],
    props: [
      ['Base y prueba', 'Interpolante en los nodos CGL, prueba con deltas (matriz D de Trefethen)'],
      ['Frontera', 'Se eliminan los nodos x = ±1 (solo x = −1 con condición de entrada)'],
      ['Estructura de A', 'Densa'],
      ['ρ(ν∂ₓₓ), Δt RK4 (N = 32)', '4.99·10⁴ (1.8 veces LGL), Δt máx = 5.6·10⁻⁵'],
      ['κ estacionario', '$\\kappa\\sim N^{3.99}$'],
    ],
    measured: [
      'Difusión con ETDRK4: 2.1·10⁻¹¹ en N = 16 (LGL: 1.1·10⁻¹¹), y ambas ~10⁻¹⁵ en N = 24.',
      'N = 64: ρ(ν∂ₓₓ) = 7.96·10⁵ frente a 4.39·10⁵ en LGL, y ρ(−∂ₓ) solo un 10 % mayor.',
      'Burgers estacionaria (N = 32): RK4 4.6·10⁻⁴ frente a 1.0·10⁻³ en LGL. IMEX y exponenciales: igual.',
      'Animación del calor: Chebyshev + RK4 con Δt = 5·10⁻⁵ es estable (error 4.2·10⁻¹⁴).',
    ],
    verdict: ['core', 'Intercambiable con LGL: solo cambia la constante de Δt'],
    qa: [
      ['¿Importa elegir Chebyshev o Legendre en colocación?', 'Solo en la constante del paso explícito, en problemas suaves. En difusión RK4 admite un paso 1.5–1.8 veces menor en Chebyshev (≈2 en Burgers); en advección, casi el mismo (≤8 %). Los IMEX tienen el mismo límite.'],
    ],
    see: ['cheb', 'seis', 'a1'],
    row: { idea: 'Ecuación exacta en los nodos CGL interiores', matriz: 'densa', rho: '1.8×', uso: 'Igual que LGL; nodos en forma cerrada' },
  },

  fourier: {
    name: 'Fourier (pseudoespectral)',
    full: 'Colocación en malla uniforme periódica, con desaliasado',
    family: 'Fourier',
    idea: 'Para problemas periódicos: las derivadas son diagonales en el número de onda, así que la parte lineal se integra exacta y casi gratis.',
    formula: [
      'u_N=\\sum_{k}\\hat u_k(t)\\,e^{ikx},\\qquad k\\in\\tfrac{\\pi}{L}\\mathbb Z,\\ \\ |k|<\\tfrac{\\pi N}{2L}',
      '\\dot{\\hat u}_k=\\lambda_k\\,\\hat u_k+\\hat g_k,\\qquad \\lambda_k=-ick-\\nu k^2+i\\beta k^3',
      '\\hat g_k=-\\alpha\\,ik\\,\\widehat{(u^2)}_k,\\quad \\alpha=\\tfrac12\\ (\\text{Burgers}),\\ 3\\ (\\text{KdV})',
    ],
    props: [
      ['Base y prueba', '$e^{ikx}$ en N puntos uniformes de $[-L,L)$, modo de Nyquist anulado'],
      ['Frontera', 'Periódica, incluida en la base: no hay filas ni nodos que quitar'],
      ['Estructura de A', 'Diagonal: $\\varphi_k(\\Delta t A)$ por el contorno de Kassam–Trefethen'],
      ['ρ(∂ₓₓ), Δt RK4 (N = 32)', '225 en [−π, π] (otro dominio: no comparable), Δt máx = 1.24·10⁻²'],
      ['κ estacionario', 'No aplica: el problema estacionario es de Dirichlet'],
    ],
    measured: [
      'ρ crece como $N^{1.06}$, $N^{2.12}$ y $N^{3.18}$ para ∂ₓ, ∂ₓₓ y ∂ₓₓₓ.',
      'Pre-cálculo de las φₖ: ≈2 ms en N = 256 y ≈40 ms en N = 4096, frente a 23–61 s en N = 256 con A no diagonal.',
      'Error: 3·10⁻¹⁴ en advección periódica (N = 32) y 7.1·10⁻¹² en KdV (N = 256).',
      'Allen–Cahn periódica: ETDRK4 llega a T = 20 con Δt = 0.2 y error 2.4·10⁻⁸, mientras RK4 explota.',
    ],
    verdict: ['core', 'Núcleo para problemas periódicos, con ETDRK4 o IFRK4'],
    qa: [
      ['¿Por qué no usar Fourier siempre?', 'Porque exige periodicidad. Con Dirichlet o entrada, la extensión periódica tiene saltos y aparece Gibbs (clásico). Por eso los problemas con frontera usan Legendre o Chebyshev.'],
      ['¿Qué hace la regla 3/2?', 'Evalúa u² en una malla 3/2 veces más fina y trunca, para que el producto no se pliegue sobre los modos resueltos (aliasing). Es el desaliasado clásico; la usamos en Burgers y KdV, y en Allen–Cahn un filtro 2/3 sobre el término cúbico.'],
    ],
    see: ['a3', 'a4', 'kdveq', 'espectros'],
    row: { idea: 'Colocación periódica; derivada diagonal en k', matriz: 'diagonal', rho: '—', uso: 'Problemas periódicos, con ETDRK4 o IFRK4' },
  },

  dfef: {
    name: 'Diferencias y elementos finitos (referencia)',
    full: 'DF de segundo orden y EF P1: la referencia de orden algebraico',
    family: 'Referencia',
    idea: 'Métodos locales; aquí en su versión de orden 2 (DF centradas y EF P1), usados solo en el problema estacionario como referencia de precisión y condicionamiento.',
    formula: [
      '\\frac{-u_{j-1}+2u_j-u_{j+1}}{h^2}=f(x_j),\\qquad h=\\frac{2}{N}',
      '\\text{EF P1:}\\quad K\\mathbf u=\\mathbf F,\\qquad K=\\tfrac1h\\,\\mathrm{tridiag}(-1,2,-1)',
    ],
    props: [
      ['Base', 'DF: valores nodales. EF: funciones sombrero P1, carga con Gauss de 2 puntos'],
      ['Frontera', 'Dirichlet: se eliminan los nodos extremos'],
      ['Estructura de A', 'Tridiagonal, $\\kappa\\sim N^{2.00}$ (1.66·10³ en N = 64)'],
      ['Rigidez (clásico)', '$\\rho(\\partial_{xx})\\sim N^2$, explícito con $\\Delta t=O(N^{-2})$; no medido aquí'],
    ],
    measured: [
      'Analítica: 7.9·10⁻² (DF) y 3.7·10⁻² (EF) en N = 16, 3.1·10⁻⁴ y 1.5·10⁻⁴ en N = 256.',
      'Regularidad finita (ajuste N = 24–128): −1.96 (DF) y −1.81 (EF) frente a −1.3 a −1.7 (espectrales), limitados por la carga $f\\sim|x-0.3|^{1/2}$ (cuadratura o interpolación nodal); con carga exacta, Galerkin da $N^{-3}$.',
      'x = 0.3 no es nodo de ninguna malla usada (N de 4 a 256).',
    ],
    verdict: ['out', 'Solo referencia: orden 2 (en la versión usada) frente a convergencia espectral'],
    qa: [
      ['¿DF y EF siempre son de orden 2?', 'No. El orden lo fija el método: una DF con esténcil más ancho llega a orden $p$ y un EF de grado $k$ da $O(h^{k+1})$ en $L^2$ si $u$ es suave. Con el método fijado, el orden se topa ahí aunque $u$ sea más suave. Con p-EF ($u$ analítica) o hp-EF con mallas geométricas ($u$ analítica a trozos) también hay convergencia exponencial: el espectral es el caso de un solo elemento con grado $N$ (clásico).'],
      ['¿Entonces los espectrales siempre ganan?', 'En el caso analítico probado, sí y por mucho (10⁻¹³ con N = 24 frente a 1.5–3.1·10⁻⁴ con N = 256). Con regularidad finita no: a N = 64 ganan los seis, pero a N = 128–192 EF P1 iguala o supera a cuatro; esa pérdida la causa la cuadratura de f singular (con carga exacta, $N^{-3}$). DF/EF manejan geometrías complejas (clásico).'],
    ],
    see: ['conv', 'cond', 'trade'],
    row: { idea: 'Esténcil local de 3 puntos o elementos P1', matriz: 'tridiagonal', rho: '—', uso: 'Referencia; geometría compleja o baja regularidad' },
  },
}
