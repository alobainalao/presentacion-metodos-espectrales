# Narración de la presentación

## title
Buenos días. Voy a presentar el proyecto Integración temporal para métodos espectrales en una dimensión. La idea es sencilla. Primero discretizamos en espacio con un método espectral, y eso convierte la ecuación en derivadas parciales en un sistema de ecuaciones ordinarias. Después avanzamos ese sistema en el tiempo con un integrador. A esto se le llama método de líneas.

Comparamos 17 esquemas temporales, 7 discretizaciones espaciales y 5 ecuaciones de evolución, además de un problema estacionario. Todo el código pasa 22 de 22 comprobaciones automáticas.

## ruta
La pregunta central es esta. Si discretizamos en espacio con un método espectral y avanzamos en tiempo con un esquema de paso finito, ¿qué parejas conservan la convergencia exponencial a un costo razonable?

La fórmula resume el camino. Partimos de u sub t igual a una parte lineal más una parte no lineal. Al discretizar en espacio obtenemos un sistema de dimensión N, la derivada de s igual a A por s más g. Y el integrador temporal nos lleva de un paso al siguiente. La matriz A que produce el método espacial es la que el integrador tiene que soportar, así que las dos decisiones no son independientes.

La exposición tiene tres partes. Primero la teoría, que es la más larga. La norma y el orden, las ecuaciones, los métodos espaciales y temporales, y la rigidez y la estabilidad. Después los experimentos. Y al final las conclusiones, qué combinaciones funcionan, cuáles fallan y por qué.

## normas
Empiezo por la herramienta con la que medimos todo, la norma. Una norma le asigna a cada función un tamaño, y cumple tres reglas. Solo el cero tiene tamaño cero, multiplicar por un escalar multiplica el tamaño, y se cumple la desigualdad triangular.

Decir que un método converge significa que la norma del error tiende a cero, y eso depende de qué norma elijamos. En dimensión infinita las normas no son equivalentes. Que el error L dos sea pequeño no garantiza que el error máximo lo sea, ni que las derivadas estén controladas. Elegir la norma es elegir la pregunta.

Usamos tres. L dos, el error medio, es nuestra métrica principal. L infinito mide el peor error puntual. Y H uno también controla la derivada.

La norma hace tres trabajos en este proyecto. La desigualdad triangular permite separar el error espacial del temporal. La desigualdad inversa dice que derivar un polinomio de grado N puede multiplicar su norma por N al cuadrado, así que la segunda derivada escala como N a la cuarta, y de ahí nace la rigidez. Y la estabilidad se define como acotar las potencias del operador de un paso en esa norma. Tau, Chebyshev y la advección dan matrices no normales, así que el espectro no basta; por eso el límite de RK4 en el calor también lo comprobamos por simulación.

## ordendef
Con la norma definimos el orden. Un método tiene orden p si el error, medido en la norma, se acota por una constante por h a la p, donde h es el paso de tiempo, o uno sobre N en espacio. En la práctica medimos el orden observado, que es la pendiente del error contra el paso en escala logarítmica.

En espacio hay una diferencia importante. En diferencias y elementos finitos el orden lo fija el método: el número de puntos de la fórmula o el grado del elemento. Por más suave que sea la solución, el error no baja más rápido que h a la p. Las que usamos aquí como referencia, diferencias de segundo orden y elementos lineales, dan N a la menos dos. Un método espectral, en cambio, converge como N a la menos s si la solución tiene s derivadas, y exponencialmente si es analítica. Su orden crece con la suavidad.

En tiempo, un esquema de orden p comete un error local de orden p más uno en cada paso, y un error global de orden p. Consistencia más estabilidad implica convergencia: con N fijo es el teorema de Dahlquist, y si N crece a la vez, el de Lax y Richtmyer, que pide estabilidad uniforme en N.

Por la desigualdad triangular, el error total se separa en espacial más temporal. En nuestros problemas de prueba de Legendre, con solución analítica, N alrededor de 16 ya da un error espacial de diez a la menos once. Entonces el error temporal es el que decide, y necesitamos esquemas de orden tres o cuatro, o pasos muy pequeños.

## ecs
Estas son las ecuaciones que resolvemos, y cada una pone a prueba algo distinto.

La ecuación de Poisson, menos u segunda igual a f, es el problema estacionario. Sirve para medir la convergencia espectral y el condicionamiento sin que intervenga el tiempo. La ecuación del calor es difusión pura. Con Legendre su operador escala como N a la cuarta, así que es la prueba más directa de la rigidez. La advección es un operador de primer orden, con rigidez de N al cuadrado y eigenvalores cerca del eje imaginario. La probamos con una frontera de entrada en Legendre, y periódica en Fourier.

Burgers viscosa junta la difusión rígida con una no linealidad convectiva, y con viscosidad pequeña forma un frente empinado. Allen-Cahn es de reacción-difusión, con una reacción no lineal que forma interfaces. KdV es dispersiva. La tercera derivada en Fourier da eigenvalores puramente imaginarios, de tamaño N al cubo.

Y los problemas de Cauchy son ecuaciones ordinarias con solución exacta, que usamos para medir el orden de cada esquema, incluido un problema rígido. Varias ecuaciones tienen solución manufacturada, es decir, agregamos un término fuente para conocer la solución exacta.

## esp
En espacio usamos tres formas de imponer la ecuación, cada una con dos familias de polinomios, Legendre y Chebyshev.

Galerkin exige que el residuo sea ortogonal a las funciones de prueba. Con la base de Shen, que ya cumple las condiciones de frontera, las matrices son banda. Tau trabaja con los coeficientes de la expansión, impone el residuo en los primeros modos y usa las últimas filas para la frontera. Colocación exige la ecuación en los nodos de Gauss-Lobatto. Tau y colocación dan matrices densas. Para problemas periódicos usamos Fourier, donde las derivadas son diagonales.

La columna clave es la rigidez del operador de difusión con N igual a 32, comparada con colocación en Legendre. Galerkin y colocación son parecidos. Tau es unas cuatro veces más rígido, y Chebyshev tau unas once veces. Esto no cambia la precisión, pero sí el paso máximo de un esquema explícito.

Como referencia, comparamos además con diferencias finitas y elementos finitos de segundo orden.

## temp
Para el tiempo comparamos diecisiete esquemas, más la colocación espacio-tiempo, agrupados en familias según cómo tratan la parte lineal rígida L.

Los explícitos, RK4, SSP-RK3 y los Adams-Bashforth, lo evalúan todo en el paso actual. Son baratos, pero su región de estabilidad es acotada, así que el paso queda limitado por el radio espectral.

Los IMEX multipaso, Crank-Nicolson con Adams-Bashforth y los SBDF de orden dos a cuatro, tratan L de forma implícita y extrapolan la parte no lineal. Cuestan un sistema lineal por paso, con una matriz que se factoriza una sola vez. Los IMEX de tipo Runge-Kutta hacen lo mismo por etapas. Aquí están CN/RK3, los ARS y ARK4(3)6L.

Los exponenciales, IFRK4 y ETDRK4, integran L de forma exacta con la exponencial de la matriz, y son casi gratuitos cuando L es diagonal, como en Fourier.

Y los implícitos y de alto orden, Gauss-2, Radau-5, la corrección diferida y el espacio-tiempo, son muy precisos. En problemas lineales pequeños resultaron competitivos, pero su sistema acoplado los encarece cuando N crece.

## conv
Veamos de dónde sale la precisión espectral. Resolvemos la ecuación de Poisson y graficamos el error contra N en ejes logarítmicos.

Los métodos espectrales caen casi en vertical y llegan al redondeo, cerca de diez a la menos trece, con N igual a 24. Las diferencias finitas de segundo orden y los elementos lineales bajan con pendiente menos dos, y con N igual a 256 todavía están entre uno y medio y tres por diez a la menos cuatro.

Si cambiamos a regularidad finita, con este botón, ponemos una singularidad interior, y los métodos espectrales se vuelven algebraicos. La pendiente medida, entre menos 1.3 y menos 1.7, no es la del método: la limita la cuadratura de la carga, que es singular. Con la carga integrada exactamente, Galerkin baja como N a la menos tres, lo que predice la teoría. La convergencia espectral es condicional a la suavidad de la solución.

## rigidez
Esa precisión tiene un precio. Al discretizar en espacio obtenemos el sistema la derivada de s igual a A por s más g. Este es el método de líneas.

Un sistema es rígido cuando mezcla escalas de tiempo muy distintas. Tiene modos rapidísimos junto a los modos lentos que nos interesan. La escala rápida la mide el radio espectral, ro de A, el módulo del eigenvalor más grande. Un esquema explícito solo es estable si delta t por ro de A es menor que una constante del esquema. Así que si ro de A crece como N a la q, el paso tiene que encogerse como N a la menos q.

La gráfica muestra ro de A contra N en escala logarítmica, donde la pendiente es el exponente. En difusión la pendiente medida es casi cuatro, el N a la cuarta de la desigualdad inversa. En advección es casi dos. Y con Fourier medimos uno, dos y tres para la primera, la segunda y la tercera derivada.

La consecuencia es fuerte. Con Legendre o Chebyshev y un explícito en difusión, duplicar N obliga a dividir el paso entre dieciséis. Por eso la parte rígida hay que tratarla de forma implícita o exacta.

## espectros
Ahora miramos todos los eigenvalores, no solo el más grande. Aquí está la difusión con condiciones de Dirichlet y N igual a 32, ordenada por módulo.

Todos son reales y negativos, como debe ser en difusión. Pero solo los primeros, aproximadamente dos N sobre pi, aproximan a los exactos. Los demás no convergen, y son justamente esos modos no físicos los que fijan la rigidez.

Tau usa el mismo espacio que Galerkin, pero impone la ecuación de otra forma, y en difusión eso lo hace unas 3.5 veces más rígido que Galerkin y unas cuatro veces más que colocación. En advección pasa lo contrario: tau es unas tres veces menos rígido. Aun así, no aparecen eigenvalores con parte real positiva. La desventaja de tau es de constante, no de signo. Tau no es inestable, es más rígido en difusión.

## estab
Esta es la herramienta central de la teoría, la región de estabilidad. Tomamos la ecuación modelo, y prima igual a lambda por y. Un esquema aplicado a esta ecuación multiplica la solución en cada paso por un factor R de z, donde z es delta t por lambda. La región de estabilidad es el conjunto de valores de z donde el módulo de R es menor o igual a uno. Si es mayor que uno, el error crece en cada paso y la solución explota.

Para un sistema, la regla es simple. El esquema es estable si todos los puntos delta t por lambda, con lambda cada eigenvalor de la matriz, caen dentro de la región.

En el explorador, la zona sombreada es la región del esquema elegido, y los puntos son los eigenvalores multiplicados por delta t. Al aumentar delta t, los puntos se alejan del origen. El paso máximo es el valor en que el primer punto toca la frontera.

Fíjense en RK4. Su región es acotada. Sobre el eje real llega hasta menos 2.785, y sobre el eje imaginario hasta 2.83. Por eso, si ro de A crece como N a la cuarta, su paso tiene que encogerse igual.

Se puede ver en vivo con tau y RK4 en difusión. Al subir delta t, tau sale de la región antes que colocación.

Todo lo que sigue se reduce a una pregunta. ¿Caen los delta t por lambda dentro de la región?

## familias
¿Por qué los IMEX y los exponenciales permiten pasos grandes? Basta mirar el prototipo de primer orden de cada familia aplicado a la ecuación modelo.

El explícito multiplica la solución por uno más z, y su región es acotada, así que el paso queda limitado por ro de L. El IMEX multiplica por uno sobre uno menos z, cuyo módulo es menor o igual a uno en todo el semiplano izquierdo, y la difusión deja de limitar el paso. En los de orden más alto, como BDF3 y BDF4, la región es un sector amplio pero no todo el semiplano, y eso lo veremos fallar en KdV. El exponencial multiplica por e a la z, que es la solución exacta, así que L no impone ningún límite. Su costo es precalcular la exponencial y las funciones fi, casi gratis si L es diagonal.

Con esto termina la teoría. Veamos cómo la pusimos a prueba.

## exp
Con estas ecuaciones, métodos y esquemas hicimos experimentos dirigidos. No es un factorial completo: cada experimento combina lo necesario para responder una pregunta. Medimos el orden observado. El paso máximo estable, calculado con los eigenvalores y, para RK4, comprobado por simulación. El tiempo de cómputo hasta alcanzar una tolerancia. Y si la corrida es estable o explota.

Todo es reproducible. Hay 22 comprobaciones automáticas, y todas pasan. Por ejemplo, el límite de estabilidad de RK4 en el calor coincide con la simulación. Con 0.95 veces el paso crítico la solución decae, y con 1.05 explota.

Veamos los resultados más importantes.

## dtmax
El primer resultado confirma la rigidez. La gráfica muestra el paso máximo de RK4 contra N. Las pendientes medidas son menos 3.92 en difusión y menos 1.93 en advección. Es justo el N a la menos cuatro y el N a la menos dos que predijo el radio espectral. Con N igual a 64 en difusión, RK4 necesita pasos de unos seis por diez a la menos seis, algo inviable para tiempos largos.

Las barras muestran qué pasa al cambiar de familia, en Burgers con viscosidad 0.1 y N igual a 32. Cada barra dice cuántas veces mayor que el de RK4 es el paso estable. Los IMEX de orden dos dan de 63 a casi 400 veces, y ETDRK4 al menos 794, porque llegó al tope de la búsqueda. SBDF3 da 68 veces y SBDF4 22. Y el cociente crece con N.

Esto es lo que predijo la teoría de las familias. Los IMEX y los exponenciales eliminan la restricción de la parte lineal rígida. El paso ya no lo fija la difusión, sino la convección o la precisión que pedimos.

## a1
Ahora las combinaciones. Empiezo por una mala, tau con RK4. Es la ecuación del calor con un pulso gaussiano y N igual a 32. La curva gris es la referencia, y cada panel se marca en rojo si la corrida explota.

La clave es comparar colocación y tau con el mismo esquema, RK4, y el mismo paso, cinco por diez a la menos cinco. Para colocación ese paso es la mitad del máximo permitido. Para tau es el doble, porque en difusión tau es unas cuatro veces más rígido. El resultado es el que predice la región de estabilidad. Colocación es estable, con un error de diez a la menos catorce. Tau explota en once pasos.

Misma ecuación, mismo número de modos, mismo integrador. Solo cambia la discretización espacial, y con ella los eigenvalores.

Los otros paneles muestran la salida. Con un paso cuatro veces mayor, RK4 explota incluso con colocación. En cambio SBDF2 y ETDRK4 aguantan ese paso sin problema.

Ojo, esto no significa que tau sea un mal método. Con un integrador implícito o exponencial, su rigidez extra deja de importar. El problema es la pareja.

## a3
El segundo ejemplo muestra que también importa la forma de la región. Es KdV con Fourier y N igual a 128, con dos solitones de distinta altura que se cruzan. La tercera derivada produce eigenvalores puramente imaginarios, de módulo cercano a mil.

Con delta t igual a diez a la menos dos explotan tres esquemas. RK4, porque su región solo cubre el eje imaginario hasta 2.83, y aquí delta t por lambda llega a diez. SBDF4, porque BDF4 es inestable en el tramo del eje imaginario cercano al origen, donde caen los modos de número de onda bajo, que crecen un poco en cada paso hasta explotar. Y AB3, porque su región solo cubre el eje imaginario hasta 0.72. SBDF3 tampoco funcionó con ningún paso probado. RK4 sí funciona con un paso cinco veces menor.

En cambio IFRK4 y ETDRK4 siguen el cruce con el mismo paso, porque integran la parte lineal de forma exacta. También lo siguen ARS(4,4,3) y ARK4(3)6L, cuya parte implícita contiene todo el eje imaginario.

El mensaje es que en problemas dispersivos la región tiene que contener el eje imaginario.

## parejas
Cada veredicto responde a la misma pregunta. ¿Caen todos los delta t por lambda dentro de la región de estabilidad?

Funcionan dos combinaciones. Fourier con ETDRK4 o IFRK4: la parte lineal es diagonal, se integra de forma exacta y las funciones fi cuestan casi nada. Y colocación o Galerkin con un IMEX de orden tres o cuatro, como SBDF3, SBDF4, ARS(4,4,3) o ARK4(3)6L, en problemas difusivos sin dispersión: la difusión va implícita y el paso ya no depende de N. RK4 queda como condicional, cuando la rigidez es moderada.

Fallan tau con RK4 en difusión, porque ahí tau es cuatro veces más rígido. Los explícitos con difusión y N grande, porque el paso cae como N a la menos cuatro. SBDF3, SBDF4 y AB3 en KdV, porque sus regiones dejan fuera parte del eje imaginario. Y AB2 en advección, porque no contiene ese eje.

La regla general es una sola. La parte lineal rígida va implícita o exacta, y la no lineal explícita. La base, Legendre o Chebyshev, solo cambia la constante del paso.

## concl
Cierro con las conclusiones.

Primera, el error temporal decide. En nuestros problemas de Legendre, con N alrededor de 16 el error espacial ya es diez a la menos once, así que el integrador necesita orden tres o cuatro. Segunda, la rigidez es el precio de la precisión espectral: con Legendre o Chebyshev, el radio espectral crece como N a la cuarta en difusión. Tercera, la estabilidad se lee en el plano complejo, y por eso la parte rígida va implícita o exacta. Cuarta y quinta, las parejas que acabamos de ver. Sexta, Legendre o Chebyshev solo mueven constantes.

Séptima, Gauss-2, Radau-5 y la colocación espacio-tiempo dan muy alta precisión, el espacio-tiempo incluso en problemas no lineales, pero su sistema acoplado los limita a problemas pequeños.

Entonces, ¿cuál es la mejor combinación? No hay una única. En problemas periódicos, Fourier con ETDRK4 o IFRK4. En problemas no periódicos y difusivos, colocación o Galerkin con un IMEX de orden tres o cuatro. Y hay que evitar tau con RK4 en difusión, y SBDF3 o SBDF4 en problemas dispersivos.

## refs
Estas son las fuentes principales. Para métodos espectrales, Canuto y colaboradores, Boyd, Trefethen y Shen. Para los esquemas IMEX, Ascher, Ruuth y colaboradores, y Kennedy y Carpenter. Y para los exponenciales, Cox y Matthews, y Kassam y Trefethen.

Muchas gracias. Con gusto respondo sus preguntas.
