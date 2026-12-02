// Fichas de los esquemas temporales. Mini-marcado: $...$ = fórmula KaTeX en línea, **...** = negrita.
// Fuentes: reporte.tex, tablas/*.tex, codigo/integrators.py, codigo/extra_schemes.py y src/data/*.json.
// Lo que no se midió en este trabajo se marca "(clásico)".
export const TEMPORALES = {
  rk4: {
    name: 'RK4',
    full: 'Runge–Kutta clásico de cuatro etapas',
    family: 'Explícito',
    idea: 'Cuatro evaluaciones de $Ls+N(s)$ por paso y ningún sistema que resolver. Es preciso y barato, pero el radio espectral de $L$ limita su paso.',
    formula: [
      'k_1=F(s_n),\\quad k_2=F\\big(s_n+\\tfrac{\\Delta t}{2}k_1\\big),\\quad F(s)=Ls+N(s)',
      'k_3=F\\big(s_n+\\tfrac{\\Delta t}{2}k_2\\big),\\quad k_4=F(s_n+\\Delta t\\,k_3)',
      's_{n+1}=s_n+\\tfrac{\\Delta t}{6}\\,(k_1+2k_2+2k_3+k_4)',
    ],
    props: [
      ['Orden', '4 (medido 3.9–4.1 en Cauchy y 4.0 en las EDP)'],
      ['Estabilidad', 'Condicional: eje real hasta −2.785, eje imaginario hasta ±2.828i'],
      ['Costo por paso', '4 evaluaciones de $Ls+N(s)$, sin sistemas lineales'],
      ['Parte lineal L', 'Explícita: en difusión $\\Delta t\\lesssim 2.8/\\rho(L)$, con $\\rho\\sim N^4$'],
    ],
    measured: [
      'Cauchy: orden 3.9–4.1 sin rigidez. Con λ = 1000 explota a todos los pasos probados (λΔt ≥ 3.1).',
      'Difusión, N = 64: Δt máx 6.0·10⁻⁶ (Galerkin) y 1.6·10⁻⁶ (tau). Escala como $N^{-3.7}$–$N^{-4.0}$ según el rango de ajuste.',
      'Burgers estacionaria, N = 32: Δt máx de 2.5·10⁻⁴ (tau) a 1.3·10⁻³ (colocación). CN/AB2, SBDF2, CN/RK3, ARS(2,2,2) y ETDRK4 admiten de 60 a 800 veces más en colocación; SBDF3 68 y SBDF4 22.',
      'KdV (N = 128): estable solo con Δt ≤ 2.5·10⁻³. Ranking (Legendre con N = 16, y Fourier): primero en 7 de 21 casos, entre ellos Allen–Cahn a las tres tolerancias.',
    ],
    verdict: ['cond', 'N pequeño o advección: en difusión con N grande exige Δt ∼ N⁻⁴'],
    qa: [
      ['¿Por qué RK4 gana el ranking en Allen–Cahn si es explícito?', 'Porque esas corridas son con N = 16 y ε = 0.01: la rigidez de ε∂ₓₓ es proporcional a εN⁴, cien veces menor que en calor. La ventaja de los implícitos crece con εN⁴ (con ε = 10⁻³ el Δt máx de RK4 subió de 0.025 a ≥ 0.32, colocación N = 24).'],
      ['¿Se comprobó el Δt máximo por simulación?', 'Sí. En calor con N = 16 simulamos 3000 pasos desde ruido blanco: con 0.95·Δt máx la norma decae y con 1.05·Δt máx se desborda, en Galerkin, tau y colocación.'],
    ],
    see: ['estab', 'dtmax', 'a1', 'ranking'],
  },

  ssprk3: {
    name: 'SSP-RK3',
    full: 'Runge–Kutta de tres etapas que preserva la estabilidad fuerte (Shu–Osher)',
    family: 'Explícito',
    idea: 'Tres etapas escritas como combinación convexa de pasos de Euler. Preserva la monotonía, pensado para advección con limitadores y choques.',
    formula: [
      's^{(1)}=s_n+\\Delta t\\,F(s_n),\\qquad F(s)=Ls+N(s)',
      's^{(2)}=\\tfrac34\\,s_n+\\tfrac14\\big(s^{(1)}+\\Delta t\\,F(s^{(1)})\\big)',
      's_{n+1}=\\tfrac13\\,s_n+\\tfrac23\\big(s^{(2)}+\\Delta t\\,F(s^{(2)})\\big)',
    ],
    props: [
      ['Orden', '3 (medido 2.9–3.0 en Cauchy y 3.0 en las EDP)'],
      ['Estabilidad', 'Condicional: eje real hasta −2.513, eje imaginario hasta ±1.732i'],
      ['Costo por paso', '3 evaluaciones de $Ls+N(s)$, sin sistemas lineales'],
      ['Parte lineal L', 'Explícita, igual que RK4'],
    ],
    measured: [
      'Orden 3.0 en las siete EDP. Con λ = 1000 explota a todos los pasos probados, como RK4.',
      'Δt máx de 0.6 a 0.9 veces el de RK4: casi igual en difusión, menor en advección (eje imaginario).',
      'Ranking: segundo en advección con entrada a 10⁻⁴ (1.6 veces el tiempo de RK4). No gana en ningún problema.',
    ],
    verdict: ['out', 'Casi siempre detrás de RK4 (le gana en 3 de 21 casos, por <30 %); sin limitadores no aporta'],
    qa: [
      ['¿Por qué descartar SSP-RK3 si preserva la monotonía?', 'Porque aquí no usamos limitadores, y sin ellos esa propiedad no se aprovecha. RK4 tiene mayor orden y una región mayor, sobre todo en el eje imaginario (2.83 frente a 1.73). Con limitadores la conclusión podría cambiar.'],
    ],
    see: ['estab', 'embudo', 'eleccion'],
  },

  ab2: {
    name: 'AB2',
    full: 'Adams–Bashforth de dos pasos',
    family: 'Explícito',
    idea: 'Multipaso explícito: una sola evaluación nueva por paso, reutilizando la anterior. Su región de estabilidad no contiene el eje imaginario.',
    formula: [
      's_{n+1}=s_n+\\Delta t\\left(\\tfrac32\\,F_n-\\tfrac12\\,F_{n-1}\\right)',
      'F_k=Ls_k+N(s_k)',
    ],
    props: [
      ['Orden', '2 (clásico; no se midió)'],
      ['Estabilidad', 'Eje real hasta −1 (medido 1.0000). No contiene el eje imaginario: solo lo toca en el origen'],
      ['Costo por paso', '1 evaluación nueva de $Ls+N(s)$'],
      ['Arranque', 'Segundo valor con ETDRK4 en 4 subpasos; su pre-cálculo φₖ (O(N³) con L densa) entra en los tiempos medidos'],
    ],
    measured: [
      'Advección, colocación N = 64: Δt máx 9.3·10⁻⁵ contra 8.5·10⁻³ de RK4, unas 90 veces menor.',
      'Difusión, N = 32: Δt máx 0.36 veces el de RK4 (colocación: 3.5·10⁻⁵ frente a 9.8·10⁻⁵).',
    ],
    verdict: ['out', 'No contiene el eje imaginario: en advección su Δt máximo es unas 90 veces menor que el de RK4'],
    qa: [
      ['¿Por qué AB2 falla en advección si es de orden 2?', 'Porque los eigenvalores de advección quedan casi sobre el eje imaginario y la región de AB2 no lo contiene (solo lo toca en el origen). Con colocación N = 64 su Δt máximo es 90 veces menor que el de RK4, cuya región llega a ±2.83i.'],
    ],
    see: ['estab', 'dtmax', 'embudo'],
  },

  ab3: {
    name: 'AB3',
    full: 'Adams–Bashforth de tres pasos',
    family: 'Explícito',
    idea: 'Multipaso explícito de orden 3 con una evaluación nueva por paso. Su región es pequeña y obliga a pasos varias veces menores que los de RK4.',
    formula: [
      's_{n+1}=s_n+\\tfrac{\\Delta t}{12}\\left(23F_n-16F_{n-1}+5F_{n-2}\\right)',
      'F_k=Ls_k+N(s_k)',
    ],
    props: [
      ['Orden', '3 (medido 2.9–3.0 en Cauchy y 3.0 en las EDP)'],
      ['Estabilidad', 'Eje real hasta −6/11 ≈ −0.545, eje imaginario hasta ±0.724i'],
      ['Costo por paso', '1 evaluación nueva de $Ls+N(s)$, guarda dos pasos previos'],
      ['Arranque', 'Dos valores con ETDRK4 en 4 subpasos cada uno; su pre-cálculo φₖ (O(N³) con L densa) entra en los tiempos medidos'],
    ],
    measured: [
      'Difusión, Galerkin N = 64: Δt máx 1.2·10⁻⁶ frente a 6.0·10⁻⁶ de RK4, unas 5 veces menor.',
      'Calor con tau: inestable en toda la malla de Δt. Con λ = 1000 explota a todos los pasos.',
      'KdV (Fourier N = 128, Δt = 10⁻²): explota en t ≈ 0.12 (animación de KdV).',
    ],
    verdict: ['out', 'Región pequeña: Δt máximo 4–5 veces menor que el de RK4, que anula su ahorro de evaluaciones'],
    qa: [
      ['Si AB3 hace una evaluación por paso, ¿no compensa su región pequeña?', 'No en lo medido: su Δt máximo es de 4 a 5 veces menor que el de RK4, lo que anula el ahorro de evaluaciones (RK4 hace 4). En el ranking nunca queda entre los tres primeros.'],
    ],
    see: ['estab', 'dtmax', 'a3'],
  },

  cnab2: {
    name: 'CN/AB2',
    full: 'Crank–Nicolson para L con Adams–Bashforth 2 para N',
    family: 'IMEX multipaso',
    idea: 'El IMEX más simple: trapecio implícito para la parte lineal rígida y extrapolación AB2 para la no lineal. Una resolución lineal por paso.',
    formula: [
      '\\big(I-\\tfrac{\\Delta t}{2}L\\big)\\,s_{n+1}=\\big(I+\\tfrac{\\Delta t}{2}L\\big)\\,s_n',
      '\\qquad+\\,\\Delta t\\left(\\tfrac32\\,N(s_n)-\\tfrac12\\,N(s_{n-1})\\right)',
    ],
    props: [
      ['Orden', '2 (medido 2.0 en todos los casos)'],
      ['Estabilidad', 'Parte implícita A-estable pero no L-estable: R(∞) = −1'],
      ['Costo por paso', '1 resolución con LU precalculada + 1 evaluación de N'],
      ['Arranque', 'Segundo valor con ETDRK4 en 4 subpasos; su pre-cálculo φₖ (O(N³) con L densa) entra en los tiempos medidos'],
    ],
    measured: [
      'Orden 2.0 en los cuatro problemas de Cauchy (también con λ = 1000), en las siete EDP y en la capa de Burgers.',
      'Burgers, N = 32: Δt máx 0.079–0.16, de 60 a 630 veces el de RK4 según la discretización.',
      'KdV, N = 64: Δt máx 0.025, limitado por la convección explícita.',
      'Burgers, colocación, 320 pasos: error 5.6·10⁻⁸ en 23 ms, frente a 5·10⁻¹³ de RK4 en 46 ms.',
    ],
    verdict: ['cond', 'Robusto pero de orden 2: tolerancias ≳ 10⁻⁵'],
    qa: [
      ['¿Qué problema tiene que CN no sea L-estable?', 'Con R(∞) = −1 los modos más rígidos no se amortiguan: cambian de signo en cada paso. Lo marcamos como poco amortiguador de modos altos, pero ese efecto no se midió en este trabajo (clásico).'],
    ],
    see: ['familias', 'dtmax', 'costo'],
  },

  sbdf2: {
    name: 'SBDF2',
    full: 'IMEX BDF2: BDF2 implícito para L, extrapolación de orden 2 para N',
    family: 'IMEX multipaso',
    idea: 'BDF2 implícito en la parte lineal y extrapolación lineal de la no lineal. Una resolución por paso y, con N ≥ 24, el mayor Δt entre los IMEX medidos en Burgers.',
    formula: [
      '\\tfrac32\\,s_{n+1}-2s_n+\\tfrac12\\,s_{n-1}=\\Delta t\\,L\\,s_{n+1}',
      '\\qquad+\\,\\Delta t\\,\\big(2N(s_n)-N(s_{n-1})\\big)',
    ],
    props: [
      ['Orden', '2 (medido 1.9–2.0)'],
      ['Estabilidad', 'Parte implícita BDF2: A-estable y L-estable (clásico)'],
      ['Costo por paso', '1 resolución con $I-\\tfrac23\\Delta t\\,L$ + 1 evaluación de N'],
      ['Arranque', 'Segundo valor con ETDRK4 en 4 subpasos; su pre-cálculo φₖ (O(N³) con L densa) entra en los tiempos medidos'],
    ],
    measured: [
      'Orden 1.9–2.0 en Cauchy (también con λ = 1000), 2.0 en las siete EDP y 2.01 en la capa de Burgers.',
      'Burgers, N = 32: Δt máx 0.5–0.63, unas 400 veces el de RK4 en colocación.',
      'KdV, N = 64: Δt máx 0.02. Allen–Cahn con Δt = 0.2: estable, error 7.6·10⁻⁶ (animación de Allen–Cahn).',
    ],
    verdict: ['cond', 'Robusto pero de orden 2: tolerancias ≳ 10⁻⁵'],
    qa: [
      ['¿Por qué SBDF2 admite pasos mayores que CN/AB2 en Burgers?', 'Medimos 0.5–0.63 frente a 0.079–0.16. Una explicación plausible, que no demostramos, es que BDF2 es L-estable y amortigua los modos rígidos, mientras que CN los deja con |R| cercano a 1.'],
    ],
    see: ['dtmax', 'a1', 'a4'],
  },

  sbdf3: {
    name: 'SBDF3',
    full: 'IMEX BDF3: BDF3 implícito para L, extrapolación de orden 3 para N',
    family: 'IMEX multipaso',
    idea: 'BDF3 implícito con extrapolación de orden 3. Una sola resolución por paso y, al no tener etapas internas, no pierde orden con rigidez.',
    formula: [
      '\\tfrac{11}{6}s_{n+1}-3s_n+\\tfrac32 s_{n-1}-\\tfrac13 s_{n-2}=\\Delta t\\,L\\,s_{n+1}',
      '\\qquad+\\,\\Delta t\\,\\big(3N_n-3N_{n-1}+N_{n-2}\\big),\\quad N_k=N(s_k)',
    ],
    props: [
      ['Orden', '3 (medido 2.9–3.1)'],
      ['Estabilidad', 'BDF3: A(α) con α = 86.03° (clásico; medido 86.25°)'],
      ['Costo por paso', '1 resolución con LU precalculada + 1 evaluación de N'],
      ['Arranque', 'Dos valores con ETDRK4 en 4 subpasos cada uno; su pre-cálculo φₖ (O(N³) con L densa) entra en los tiempos medidos'],
    ],
    measured: [
      'Conserva el orden 3 con λ = 1000 (3.01) y en la capa de Burgers (3.02).',
      'Burgers estacionaria (colocación): Δt máx 0.10 y 0.068 con N = 16 y 32, frente a 0.046 y 0.022 de SBDF4.',
      'Animación de Burgers: Δt = 10⁻², error 1.4·10⁻⁵ (tau: 1.5·10⁻⁵), donde RK4 explota.',
      'KdV (N = 128): Δt máx 10⁻³; a igual error, inestable con Δt = 0.002–0.01 y error O(1) con 0.02–0.04. Falla como SBDF4: BDF3 es inestable en 0 < |Im z| < 1.94.',
    ],
    verdict: ['core', 'Sin dispersión, cuando manda la estabilidad: Δt máx 2–3 veces el de SBDF4'],
    qa: [
      ['¿Por qué los SBDF no sufren reducción de orden con λ = 1000?', 'Porque son multipaso: no tienen etapas internas de menor precisión. Cada paso usa valores ya calculados en la malla, así que el orden de etapa no interviene. Medimos 3.0 en SBDF3 y 4.0 en SBDF4.'],
      ['¿Cómo se arrancan los multipaso?', 'Con ETDRK4 en cuatro subpasos por cada valor inicial que falta. Es estable y de orden 4, así que no contamina el orden medido. No usamos la solución exacta para arrancar. Su costo sí cuenta: con L densa el pre-cálculo de φₖ domina a N pequeño y crece como N³; un arranque IMEX-RK lo evitaría.'],
    ],
    see: ['orden', 'a2', 'stnl', 'eleccion'],
  },

  sbdf4: {
    name: 'SBDF4',
    full: 'IMEX BDF4: BDF4 implícito para L, extrapolación de orden 4 para N',
    family: 'IMEX multipaso',
    idea: 'BDF4 implícito con extrapolación de orden 4 y una resolución por paso. Muy eficiente en difusión, pero BDF4 no es A-estable: es inestable en el tramo 0 < |Im z| ≲ 4.7 del eje imaginario.',
    formula: [
      '\\tfrac{25}{12}s_{n+1}-4s_n+3s_{n-1}-\\tfrac43 s_{n-2}+\\tfrac14 s_{n-3}=\\Delta t\\,L\\,s_{n+1}',
      '\\qquad+\\,\\Delta t\\,\\big(4N_n-6N_{n-1}+4N_{n-2}-N_{n-3}\\big)',
    ],
    props: [
      ['Orden', '4 (medido 3.9–4.2)'],
      ['Estabilidad', 'BDF4: A(α) con α = 73.35° (clásico; medido 73.50°)'],
      ['Costo por paso', '1 resolución con LU precalculada + 1 evaluación de N'],
      ['Arranque', 'Tres valores con ETDRK4 en 4 subpasos cada uno; su pre-cálculo φₖ (O(N³) con L densa) entra en los tiempos medidos'],
    ],
    measured: [
      'Orden 4.0 con λ = 1000, en las EDP (3.9 en Burgers) y en la capa de Burgers (4.0 hasta 1600 pasos; el ajuste da 3.66 porque incluye un punto en el piso de 10⁻¹¹).',
      'Burgers con 320 pasos (colocación N = 16): error 2.5·10⁻¹³ en 29 ms, el IMEX más barato en llegar al piso (IFRK4: 2.8·10⁻¹³ con 40 pasos en 9 ms).',
      'KdV (N = 128): inestable para todo Δt ≥ 2·10⁻³ probado (Δt máx 6.3·10⁻⁴ con 400 pasos); con Δt = 10⁻² explota en t ≈ 0.99.',
    ],
    verdict: ['core', 'Sin dispersión, cuando manda la precisión: más rápido que SBDF3 en 11 de 14 casos; falla en KdV'],
    qa: [
      ['¿Por qué falla SBDF4 en KdV?', 'Los eigenvalores de ∂ₓₓₓ están en el eje imaginario y BDF4 es inestable en 0 < |Im z| ≲ 4.7; lejos del origen sí es estable. Medimos $\\Delta t_{\\max}\\,k_{\\max}^3\\approx 0.6$ de N = 32 a 128: el paso escala como N⁻³ y lo fija la dispersión, no la convección.'],
    ],
    see: ['a3', 'kdveq', 'estab'],
  },

  cnrk3: {
    name: 'CN/RK3',
    full: 'Esquema de Spalart–Moser–Rogers: Crank–Nicolson/RK3 de bajo almacenamiento',
    family: 'IMEX Runge–Kutta',
    idea: 'Tres subpasos: RK3 de bajo almacenamiento para N y un paso tipo Crank–Nicolson para L en cada uno. Es el esquema de SMR para canal con Chebyshev.',
    formula: [
      '\\big(I-\\beta_k\\Delta t\\,L\\big)\\,s^{(k)}=s^{(k-1)}+\\alpha_k\\Delta t\\,L\\,s^{(k-1)}',
      '\\qquad+\\,\\Delta t\\big(\\gamma_k N(s^{(k-1)})+\\zeta_k N(s^{(k-2)})\\big),\\quad k=1,2,3',
      's^{(0)}=s_n,\\quad s_{n+1}=s^{(3)},\\quad \\gamma=\\big(\\tfrac{8}{15},\\tfrac{5}{12},\\tfrac34\\big)',
    ],
    props: [
      ['Orden', 'Global 2: la parte implícita fija el orden aunque N use RK3'],
      ['Coeficientes', 'α = (29/96, −3/40, 1/6), β = (37/160, 5/24, 1/6), ζ = (0, −17/60, −5/12)'],
      ['Costo por paso', '3 resoluciones (3 LU distintas, precalculadas) + 3 evaluaciones de N'],
      ['Estabilidad', 'Parte implícita A-estable, no L-estable (R(∞) ≈ 0.47)'],
    ],
    measured: [
      'Orden 2 cuando pesa la parte lineal implícita (Cauchy, calor, advección, Burgers ν = 0.1, Fourier); 3.0 con difusión débil (Allen–Cahn ε ≤ 10⁻², Burgers ν = 0.01 manufacturada). Capa de Burgers: 2.13. λ = 1000: errores irregulares, sin orden definido.',
      'Δt máx: Burgers 0.2–0.32 (N = 32). KdV 0.1 (N = 64), igual que ETDRK4 y el mayor de los IMEX medidos (ARS(4,4,3) y ARK4(3)6L no se midieron).',
      'Animaciones con Δt = 10⁻²: Burgers con error 1.4·10⁻⁶. KdV estable pero con error 2.4·10⁻³.',
      'Ranking: primero en calor y en Burgers a 10⁻⁴ (colocación, 2 y 3 ms); ahí CN y SBDF cargan el pre-cálculo de su arranque con ETDRK4.',
    ],
    verdict: ['cond', 'Robusto, con Δt grande, pero de orden 2 (3 solo con difusión débil): tolerancias ≳ 10⁻⁵'],
    qa: [
      ['¿Por qué CN/RK3 da orden 2 si usa un RK3?', 'Porque la parte implícita, tipo Crank–Nicolson por subpaso, es de orden 2 y fija el orden global; el RK3 solo mejora la parte no lineal. Con difusión débil el término O(Δt²), proporcional a L, es pequeño y en el rango probado se ve orden 3.'],
      ['¿Qué condición cumplen los coeficientes?', 'αₖ + βₖ = γₖ + ζₖ en cada subpaso. Los tomamos de Spalart, Moser y Rogers, y la comprobación fue reproducir el orden 2 donde pesa la parte lineal: Cauchy y casi todas las EDP.'],
    ],
    see: ['familias', 'a2', 'ranking'],
  },

  ars222: {
    name: 'ARS(2,2,2)',
    full: 'IMEX Runge–Kutta de Ascher–Ruuth–Spiteri: 2 etapas implícitas, orden 2',
    family: 'IMEX Runge–Kutta',
    idea: 'Par IMEX-RK de orden 2: etapas SDIRK con diagonal γ para L y etapas explícitas para N. Dos resoluciones por paso con la misma LU.',
    formula: [
      'S_i=s_n+\\Delta t\\sum_{j<i}\\hat a_{ij}\\,N(S_j)+\\Delta t\\sum_{j\\le i}a_{ij}\\,L S_j',
      's_{n+1}=s_n+\\Delta t\\sum_j b_j\\big(N(S_j)+L S_j\\big)',
      'a_{ii}=\\gamma=1-\\tfrac{1}{\\sqrt2},\\quad 3\\ \\text{etapas, la primera explícita}',
      'b_j=a_{3j}\\ \\text{también para }N\\quad(\\text{variante; ARS usa }\\hat b_j=\\hat a_{3j})',
    ],
    props: [
      ['Orden', '2 (medido 2.0; con rigidez manda el orden de etapa)'],
      ['Estabilidad', 'Parte implícita L-estable'],
      ['Costo por paso', '2 resoluciones con la LU de $I-\\gamma\\Delta t\\,L$ + 3 evaluaciones de N (2 en el original)'],
      ['Parte lineal L', 'Implícita por etapas (SDIRK)'],
    ],
    measured: [
      'Orden 2.0 en las EDP y en la capa de Burgers (1.99). Con λ = 1000: pendiente ≈ 1.5 en λΔt = 3–25 (reducción de orden).',
      'Δt máx: 0.1 en Burgers (N = 32) con las tres discretizaciones de Legendre, y 0.05 en KdV (N = 64).',
      'Ranking: segundo en calor a 10⁻⁴ (1.1 veces CN/RK3). No alcanza 10⁻⁹ en ningún problema.',
    ],
    verdict: ['out', 'Detrás de CN/RK3 en todo el ranking y de orden menor que ARS(4,4,3)'],
    qa: [
      ['¿Qué significa que ARS(2,2,2) baje a 1.5 con λ = 1000?', 'Es reducción de orden: con λΔt ≳ 1 (los ajustes usan λΔt = 3–25) manda el orden de etapa, la precisión de las etapas internas, y no el orden clásico. También la sufren ARS(4,4,3), ARK4(3)6L, SDC, ETDRK4 y Radau-5.'],
    ],
    see: ['orden', 'cauchy', 'embudo'],
  },

  ars443: {
    name: 'ARS(4,4,3)',
    full: 'IMEX Runge–Kutta de Ascher–Ruuth–Spiteri: 4 etapas implícitas, orden 3',
    family: 'IMEX Runge–Kutta',
    idea: 'Par IMEX-RK de orden 3 con cuatro etapas implícitas de diagonal 1/2. Es estable con pasos grandes en Burgers, KdV y Allen–Cahn.',
    formula: [
      'S_i=s_n+\\Delta t\\sum_{j<i}\\hat a_{ij}\\,N(S_j)+\\Delta t\\sum_{j\\le i}a_{ij}\\,L S_j',
      's_{n+1}=s_n+\\Delta t\\sum_j b_j\\big(N(S_j)+L S_j\\big)',
      'a_{ii}=\\tfrac12,\\quad 5\\ \\text{etapas, la primera explícita}',
      'b_j=a_{5j}\\ \\text{también para }N\\quad(\\text{variante; ARS usa }\\hat b_j=\\hat a_{5j})',
    ],
    props: [
      ['Orden', '3 (medido 3.0 sin rigidez)'],
      ['Estabilidad', 'Parte implícita SDIRK rígidamente precisa, L-estable (clásico)'],
      ['Costo por paso', '4 resoluciones con la LU de $I-\\tfrac12\\Delta t\\,L$ + 5 evaluaciones de N (4 en el original)'],
      ['Parte lineal L', 'Implícita por etapas (SDIRK)'],
    ],
    measured: [
      'Orden 3.0 en Cauchy sin rigidez y 2.97 en la capa de Burgers. Con λ = 1000: pendiente ≈ 1.7 en λΔt = 3–25 (reducción de orden).',
      'KdV a error igual (N = 128): primero a 10⁻⁴ (81 ms, 13 % por delante), pero no alcanza 10⁻⁶.',
      'Animaciones: Burgers Δt = 10⁻², error 1.4·10⁻⁶. KdV Δt = 10⁻², 2.0·10⁻⁵. Allen–Cahn Δt = 0.2, 7.7·10⁻⁶.',
    ],
    verdict: ['core', 'Colocación o Galerkin con difusión o reacción'],
    qa: [
      ['¿Por qué ARS(4,4,3) está en el núcleo si pierde orden con λ = 1000?', 'Porque en la capa de Burgers conserva el orden 3 (2.97) y es estable con pasos grandes en Burgers, KdV y Allen–Cahn. La reducción aparece en el problema de Cauchy rígido con forzante.'],
    ],
    see: ['kdveq', 'a2', 'a3', 'eleccion'],
  },

  ark46: {
    name: 'ARK4(3)6L',
    full: 'Runge–Kutta aditivo ARK4(3)6L[2]SA de Kennedy–Carpenter',
    family: 'IMEX Runge–Kutta',
    idea: 'Par IMEX-RK de orden 4: ERK para N y ESDIRK de diagonal 1/4 para L, con seis etapas. Conserva el orden 4 en la capa de Burgers (3.92), igual que SBDF4 y ETDRK4.',
    formula: [
      'S_i=s_n+\\Delta t\\sum_{j<i}\\hat a_{ij}\\,N(S_j)+\\Delta t\\sum_{j\\le i}a_{ij}\\,L S_j',
      's_{n+1}=s_n+\\Delta t\\sum_j b_j\\big(N(S_j)+L S_j\\big)',
      'a_{ii}=\\tfrac14,\\quad c=\\big(0,\\tfrac12,\\tfrac{83}{250},\\tfrac{31}{50},\\tfrac{17}{20},1\\big),\\quad b_j=a_{6j}',
    ],
    props: [
      ['Orden', '4. El 3 del nombre es un embebido para paso adaptativo, no usado (clásico)'],
      ['Estabilidad', 'ESDIRK L-estable y rígidamente preciso ($a_{6j}=b_j$)'],
      ['Costo por paso', '5 resoluciones con la LU de $I-\\tfrac14\\Delta t\\,L$ + 6 evaluaciones de N'],
      ['Coeficientes', 'Fracciones exactas del Apéndice D de NASA/TM-2001-211038'],
    ],
    measured: [
      'Orden 4.0 sin rigidez, 4.1 en Allen–Cahn (ε = 10⁻³) con las seis discretizaciones y 3.92 en la capa de Burgers. Con λ = 1000: pendiente ≈ 2.1 en λΔt = 3–25.',
      'Capa de Burgers con 100 pasos: error 3.8·10⁻⁸, el menor de todos (ETDRK4: 4.8·10⁻⁸).',
      'KdV a error igual: 50 ms a 10⁻³ (segundo, tras ETDRK4) y 421 ms a 10⁻⁶ (ETDRK4: 202 ms).',
      'Animaciones con Δt = 10⁻²: Burgers con error 2.7·10⁻⁸ y KdV con 5.3·10⁻⁵.',
    ],
    verdict: ['core', 'Orden 4 que se conserva en la capa de Burgers, a costo de 5 resoluciones'],
    qa: [
      ['¿Cómo se validó la transcripción del tableau?', 'Las sumas de filas coinciden con c hasta 10⁻²⁶, Σbᵢ = 1, la última fila implícita es igual a b y el orden observado es 4.0. Es el único miembro de la familia que implementamos.'],
    ],
    see: ['stnl', 'kdveq', 'a2'],
  },

  ifrk4: {
    name: 'IFRK4',
    full: 'Runge–Kutta 4 con factor integrante',
    family: 'Exponencial',
    idea: 'Cambio de variable con $e^{-tL}$ y RK4 sobre la nueva variable. La parte lineal se integra de forma exacta y solo la no lineal limita el paso.',
    formula: [
      'v=e^{-tL}s\\ \\Rightarrow\\ v\'=e^{-tL}N\\big(e^{tL}v\\big)\\quad\\text{(RK4 sobre }v\\text{)}',
      's_{n+1}=e^{\\Delta tL}s_n+\\tfrac{\\Delta t}{6}\\big(e^{\\Delta tL}k_1+2e^{\\Delta tL/2}(k_2+k_3)+k_4\\big)',
    ],
    props: [
      ['Orden', '4 (medido 4.0 en las EDP)'],
      ['Estabilidad', 'Parte lineal exacta: L no limita el paso, lo limita N'],
      ['Costo por paso', 'L diagonal: O(N). L densa: productos matriz-vector densos'],
      ['Pre-cálculo', '$e^{\\Delta tL}$ y $e^{\\Delta tL/2}$: casi gratis en Fourier, O(N³) con L densa'],
    ],
    measured: [
      'Exacto en problemas lineales homogéneos (calor, advección periódica, oscilador): solo redondeo.',
      'Con λ = 1000 no explota, pero su error es 13 con 10 pasos y solo baja a 1.1·10⁻² con 640. En la capa de Burgers baja a orden 2.97: la única reducción real.',
      'Ranking a 10⁻⁹: primero en 5 de 7 problemas, pero por solo 1–12 % (dentro del ruido); IFRK4 o ETDRK4 es 1.º o 2.º en los 7.',
      'Burgers estacionaria, colocación N = 32: Δt máx ≥ 1.0 (tope de la malla), unas 1000 veces el de RK4.',
    ],
    verdict: ['core', 'Fourier, más simple que ETDRK4; pierde orden en la capa de Burgers y con forzante rígida'],
    qa: [
      ['¿Por qué IFRK4 falla con λ = 1000 si integra L exactamente?', 'Con g = g(t), IFRK4 equivale a aplicar Simpson a $\\int e^{(t_{n+1}-\\tau)L}g\\,d\\tau$, cuyo integrando vive en una capa de ancho 1/λ. Con λΔt = 200 da Δt·g/6 en vez del valor correcto: el error medido es 13. Es el defecto conocido de los factores integrantes.'],
      ['¿Qué lo distingue de ETDRK4?', 'Ambos integran L exactamente. IFRK4 solo necesita exponenciales; ETDRK4 integra N con las funciones φₖ, más caras (en nuestro código ambos hacen el mismo pre-cálculo). ETDRK4 conserva el orden 4 en la capa de Burgers y fue más preciso en KdV (N = 64: 1.9·10⁻¹⁰ frente a 5.2·10⁻¹⁰).'],
    ],
    see: ['ranking', 'a3', 'a4', 'costo'],
  },

  etdrk4: {
    name: 'ETDRK4',
    full: 'Diferencias exponenciales en el tiempo con RK4 (Cox–Matthews)',
    family: 'Exponencial',
    idea: 'Integra $L$ de forma exacta y la parte no lineal con las funciones $\\varphi_k(\\Delta t L)$. Casi gratis si $L$ es diagonal, caro si es densa.',
    formula: [
      'a=e^{\\Delta tL/2}s_n+\\tfrac{\\Delta t}{2}\\varphi_1\\big(\\tfrac{\\Delta t}{2}L\\big)N_n,\\quad b:\\ N_n\\to N_a',
      'c=e^{\\Delta tL/2}a+\\tfrac{\\Delta t}{2}\\varphi_1\\big(\\tfrac{\\Delta t}{2}L\\big)\\big(2N_b-N_n\\big)',
      's_{n+1}=e^{\\Delta tL}s_n+\\Delta t\\big[f_1N_n+2f_2(N_a+N_b)+f_3N_c\\big]',
      'f_1=\\varphi_1-3\\varphi_2+4\\varphi_3,\\quad f_2=\\varphi_2-2\\varphi_3,\\quad f_3=4\\varphi_3-\\varphi_2',
    ],
    props: [
      ['Orden', '4 (medido 4.0 en las EDP y en la capa de Burgers)'],
      ['Estabilidad', 'Exacto en la parte lineal: L no limita el paso'],
      ['Costo por paso', 'L diagonal: O(N). L densa: O(N²), 10 productos matriz-vector densos por paso (RK4: 4). Destruye la banda'],
      ['Pre-cálculo', 'φₖ: contorno si L es diagonal, expm de una matriz bloque 4N×4N si no'],
    ],
    measured: [
      'Pre-cálculo de φₖ con L densa: 0.2 s en N = 64 y 23–61 s en N = 256. En Fourier: 2 ms (N = 256).',
      'Orden 4.0 en las EDP y en la capa de Burgers. Con λ = 1000: 2.1 en el extremo rígido (ajuste 2.8), compatible con su orden rígido reducido (Hochbruck–Ostermann 2005).',
      'Burgers estacionaria: no se inestabilizó hasta Δt = 1, tope de la malla (0.79 en colocación N = 16).',
      'KdV a igual error (N = 128): primero claro a 10⁻⁵ (93 frente a 187 ms); a 10⁻³ y 10⁻⁶ por ≤ 8 % (una medición); segundo a 10⁻⁴.',
      'Animaciones: Burgers Δt = 10⁻², error 3.4·10⁻⁸. Allen–Cahn Δt = 0.2, 2.4·10⁻⁸. KdV Δt = 10⁻², 1.4·10⁻⁴.',
    ],
    verdict: ['core', 'Fourier, y Legendre con N ≲ 100 y Δt constante'],
    qa: [
      ['¿Por qué no usar el contorno de Kassam–Trefethen con matrices densas?', 'Con espectro grande el contorno circular es delicado. La exponencial de una matriz bloque da E, φ₁, φ₂ y φ₃ de una vez, a costo O(N³), que se paga una sola vez si Δt es constante.'],
      ['¿Hasta qué N conviene ETDRK4 con Legendre?', 'Hasta N ≈ 100 (criterio nuestro): el pre-cálculo cuesta 0.2 s en N = 64, 2 s en N = 128 y 23–61 s en N = 256; en N ≥ 512 no se intentó.'],
    ],
    see: ['costo', 'kdveq', 'ranking', 'a3'],
  },

  gauss2: {
    name: 'Gauss-2',
    full: 'Runge–Kutta implícito de Gauss–Legendre de dos etapas',
    family: 'Implícito',
    idea: 'RK totalmente implícito de orden 4 con solo dos etapas. Acopla las etapas en un sistema 2N×2N, que aquí se aplicó solo a problemas lineales.',
    formula: [
      '\\big(I_s\\otimes I-\\Delta t\\,A_{\\mathrm{RK}}\\otimes L\\big)\\,Y=\\mathbf 1\\otimes s_n+\\Delta t\\,(A_{\\mathrm{RK}}\\otimes I)\\,G',
      's_{n+1}=s_n+\\Delta t\\sum_j b_j\\big(L Y_j+g(t_n+c_j\\Delta t)\\big)',
      'c_{1,2}=\\tfrac12\\mp\\tfrac{\\sqrt3}{6},\\quad b=\\big(\\tfrac12,\\tfrac12\\big),\\quad s\'=Ls+g(t)',
    ],
    props: [
      ['Orden', '2s = 4 (medido 4.0)'],
      ['Estabilidad', 'A-estable, no L-estable (clásico)'],
      ['Costo por paso', 'Sistema acoplado 2N×2N, factorizado una vez si Δt es constante'],
      ['Alcance', 'Solo problemas lineales $s\'=Ls+g(t)$ en este trabajo'],
    ],
    measured: [
      'Orden 4.0 en los tres lineales de Cauchy; con λ = 1000 sigue en 4.0 si λΔt ≤ 50, pero baja a 2.8 con λΔt = 100–200 y el error es unas 10³ veces el de λ = 1.',
      'Orden 4.0 en calor, advección con entrada y advección periódica (Fourier). No se aplicó a Burgers, Allen–Cahn ni KdV.',
      'Ranking: primero en calor a 10⁻⁷ (colocación, 3 ms) y segundo en advección a 10⁻⁷ (9 ms, empatado con ETDRK4).',
    ],
    concl: [
      'Rápido y preciso en lineales pequeños: con Radau-5, 1.º en 3 de los 6 casos lineales (N = 16) y entre los 3 primeros en los 6.',
      'Solo lineales aquí; su sistema 2N×2N lo encarece a N grande (no medido) y con λΔt = 100–200 baja a orden 2.8.',
    ],
    verdict: ['cond', 'Problemas lineales con tolerancia baja: sistema acoplado 2N×2N'],
    qa: [
      ['¿Por qué Gauss y Radau no se usaron en los problemas no lineales?', 'Con no linealidad las etapas forman un sistema no lineal acoplado de tamaño sN que exige Newton en cada paso. Solo implementamos el caso lineal, donde ese sistema se factoriza una vez.'],
    ],
    see: ['ranking', 'cauchy', 'eleccion'],
  },

  radau5: {
    name: 'Radau-5',
    full: 'Runge–Kutta implícito Radau IIA de tres etapas',
    family: 'Implícito',
    idea: 'RK totalmente implícito de orden 5 con tres etapas, A-estable y L-estable. Muy preciso en problemas lineales, con un sistema acoplado 3N×3N.',
    formula: [
      '\\big(I_s\\otimes I-\\Delta t\\,A_{\\mathrm{RK}}\\otimes L\\big)\\,Y=\\mathbf 1\\otimes s_n+\\Delta t\\,(A_{\\mathrm{RK}}\\otimes I)\\,G',
      's_{n+1}=s_n+\\Delta t\\sum_j b_j\\big(L Y_j+g(t_n+c_j\\Delta t)\\big)',
      'c=\\big(\\tfrac{4-\\sqrt6}{10},\\tfrac{4+\\sqrt6}{10},1\\big),\\quad b_j=a_{3j},\\quad s\'=Ls+g(t)',
    ],
    props: [
      ['Orden', '2s − 1 = 5 (medido 5.0)'],
      ['Estabilidad', 'A-estable y L-estable, rígidamente preciso (clásico)'],
      ['Costo por paso', 'Sistema acoplado 3N×3N, factorizado una vez si Δt es constante'],
      ['Alcance', 'Solo problemas lineales: calor, advección con entrada y advección periódica (Fourier)'],
    ],
    measured: [
      'Orden 5.0 en Cauchy sin rigidez, en calor y en advección (con entrada y periódica). Con λ = 1000: pendiente ≈ 3.2 en λΔt = 3–25.',
      'Ranking: primero en advección con entrada a 10⁻⁷ y a 10⁻⁹ (colocación, 5 y 11 ms).',
      'Calor (Galerkin N = 16, T = 0.2): 1.06·10⁻¹¹ con 64 pasos en 16 ms; el espacio-tiempo llega al piso en 2 ms.',
    ],
    concl: [
      'El más preciso con rigidez: con λ = 1000, error 3.2·10⁻⁸ ya con 10 pasos (pendiente 3.2); 1.º en advección a 10⁻⁷ y 10⁻⁹ (N = 16).',
      'Solo lineales aquí; su sistema 3N×3N lo encarece a N grande (no medido); en no lineales exigiría Newton.',
    ],
    verdict: ['cond', 'Problemas lineales con tolerancia baja: sistema acoplado 3N×3N'],
    qa: [
      ['Si Radau-5 es L-estable, ¿por qué pierde orden con λ = 1000?', 'Porque su orden de etapa es 3, menor que su orden clásico 5 (clásico). Con λΔt grande manda el orden de etapa, y medimos una pendiente de 3.2 en λΔt = 3–25. La L-estabilidad garantiza estabilidad, no precisión en el régimen rígido.'],
    ],
    see: ['ranking', 'orden', 'cauchy'],
  },

  sdc: {
    name: 'SDC',
    full: 'Corrección diferida espectral IMEX',
    family: 'Alto orden',
    idea: 'K barridos de Euler IMEX sobre M nodos de Lobatto, partiendo de la solución constante. Cada barrido sube un orden, hasta 2M − 2.',
    formula: [
      'S^{k+1}_{m+1}=S^{k+1}_m+\\Delta t_m\\big[L\\big(S^{k+1}_{m+1}-S^{k}_{m+1}\\big)+N(S^{k+1}_m)-N(S^{k}_m)\\big]',
      '\\qquad+\\textstyle\\int_{t_m}^{t_{m+1}}F(S^k)\\,dt,\\qquad F=Ls+N(s)',
      'M=4\\ \\text{nodos de Lobatto por paso},\\quad K\\ \\text{barridos}',
    ],
    props: [
      ['Orden', 'Uno más por barrido, hasta 2M − 2 = 6 con M = 4'],
      ['Estabilidad', 'Depende del barrido. L implícita y N explícita en cada subpaso'],
      ['Costo por paso', 'K(M − 1) resoluciones, con M − 1 = 3 LU distintas'],
      ['Configuración', 'M = 4 y K = 4 en las pruebas (orden esperado ≈ 4)'],
    ],
    measured: [
      'Cauchy con K = 4: 3.9–4.0 en los lineales sin rigidez y 3.3 en el no lineal (preasintótico); sin orden definido con λ = 1000 (ajuste 1.6).',
      'Calor (Galerkin N = 16, T = 0.2): mejor error 4.4·10⁻¹¹ con 128 pasos en 122 ms; Radau-5 llega a 1.06·10⁻¹¹ en 16 ms.',
      'Solo se probó en EDO y en calor: no en EDP no lineales.',
    ],
    concl: [
      'Orden ≈ 4 con K = 4 sin rigidez (3.95 y 4.02), pero sin orden definido con λ = 1000 (ajuste 1.6).',
      'En el único caso EDP (calor, N = 16) fue el más lento de los que bajan de 10⁻¹⁰: 122 ms, frente a 16 de Radau-5, 6 de ETDRK4 y 2 del espacio-tiempo.',
      'Su atractivo, orden alto repitiendo Euler IMEX, no se tradujo aquí en ventaja medida; queda sin probar en problemas no lineales.',
    ],
    verdict: ['cond', 'Sin ventaja medida: en calor Radau-5 llega más abajo y 8 veces antes; pierde orden con rigidez'],
    qa: [
      ['¿Qué ventaja tiene SDC sobre un RK de alto orden?', 'Llega a orden alto repitiendo un integrador simple, Euler IMEX, sobre nodos de Lobatto: cada barrido sube un orden. El precio es K(M − 1) resoluciones por paso y, como los RK, pierde orden con rigidez (sin orden definido con λ = 1000; ajuste 1.6).'],
    ],
    see: ['st', 'orden', 'cauchy'],
  },

  st: {
    name: 'Espacio-tiempo',
    full: 'Colocación de Chebyshev en el tiempo: un único sistema en (x, t)',
    family: 'Alto orden',
    idea: 'Sin pasos: colocación de Chebyshev en $[0,T]$, un único sistema global con la condición inicial como primera fila.',
    formula: [
      '\\big(D_t\\otimes I-I\\otimes L\\big)\\,Y=F,\\qquad Y=\\big(s(t_0),\\dots,s(t_{N_t})\\big)',
      '\\text{primera fila de bloques: } s(t_0)=s_0',
      '\\text{no lineal: }\\big(D_t\\otimes I-I\\otimes L\\big)\\,Y=G(Y)\\ \\text{con Newton}',
    ],
    props: [
      ['Orden', 'Espectral en $N_t$: con solución suave el error cae exponencialmente'],
      ['Estabilidad', 'No hay paso: resolución global en $[0,T]$'],
      ['Costo', 'Sistema denso de tamaño $(N_t+1)\\,n$: costo $O((N_t n)^3)$'],
      ['No lineal', 'Newton: parte lineal exacta, ∂N/∂s por diferencias finitas; 4–6 iteraciones'],
    ],
    measured: [
      'Prothero–Robinson (λ = 1, T = 2): 3.7·10⁻⁴ con $N_t=4$ y 2·10⁻¹⁶ con $N_t=16$.',
      'Calor (Galerkin N = 16, T = 0.2): piso espacial 1.0·10⁻¹¹ con $N_t=12$ en 2 ms; Radau-5, 64 pasos y 16 ms; ETDRK4 (exacto aquí), 6 ms.',
      'Newton global (colocación N = 16; Burgers ν = 0.1, Allen–Cahn ε = 0.01): 4 y 5–6 iteraciones; piso espacial (1.1·10⁻¹¹ y 1.5·10⁻¹¹) con $N_t=8$ y 12.',
      'No medido: tiempos del caso no lineal, N > 16, T > 1, KdV ni la capa de Burgers.',
    ],
    concl: [
      'Converge espectralmente en $N_t$, sin Δt que limitar: con $N_t\\approx8$–12 el error temporal queda bajo el espacial, en lineal y no lineal.',
      'En el único caso cronometrado (calor, N = 16) fue el más rápido en llegar al piso (comparación cualitativa: sistema 195×195, Python).',
      'Límite: sistema denso de tamaño $(N_t+1)n$, costo $O((N_t n)^3)$ por resolución e iteración de Newton; N grande o T largo exigirían ventanas temporales (no probadas).',
    ],
    verdict: ['cond', 'Problemas pequeños y ventanas cortas: piso espacial con $N_t=8$–12; sistema denso $O((N_t n)^3)$'],
    qa: [
      ['¿Por qué no usar espacio-tiempo siempre, si converge espectralmente?', 'Porque el sistema global es denso y su costo crece como (Nₜn)³: sirve para problemas pequeños y ventanas cortas.'],
      ['¿Cómo entra la condición inicial?', 'Como la primera fila de bloques del sistema: la ecuación de colocación en t = 0 se sustituye por s(0) = s₀. En el caso no lineal el mismo sistema se resuelve con Newton.'],
    ],
    see: ['st', 'stnl'],
  },
}
