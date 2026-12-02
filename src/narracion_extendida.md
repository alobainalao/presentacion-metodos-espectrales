# Narración extendida (versión anterior de 37 diapositivas, ya no se usa para el audio)

## title
Bienvenidos. Este proyecto trata sobre la integración temporal para métodos espectrales en una dimensión. La idea de fondo es sencilla. Primero discretizamos en espacio con un método espectral, y eso convierte la ecuación en derivadas parciales en un sistema grande de ecuaciones ordinarias. Después avanzamos ese sistema en el tiempo con un integrador. A esto se le llama método de líneas.

Comparamos 16 esquemas temporales, 6 discretizaciones espaciales y 4 ecuaciones de prueba. Todas las cifras que van a ver salen del código incluido, y pasan 22 de 22 comprobaciones automáticas. La pregunta no es cuál es el mejor integrador en abstracto. La pregunta es qué parejas de método espacial y esquema temporal conservan la precisión espectral a un costo razonable.

## ruta
La pregunta central es esta. Si discretizamos en espacio con un método espectral y avanzamos en tiempo con un esquema de paso finito, ¿qué parejas conservan la convergencia exponencial en N con un costo razonable? ¿Y cuáles fallan, y por qué?

La fórmula de la diapositiva resume el camino. Partimos de u sub t igual a un operador lineal aplicado a u, más una parte no lineal. La flecha de espacio produce un sistema de dimensión N, en el que la derivada del vector s es A por s más g. La flecha de tiempo es el integrador, que nos lleva de un paso al siguiente.

El error final es la suma del error espacial y del temporal. Y la rigidez de la matriz A, que crece con N, acopla las dos decisiones. Por eso no podemos elegir el método espacial y el temporal por separado.

El recorrido tiene cinco bloques. Primero, qué medimos y qué significa orden. Segundo, el problema estacionario, donde vemos qué compra el método espectral y qué cuesta. Tercero, los integradores temporales. Cuarto, las combinaciones en ecuaciones en derivadas parciales. Y quinto, el debate, las animaciones y la síntesis.

## normas
Antes de hablar de error necesitamos una herramienta para medirlo, y esa herramienta es la norma. Una norma asigna a cada elemento de un espacio vectorial un tamaño no negativo. Cumple tres reglas. Solo el cero tiene tamaño cero, escalar el vector escala su tamaño, y se cumple la desigualdad triangular.

Decir que un método converge significa que la norma del error tiende a cero, y eso depende de qué norma elijamos. En dimensión infinita las normas no son equivalentes. Que el error L dos sea pequeño no garantiza que el error máximo lo sea, ni que las derivadas estén controladas. Elegir la norma es elegir la pregunta.

La tabla resume las que usamos. L dos, el error medio, es nuestra métrica principal. L infinito mide el error puntual y H uno controla derivadas.

La norma hace tres trabajos en este proyecto. La desigualdad triangular justifica separar el error espacial del temporal. La desigualdad inversa dice que derivar un polinomio de grado N puede multiplicar su norma por N al cuadrado, así que la segunda derivada escala como N a la cuarta. Ahí nace la rigidez que veremos después. Y la estabilidad temporal se define como acotar las potencias del operador de un paso en la norma elegida.

Si el comité pregunta por qué no basta con mirar los eigenvalores, la respuesta es que nuestras matrices de Legendre y Chebyshev no son normales. Entonces la solución puede crecer de forma transitoria aunque todos los eigenvalores tengan parte real negativa. Por eso verificamos también por simulación.

## metrica
Con la norma definida, separamos el error en piezas. El error total es la suma de tres términos. El error espacial, que en problemas suaves decae como una exponencial en N. El error temporal, que decae como delta t a la p, donde p es el orden del esquema. Y el redondeo.

Para medir solo el error temporal usamos un truco importante. Comparamos contra una solución de referencia del mismo sistema semidiscreto, calculada con ETDRK4 y muchísimos pasos. Así el error espacial se cancela y no contamina la pendiente. Comprobamos esa referencia repitiéndola con la mitad de pasos, y la diferencia queda por debajo de 8.7 por diez a la menos trece.

La norma se evalúa en una malla fina, fuera de los nodos, para no premiar a un método por interpolar bien en sus propios puntos.

Las métricas operativas son cuatro. El orden observado, que es la pendiente del error contra el paso en escala doblemente logarítmica, ajustada por mínimos cuadrados. El delta t máximo, que es el mayor paso estable. El tiempo de cómputo hasta alcanzar una tolerancia. Y el número de condición.

El mensaje clave es este. Con N alrededor de 16, el error espacial ya es del orden de diez a la menos once. Por debajo de ese nivel, el que decide es el error temporal, y eso obliga a usar esquemas de orden cuatro o pasos muy pequeños.

## conv
Entramos al problema estacionario, la ecuación de Poisson, menos u segunda igual a f. La gráfica muestra el error L dos contra N. Están las seis discretizaciones espectrales, Legendre y Chebyshev en sus tres formas, y como comparación diferencias finitas de segundo orden y elementos finitos lineales.

Hay dos regímenes de convergencia. Si la solución es analítica, el error de un método espectral decae geométricamente, como una constante elevada a la menos N. Si la solución solo tiene s derivadas, el error decae de forma algebraica, como N a la menos s. En diferencias y elementos finitos, en cambio, el orden es fijo, y aquí vale dos.

Para leer la gráfica, recuerden que los ejes son logarítmicos. Una caída exponencial se ve como un desplome casi vertical. Con solución analítica, los métodos espectrales llegan al piso de redondeo, cerca de diez a la menos trece, con N igual a 24. Diferencias y elementos finitos bajan lentamente, con pendiente menos dos.

Con el botón de regularidad finita la historia cambia. Ponemos una singularidad interior, y los métodos espectrales pierden la convergencia exponencial. Ahora también son algebraicos.

El mensaje es que la convergencia espectral es condicional a la regularidad de la solución. El orden de un método espectral no es un número fijo. Depende de qué tan suave sea la función.

## cond
La precisión espectral tiene un precio, y la primera factura es el condicionamiento. El número de condición, kappa, mide cuánto puede amplificarse un error en los datos al resolver el sistema lineal. La gráfica lo muestra contra N para todos los métodos.

Lo que medimos es que Legendre tau, colocación y Chebyshev crecen como N a la cuarta. Legendre Galerkin con la base de Shen, que está bien condicionada, crece apenas como N. Diferencias y elementos finitos crecen como N al cuadrado.

Ahora bien, ¿importa en la práctica? La cota clásica dice que el error podría ser kappa por el épsilon de máquina. En N igual a 256 eso daría diez a la menos nueve. Pero el error medido con colocación es mucho menor. Es 2.5 por diez a la menos doce en N igual a 256, frente a 4.2 por diez a la menos catorce en N igual a 24. La cota es pesimista.

Lo que sí importa es que ese mismo N a la cuarta reaparece en los problemas evolutivos, disfrazado de rigidez. Para un esquema explícito, el paso de tiempo tendrá que escalar como N a la menos cuatro.

Los remedios conocidos son tres. Bases bien condicionadas como la de Shen, precondicionamiento con diferencias o elementos finitos, y factorizaciones banda.

## trade
Esta tabla resume las ventajas y desventajas del método espectral frente a diferencias finitas de segundo orden y elementos finitos lineales. Conviene leerla fila por fila, porque cada fila es un compromiso.

En precisión por grado de libertad gana el espectral con claridad. Logra diez a la menos trece con N alrededor de 24, frente a tres por diez a la menos cuatro con N igual a 256 en diferencias finitas. Pero esa ventaja depende de la regularidad. Con singularidades, el espectral pierde la convergencia exponencial, y si hay saltos aparece el fenómeno de Gibbs.

En estructura, el espectral produce matrices densas en tau y colocación, o banda si usamos la base de Shen. Diferencias y elementos finitos dan matrices dispersas. En condicionamiento y en rigidez, el espectral escala como N a la cuarta en difusión, mientras que diferencias finitas escala como N al cuadrado. Además, los métodos espectrales funcionan en geometrías simples, como intervalos, cajas o dominios periódicos. Y en problemas no lineales hay que cuidar el aliasing.

La conclusión del bloque es esta. El método espectral compra precisión con regularidad. La factura llega como mal condicionamiento en el problema estacionario y como rigidez en el evolutivo. Esa factura es justamente la que el integrador temporal debe saber pagar.

Con esto cerramos la parte estacionaria. Pasemos al tiempo.

## rigidez
Pasamos del espacio al tiempo con el método de líneas. Al discretizar en espacio obtenemos un sistema de ecuaciones ordinarias, y la pregunta es qué tan grande puede ser el paso de tiempo.

Aquí aparece el concepto de rigidez. Un sistema es rígido cuando mezcla escalas de tiempo muy distintas. Hay modos rapidísimos junto a los modos lentos que nos interesan. La medida de la escala rápida es el radio espectral, ro de A, que es el módulo del eigenvalor más grande. Un esquema explícito solo es estable si delta t por ro de A es menor que una constante del esquema. Si ro de A crece como N a la q, el paso debe encogerse como N a la menos q.

La gráfica muestra ro de A contra N en escala doblemente logarítmica, donde la pendiente es el exponente. Para la difusión con Legendre medimos pendientes entre 3.9 y 3.97, es decir, N a la cuarta. Para la advección, alrededor de dos. Con Fourier medimos 1.06, 2.12 y 3.18 para la primera, la segunda y la tercera derivada.

El mensaje es que, con un explícito, mejorar la precisión espacial multiplica el costo temporal. Duplicar N en difusión obliga a dividir el paso entre dieciséis. Esto motiva tratar la parte rígida de forma implícita o exponencial.

Si el comité pregunta de dónde sale el N a la cuarta, la respuesta es la desigualdad inversa para polinomios. Cada derivada puede costar un factor N al cuadrado, y la segunda derivada aplica ese factor dos veces.

## espectros
Esta diapositiva mira los eigenvalores uno por uno, no solo el más grande. Con el botón de difusión vemos el espectro de nu por la segunda derivada, con condiciones de Dirichlet y N igual a 32, ordenado por módulo.

Lo primero es que todos los eigenvalores son reales y negativos, como debe ser en difusión. Solo los primeros, aproximadamente dos N sobre pi, coinciden con los exactos. El resto no converge. Y paradójicamente, son esos modos no físicos los que fijan la rigidez.

Lo segundo es el método tau. Tau usa el mismo espacio que Galerkin, pero impone el residuo de otra forma, y eso produce un radio espectral unas 3.5 veces mayor. En consecuencia, el delta t máximo de RK4 es unas 3.5 veces menor. Chebyshev, por su parte, tiene un radio espectral de alrededor de 1.76 veces el de Legendre.

Lo tercero es que no aparecen eigenvalores con parte real positiva, ni eigenvalores espurios inestables en tau. Su desventaja es de constante, no de signo. Tau no es inestable, es más rígido.

En advección, Galerkin y colocación quedan casi sobre el eje imaginario, mientras que tau está fuertemente amortiguado.

Si el comité pregunta si el espectro basta para garantizar estabilidad, la respuesta es que no, porque estos operadores no son normales. Por eso lo verificamos por simulación. A 0.95 del paso crítico la solución decae, y a 1.05 explota.

## familias
Pasamos a los integradores. Agrupamos los 16 esquemas en cinco familias, y para cada una anotamos cómo trata la parte lineal, sus esquemas con su orden y dónde rindieron mejor en los experimentos.

Conviene agruparlos en familias. Los explícitos, como RK4, SSP-RK3, AB2 y AB3, son baratos por paso, pero tienen regiones de estabilidad acotadas. Los IMEX, que quiere decir implícito y explícito, tratan la parte lineal rígida de forma implícita y la no lineal de forma explícita. Hay dos subfamilias. Los multipaso, como CN/AB2, SBDF2, SBDF3 y SBDF4. Y los de tipo Runge-Kutta, como CN/RK3, ARS(2,2,2), ARS(4,4,3) y ARK4(3)6L de Kennedy y Carpenter.

Después están los exponenciales, IFRK4 y ETDRK4, que integran exactamente la parte lineal usando la exponencial de la matriz. Luego los Runge-Kutta implícitos de colocación, Gauss-2 y Radau-5. Y dos ideas de alta precisión, la corrección diferida espectral, SDC, y la colocación espacio-tiempo.

Los órdenes que anotamos se verifican con mediciones en las diapositivas siguientes.

El mensaje es que la diferencia práctica entre familias está en cómo tratan la parte lineal rígida y la parte no lineal. Esa elección decide qué pasos de tiempo son posibles.

## estab
Esta es la diapositiva interactiva más importante, porque aquí entra la región de estabilidad. Tomemos la ecuación modelo, y prima igual a lambda por y. Un esquema de un paso multiplica la solución en cada paso por un factor R de z, donde z es delta t por lambda. La región de estabilidad es el conjunto de valores de z donde ese factor tiene módulo menor o igual a uno.

En el explorador, la zona sombreada es la región del esquema elegido. Los puntos son los eigenvalores del operador multiplicados por delta t. La regla es simple. Si todos los puntos caen dentro de la región, el esquema es estable. Si alguno sale, el esquema explota, y el recuadro pasa a decir inestable.

Al mover el deslizador de delta t, los puntos se estiran desde el origen. El delta t máximo es el valor en que el primer punto toca la frontera, calculado por bisección.

Hay dos experimentos que conviene hacer en vivo. Primero, tau con RK4 en difusión, que explota con un paso donde colocación todavía es estable. Segundo, BDF3 o BDF4 con advección periódica, donde los eigenvalores están sobre el eje imaginario y quedan fuera de la región.

Si el comité pregunta qué pasa con los esquemas IMEX, la respuesta es que su parte implícita tiene una región que contiene todo el semiplano izquierdo, o un sector muy amplio de él. Así la difusión deja de limitar el paso.

## cauchy
Antes de ir a las ecuaciones en derivadas parciales, probamos todos los esquemas en problemas de Cauchy. Es decir, ecuaciones ordinarias con condición inicial y solución conocida. El selector permite elegir entre Prothero-Robinson con lambda igual a uno, el mismo problema con lambda igual a mil, un oscilador y un problema no lineal.

La gráfica muestra el error final contra delta t en escala doblemente logarítmica. La pendiente de cada recta es el orden observado, y aparece en la leyenda. El orden observado es lo que realmente medimos, es decir, qué tan rápido baja el error cuando reducimos el paso.

Con lambda igual a uno, que es un problema no rígido, todos coinciden con la teoría. RK4 da cuatro, SBDF3 da tres, Radau-5 da cinco, y así con los demás.

Con lambda igual a mil el problema se vuelve rígido, y pasan dos cosas. Los explícitos RK4, SSP-RK3 y AB3 explotan y no dejan curva. Y varios esquemas pierden orden. A eso se le llama reducción de orden.

En el oscilador, IFRK4 y ETDRK4 son exactos hasta el redondeo, porque integran la parte lineal sin error. Los esquemas de orden dos son los más imprecisos.

El mensaje es que un integrador de orden alto en el sentido clásico no necesariamente conserva ese orden en problemas rígidos. Esto importa, porque las discretizaciones espectrales son rígidas.

## orden
Esta gráfica pone en números el debate del orden. Cada fila es un esquema. El círculo vacío es su orden teórico y el círculo relleno es el orden medido en el problema rígido, con lambda igual a mil. En rojo están los casos que se apartan del teórico en 0.45 o más.

Hay que distinguir dos nociones. El orden clásico se mide cuando delta t tiende a cero y lambda por delta t también es pequeño. Ese lo recuperan todos en los problemas no rígidos. El orden rígido se mide cuando lambda por delta t es muy grande. Ahí manda otra propiedad, el stage order, que es la precisión de las etapas internas de un Runge-Kutta, y no solo la del resultado final.

Con lambda igual a mil, ARS(4,4,3) cae a aproximadamente 1.7, SDC a 1.6 y ETDRK4 a 2.8. ARK4(3)6L baja a 2.1. En cambio, los multipaso SBDF3 y SBDF4 mantienen su orden en este problema.

Pero el punto práctico es otro. En un problema espectral no necesitamos orden rígido alto por sí mismo. Lo que necesitamos es que el error temporal quede por debajo del espacial, que es de alrededor de diez a la menos once con N igual a 16, usando pocos pasos. Un orden cuatro solo vale la pena si la estabilidad permite un delta t razonable.

Si el comité pregunta por qué los multipaso no pierden orden, la respuesta es que no tienen etapas internas. Cada paso usa valores ya calculados en la malla, así que no sufren el problema del stage order.

## st
Esta diapositiva presenta dos ideas de muy alta precisión. La primera es la colocación espacio-tiempo. Usamos Chebyshev también en el tiempo y resolvemos un único sistema global para todo el intervalo, con la condición inicial como una fila más. En lugar de avanzar paso a paso, resolvemos toda la trayectoria de una vez.

La gráfica de convergencia muestra el resultado. El error cae exponencialmente con el número de nodos temporales, N sub t, hasta el piso espacial de diez a la menos once, con N sub t alrededor de doce. Es convergencia espectral en el tiempo.

La segunda idea es SDC, la corrección diferida espectral. Se parte de una solución de bajo orden, y cada barrido de corrección sube un orden, hasta un máximo que depende del número de nodos. Medimos que con dos barridos da orden aproximadamente dos, y con cuatro, aproximadamente cuatro. Pero en el problema rígido cae a 1.6, otra vez por reducción de orden.

La gráfica de trabajo contra precisión compara el tiempo de cómputo de todos los esquemas frente al error que logran.

El límite que hay que reconocer es que el espacio-tiempo se probó aquí en un problema lineal, el calor con Galerkin y N igual a 16. Son alternativas de muy alta precisión, no sustitutos generales. La siguiente diapositiva cubre el caso no lineal.

## stnl
Esta es una de las diapositivas de límites cubiertos, que responden a limitaciones que habíamos declarado antes. Aquí cubrimos dos. Que el espacio-tiempo solo era lineal, y que no habíamos probado choques.

Para el caso no lineal resolvemos el sistema global espacio-tiempo con el método de Newton. Newton converge en cuatro a seis iteraciones. El error llega a diez a la menos once, el piso espacial, con N sub t entre ocho y doce. Esto vale tanto en Burgers con nu igual a 0.1 como en Allen-Cahn.

Para el choque usamos Burgers viscosa con nu igual a 0.01, que desarrolla una capa interna muy empinada. La otra gráfica compara el orden teórico de cada esquema con el medido. Conservan su orden CN con 2.0, SBDF3 con 3.0, ARS(4,4,3) con 3.0, ARK4(3)6L con 3.9 y ETDRK4 con 4.0. Se degradan IFRK4, que baja de cuatro a 3.0, y SBDF4, que queda en 3.7. CN/RK3 se queda en 2.1, su orden global, sin aprovechar el tercer orden de su parte no lineal.

En espacio, la capa necesita entre 100 y 190 modos. El error cae de diez a la menos dos con N igual a 64 a cinco por diez a la menos cinco con N igual a 192. Una vez resuelta la capa, la convergencia vuelve a ser espectral.

Lo que sigue fuera de alcance son las capas límite en la frontera y los choques con Fourier.

## dtmax
Volvemos a las ecuaciones en derivadas parciales con la pregunta más práctica. ¿Cuál es el paso más grande que puede dar cada esquema?

La gráfica muestra el delta t máximo de RK4 contra N, calculado con los eigenvalores. Las rectas tienen pendiente menos 3.92 en difusión y menos 1.93 en advección. Eso confirma el N a la menos cuatro y el N a la menos dos que predijimos con el radio espectral. Con N igual a 64 en difusión, RK4 ya necesita pasos de aproximadamente seis por diez a la menos seis. Eso es imposible para tiempos largos.

Las barras comparan con los esquemas IMEX y exponenciales en Burgers, medidos empíricamente con N igual a 32. Cada barra dice cuántas veces mayor que el de RK4 es el paso estable. CN da 63 veces, SBDF2 398 veces, y ETDRK4 llega a 794 veces. Ojo, ETDRK4 alcanzó el tope de la malla de búsqueda, así que 794 es una cota inferior.

La lectura es que IMEX y exponenciales eliminan la restricción de la parte lineal rígida. El paso ya no lo fija la difusión, sino la convección o la precisión que pedimos.

Si el comité pregunta por qué no usar simplemente un esquema totalmente implícito, la respuesta es que la parte no lineal implícita exigiría resolver un sistema no lineal en cada paso. IMEX solo invierte la parte lineal, que se factoriza una vez y se reutiliza.

## costo
Un paso grande no sirve de mucho si cada paso es carísimo. Esta diapositiva mide el costo por paso y el costo de pre-cálculo según la estructura de la matriz. Banda en Galerkin de Shen, densa en tau y colocación, y diagonal en Fourier.

Primero, el costo por paso. La lectura honesta es que, con N hasta 256 y en Python, las diferencias entre banda y densa quedan dentro del ruido, que es de dos a tres veces entre corridas.

El pre-cálculo, que muestran las barras con N igual a 256, es más revelador. Los esquemas IMEX necesitan una factorización LU, que cuesta milisegundos. ETDRK4, en cambio, necesita las funciones fi de la matriz delta t por A. Con una matriz densa ese cálculo cuesta del orden de N al cubo, que son decenas de segundos en N igual a 256. Con una matriz diagonal, como en Fourier, es prácticamente gratis.

El mensaje es que los exponenciales son casi gratuitos en Fourier y caros con matrices densas grandes. Si delta t es constante y la geometría es fija, el pre-cálculo se amortiza en miles de pasos. La ventaja real de la estructura banda aparece a N grande, y la veremos más adelante.

## ranking
Ahora la métrica que más le importa a un usuario. ¿Cuánto tiempo de cómputo cuesta alcanzar una tolerancia dada? Se eligen un problema y una tolerancia, y para cada esquema tomamos la corrida más barata que cumple el error. Las barras, en escala logarítmica, muestran ese tiempo.

Lo más claro es el efecto de la tolerancia. A diez a la menos nueve solo sobreviven esquemas de orden cuatro o más. Los de orden dos desaparecen ya a diez a la menos siete, porque necesitarían una cantidad enorme de pasos. Entre los primeros dos o tres lugares, la diferencia suele ser menor al 30 por ciento, que está dentro del ruido de medición.

En el conjunto de siete problemas, ETDRK4 o IFRK4 quedan primeros en cinco de ellos a tolerancia diez a la menos nueve.

Hay un sesgo que conviene declarar. Usamos N pequeño y Python. Con N pequeño, RK4 todavía es competitivo, porque su restricción de paso no es tan severa. Con N grande, RK4 pierde, porque su delta t se encoge como N a la menos cuatro.

El mensaje es que la tolerancia decide qué orden hace falta. A tolerancias exigentes ganan los esquemas de orden cuatro que tratan bien la parte lineal.

## kdveq
Esta diapositiva de límites cubiertos corrige una lectura anterior. Habíamos comparado los esquemas en la ecuación de Korteweg-de Vries, KdV, a pasos distintos, y eso no es una comparación justa. Aquí comparamos a igual error.

El problema es KdV con dos solitones que se cruzan, con Fourier y N igual a 128. La gráfica muestra el error contra el tiempo de cómputo para ocho esquemas. Para leerla, conviene fijar una altura, es decir, una tolerancia, y ver qué curva llega primero desde la izquierda. Esa es la más barata para ese error.

El resultado es que ETDRK4 queda primero o casi primero en todas las tolerancias, desde diez a la menos tres hasta diez a la menos seis. RK4 solo es estable con delta t menor o igual a 2.5 por diez a la menos tres. Por eso no puede ofrecer tolerancias gruesas a bajo costo, y solo a diez a la menos seis queda a la par de ETDRK4. ARK4(3)6L es de cuarto orden y competitivo. SBDF4 no fue estable en ningún paso probado.

El mensaje es que, a igual error, los exponenciales sí ganan en KdV. Pero es un solo problema dispersivo, y no lo generalizamos sin medirlo.

Si el comité pregunta por qué falla SBDF4 en KdV, la respuesta es que los eigenvalores de la tercera derivada están sobre el eje imaginario. Y la región de estabilidad de BDF4 no contiene ese eje lejos del origen.

## cheb
¿Importa elegir Chebyshev o Legendre? Esta diapositiva lo responde con colocación en ambas bases.

La gráfica muestra el radio espectral contra N. Las pendientes son las mismas. En difusión, 3.96 para Legendre y 3.99 para Chebyshev. En advección, 1.97 y 1.99. Lo que cambia es la constante. Con N igual a 64, el radio espectral de la segunda derivada es 1.81 veces mayor en Chebyshev.

También comparamos el delta t máximo real en Burgers con N igual a 32. Solo RK4 cambia con la base. Pasa de uno por diez a la menos tres en Legendre a 4.6 por diez a la menos cuatro en Chebyshev. Todos los IMEX y los exponenciales dan el mismo paso máximo en ambas bases.

Además, en Burgers y en Allen-Cahn los órdenes y los errores son idénticos en las dos bases. Solo el paso máximo de RK4 es entre 1.4 y 1.9 veces menor con Chebyshev.

El mensaje es que la elección entre Chebyshev y Legendre desplaza una constante del paso explícito. No cambia el escalamiento ni la clasificación de los esquemas. Hay que aclarar que en esta comparación Chebyshev solo se probó con colocación. La siguiente diapositiva completa las demás formas.

## seis
Esta diapositiva de límites cubiertos completa el estudio de Chebyshev. Antes solo teníamos colocación en Chebyshev. Ahora tenemos las seis discretizaciones, Legendre y Chebyshev, cada una con Galerkin, tau y colocación.

Las barras comparan el radio espectral de la difusión con N igual a 32. Todas escalan como N a la cuarta. Lo que cambia es la constante.

El hallazgo principal es que Chebyshev tau es la discretización más rígida. Su radio espectral es unas once veces el de colocación con Legendre, y en consecuencia el paso máximo de RK4 es unas once veces menor. En advección la diferencia es todavía más llamativa, con un radio de aproximadamente 600 frente a 85. Chebyshev Galerkin, en cambio, solo es aproximadamente 1.75 veces más rígido.

Un detalle interesante es que Chebyshev Galerkin con peso tiene un espectro de advección amortiguado. La razón es que el peso de Chebyshev no conserva la energía L dos.

Y el resultado más importante para el debate es este. En Burgers y en Allen-Cahn, con ocho esquemas, los órdenes temporales son idénticos en las seis discretizaciones.

El mensaje es que la base espacial cambia la estabilidad, es decir, las constantes, pero no la convergencia temporal.

## largen
La siguiente limitación que cubrimos es el tamaño. Antes solo habíamos medido con N hasta 256, y a ese tamaño la ventaja de la estructura banda no se distinguía del ruido. Aquí llevamos N hasta 4096 y tomamos la mediana de siete corridas.

Las gráficas comparan Galerkin de Shen, que produce matrices banda, con una discretización densa. Una gráfica muestra el tiempo por paso y la otra el tiempo de factorización.

Con N igual a 4096 la diferencia es enorme. La factorización banda es aproximadamente 8000 veces más barata, y el paso implícito unas 170 veces más rápido. La razón es de complejidad. Factorizar una matriz banda cuesta del orden de N, mientras que una densa cuesta N al cubo. Y un paso implícito con banda cuesta N, frente a N al cuadrado con la densa.

Lo instructivo es ver cómo crece el cociente en el paso implícito. Era de dos con N igual a 128, de nueve con 512, y de 171 con 4096. Por eso a N pequeño no se veía.

El mensaje es que la ventaja estructural de Galerkin de Shen es real, pero solo aparece a N grande. Y hay que declarar el límite. Solo medimos el núcleo lineal, no la ecuación completa a N mayor que 256.

## matriz
Llegamos al debate. Esta matriz de decisión resume cada pareja espacial y temporal con un veredicto, que puede ser recomendada, condicional o evitar, y la razón principal.

Las recomendadas son dos. La primera es Fourier con ETDRK4 o IFRK4. La parte lineal se integra de forma exacta, así que no hay límite de paso por ella, y las funciones fi son diagonales y casi gratuitas. Es la mejor en error por costo en KdV y advección, aunque solo sirve en problemas periódicos. La segunda es colocación de Legendre o Chebyshev con IMEX de orden tres o cuatro, como SBDF3, SBDF4, CN/RK3 o ARS(4,4,3). Aquí el paso lo fija la convección o la precisión, y en Burgers resulta de 60 a 800 veces mayor que el de RK4.

Las condicionales dependen del contexto. Galerkin de Shen con IMEX debería ganar a N grande. Legendre con ETDRK4 conviene si N es menor que aproximadamente 100 y el paso es constante. RK4 en advección funciona hasta N moderado.

Las que hay que evitar son tau con RK4, RK4 con difusión a N grande, AB2 y AB3 en general, y SBDF4 o AB3 en KdV. Cada una está respaldada por una animación o un experimento.

Si el comité pregunta si estos veredictos son teoremas, la respuesta es que no. Son juicios sobre nuestros datos, es decir, problemas suaves, en una dimensión, con N hasta 256.

## a1
Ahora vemos las combinaciones en acción. La primera animación es la ecuación del calor con un pulso gaussiano y condiciones de Dirichlet, con N igual a 32. Hay seis corridas con distintos métodos y pasos. La curva gris ancha es la referencia, y cada panel se marca en verde si la corrida es estable y en rojo si explota.

La clave es comparar colocación con tau usando el mismo esquema, RK4, y el mismo paso, cinco por diez a la menos cinco. El paso máximo teórico de RK4 es 9.8 por diez a la menos cinco para colocación, pero solo 2.5 por diez a la menos cinco para tau. Así que ese mismo paso está a la mitad del límite para colocación, 0.51 veces, y al doble para tau, 2.03 veces. Colocación es estable. Tau explota casi de inmediato.

Misma ecuación, mismo número de modos, mismo integrador. Solo cambia la discretización espacial, y con ella la rigidez. Por eso tau con RK4 es una mala combinación.

También se ve que con delta t igual a dos por diez a la menos cuatro, RK4 explota incluso con colocación. En cambio SBDF2 y ETDRK4 aguantan ese paso sin problema.

Si el comité pregunta si tau es entonces un mal método, la respuesta es que no. Con un integrador implícito o exponencial, su rigidez extra deja de importar. El problema es la pareja, no el método espacial.

## a2
La segunda animación es Burgers viscosa con nu igual a 0.01 y Legendre con N igual a 64. La condición inicial es menos seno de pi x, y la solución desarrolla un frente empinado.

Primero estimamos el límite de RK4. El radio espectral de la difusión es aproximadamente 4.4 por diez al cubo, así que RK4 necesita un delta t menor que aproximadamente seis por diez a la menos cuatro.

Ahora miremos las tres corridas de RK4. Con cuatro por diez a la menos cuatro es estable. Con diez a la menos tres sucede algo más sutil. La corrida termina, pero contaminada, con un error de al menos el diez por ciento del máximo de la solución. Con diez a la menos dos explota. Y tau con RK4 explota incluso con cuatro por diez a la menos cuatro.

En cambio, SBDF3 y ETDRK4 llegan al tiempo final con delta t igual a diez a la menos dos, el mismo paso con el que RK4 explota. Es un paso 25 veces mayor que el de la corrida estable de RK4.

Esta animación ilustra dos cosas. Primero, la diferencia entre una inestabilidad explosiva, que es obvia, y una contaminación silenciosa, que es peligrosa porque el programa termina sin avisar. Segundo, por qué tratar la difusión de forma implícita o exponencial permite pasos mucho mayores.

## a3
La tercera animación es KdV con Fourier y N igual a 128. Dos solitones de distinta altura viajan a distinta velocidad y se cruzan. Es una prueba clásica de dinámica no lineal y dispersiva.

Lo importante aquí es dónde están los eigenvalores. La tercera derivada en Fourier produce eigenvalores puramente imaginarios, con módulo de aproximadamente diez al cubo. Para RK4 eso implica un paso menor que aproximadamente 2.8 por diez a la menos tres.

Con delta t igual a diez a la menos dos explotan RK4, SBDF4 y AB3. La razón común es que sus regiones de estabilidad no contienen el eje imaginario lejos del origen. RK4 con un paso pequeño, de dos por diez a la menos tres, sí es estable.

En cambio IFRK4 y ETDRK4, con el mismo paso de diez a la menos dos, siguen el cruce de los solitones con un error del orden de diez a la menos cuatro. Lo logran porque integran la parte lineal de forma exacta, así que la dispersión rápida no les impone ningún límite.

El mensaje es que en problemas dispersivos con Fourier conviene tratar exactamente la parte lineal. Los BDF de orden alto y los Adams-Bashforth no sirven aquí con pasos grandes.

## a4
La cuarta animación es Allen-Cahn periódica, con épsilon igual a 0.01 y Fourier con N igual a 128. Es una ecuación de reacción-difusión. La difusión suaviza, y la reacción empuja la solución hacia los valores uno y menos uno. El resultado es que se forman interfaces que poco a poco se fusionan. A ese proceso se le llama coarsening.

El radio espectral de la difusión es aproximadamente 41, así que RK4 necesita un delta t menor que aproximadamente 0.07. Con 0.05, RK4 es estable. Con 0.2, RK4 explota alrededor de t igual a dos.

En cambio SBDF2, ARS(4,4,3), IFRK4 y ETDRK4 reproducen correctamente la dinámica de las interfaces con delta t igual a 0.2. Es un paso cuatro veces mayor que el de la corrida estable de RK4.

El mensaje es que, para reacción-difusión rígida, los esquemas IMEX y exponenciales dan el comportamiento cualitativo correcto con pasos grandes. En una simulación larga como esta, que llega hasta t igual a 20, poder usar pasos cuatro veces mayores significa dar cuatro veces menos pasos.

## diag
Este resumen respalda numéricamente todo lo que vimos en las animaciones. Cada ficha es una ejecución real del integrador, en verde si fue estable, en rojo si explotó y en ámbar si terminó contaminada. En total son 31 corridas, 22 estables, ocho que explotan y una contaminada. La vista de detalle tiene la tabla completa, con pasos, errores y milisegundos de cómputo.

Los criterios son explícitos. Una corrida explota cuando el valor absoluto de la solución supera diez a la diez. Una corrida está contaminada cuando termina, pero con un error de al menos el diez por ciento del máximo de la solución. La referencia es ETDRK4 con un paso mucho menor, sobre el mismo sistema semidiscreto.

Un detalle de honestidad es que los milisegundos de ETDRK4 incluyen el pre-cálculo de las funciones fi. No escondemos ese costo.

Por ejemplo, en Burgers con delta t igual a diez a la menos dos, RK4 explota en t igual a 0.04. Con el mismo paso, SBDF3 termina con un error de 1.4 por diez a la menos cinco, y ETDRK4 con 3.4 por diez a la menos ocho.

El mensaje es que lo que se ve en las animaciones está respaldado por números, y no hay ningún valor ajustado a mano.

Con esto cerramos las animaciones y pasamos a la síntesis.

## req
Empieza la síntesis. Esta tabla es el puente entre la primera mitad, el análisis espacial, y la segunda, la elección temporal. Cada fila tiene tres partes. Un hallazgo medido del espectro, su consecuencia para el paso de tiempo, y la exigencia que impone sobre el esquema.

Veamos algunos ejemplos. La difusión escala como N a la cuarta, así que un explícito exige pasos diminutos, y la parte difusiva debe ir implícita o exacta. La advección escala como N al cuadrado, y ahí un explícito como RK4 todavía es razonable. En Fourier, el espectro dispersivo está sobre el eje imaginario, así que el esquema debe contener ese eje o integrar la parte lineal exactamente. El error espacial ya es diez a la menos once con N igual a 16, de modo que necesitamos orden tres o mayor. Y la estructura de la matriz determina si el pre-cálculo es barato o caro.

De ahí salen cinco criterios. C1, tratar la rigidez lineal sin que el paso escale como N a la menos cuatro. C2, orden tres o mayor, medido en ecuaciones en derivadas parciales. C3, ser estable sobre el eje imaginario. C4, no perder orden con choques o rigidez. Y C5, que el pre-cálculo y el costo por paso sean acordes a la estructura del operador.

El mensaje es que la selección no es cuestión de gusto. Los criterios salen del espectro de los operadores.

## embudo
Con los cinco criterios armamos un embudo. La tabla enfrenta los 16 esquemas a cada criterio con valores medidos. Una palomita significa que cumple, el signo de aproximación que cumple a medias, y una cruz que falla. La última columna da el veredicto, que puede ser núcleo, condicional o descartar.

Para el criterio tres usamos el error en KdV con delta t igual a 0.01. Para el criterio cuatro, el orden medido en el choque de Burgers.

El resultado son cinco esquemas núcleo, que son ETDRK4, IFRK4, ARS(4,4,3), ARK4(3)6L y SBDF3. Todos tratan bien la parte lineal rígida y tienen orden tres o cuatro medido en ecuaciones en derivadas parciales.

Siete quedan como condicionales, útiles en casos específicos. Por ejemplo, RK4 solo para advección con N chico, o SBDF2 y CN/AB2, que son robustos pero de orden dos.

Y cuatro se descartan. AB2 y AB3, por su región de estabilidad diminuta, con un paso máximo unas 90 veces menor que el de RK4. SSP-RK3, porque RK4 lo domina fuera del contexto de limitadores. Y ARS(2,2,2), porque ARS(4,4,3) lo domina.

Si el comité pregunta por qué SBDF3 es núcleo si falla en KdV, la respuesta es que núcleo no significa que sirva para todo. Significa que vale la pena tenerlo para su dominio, que es Burgers y difusión sin dispersión.

## eleccion
Esta diapositiva responde directamente al objetivo del proyecto. ¿Qué esquemas valen la pena, y con qué base espacial?

En el núcleo está ETDRK4, para Fourier, donde la matriz es diagonal, y para Legendre con N menor que aproximadamente 100. Fue primero en cinco de siete problemas a diez a la menos nueve. IFRK4 también sirve para Fourier y es más simple, aunque pierde orden en el choque. ARS(4,4,3) y ARK4(3)6L van con colocación o Galerkin cuando hay difusión o reacción. Y SBDF3 va con Burgers y difusión sin dispersión.

Los condicionales sirven solo si se cumplen ciertas condiciones. RK4, en advección con N pequeño. Los de orden dos, si la tolerancia es de diez a la menos cinco o más gruesa. SDC y espacio-tiempo, para tolerancias muy bajas, a un costo alto.

En cuanto a parejas, lo periódico va con Fourier y exponenciales. La difusión o reacción con Dirichlet va con colocación o Galerkin e IMEX de orden tres o cuatro. Y a N grande conviene Galerkin de Shen con factorización banda.

Lo que hay que evitar siempre es tau con RK4, y Chebyshev tau con cualquier explícito.

El mensaje es que la base espacial cambia la constante del paso, no la clasificación temporal.

## recs
Esta tabla delimita qué esquemas temporales combinan con métodos espectrales, organizada por tipo de problema. Se lee por filas. Una columna dice con qué combinar, y la otra qué hay que evitar.

Para difusión y reacción-difusión con Dirichlet, conviene SBDF2 a SBDF4, CN/RK3 y ARS(4,4,3), ETDRK4 si N es menor que aproximadamente 100, y Radau-5 en el caso lineal. Hay que evitar RK4 y SSP-RK3, AB2 y AB3, y tau con RK4.

Para Burgers viscosa, conviene SBDF3, CN/RK3, ARS(4,4,3) y ETDRK4. Hay que evitar RK4 con pasos mucho mayores que seis por diez a la menos cuatro.

Para Allen-Cahn, ETDRK4, IFRK4, ARS(4,4,3) y SBDF2. Para KdV y problemas dispersivos, IFRK4 y ETDRK4, evitando SBDF4 y AB3. Para advección periódica, IFRK4, ETDRK4 y RK4, evitando SBDF3 y SBDF4.

El criterio general tiene tres partes. Primera, la región de estabilidad debe contener los eigenvalores por delta t, para un paso que no se encoja como N a la menos cuatro. Segunda, el orden debe dejar el error temporal por debajo del espacial con pocos pasos. Tercera, el pre-cálculo no debe dominar el costo. En una frase, la parte rígida va implícita o exponencial, y la no lineal va explícita.

## clas
Esta diapositiva de límites cubiertos responde a una crítica razonable. Algunos datos clásicos se habían citado de memoria. Ahora están recalculados numéricamente.

La tabla compara teoría y medición. El límite de estabilidad de RK4 sobre el eje real es 2.785 en teoría, y lo medimos igual. Sobre el eje imaginario es 2.828. Para SSP-RK3 es 2.513. Los ángulos de estabilidad de BDF3 y BDF4, de 86.03 y 73.35 grados, coinciden dentro de la resolución de un cuarto de grado. Calculamos esos límites por bisección, sobre la condición de que el factor de amplificación tenga módulo menor o igual a uno.

Del lado de la bibliografía, distinguimos las fuentes verificadas en línea, con su DOI, de lo que sigue sin confirmar. El único caso pendiente es el volumen y las páginas del artículo de Shu y Osher.

El mensaje es que nada de lo clásico se tomó de memoria sin comprobar. Y somos explícitos en algo más. Verificar un registro bibliográfico no equivale a haber leído el texto completo.

## valid
¿Cómo sabemos que el código hace lo que dice? Con 22 comprobaciones automáticas y un control negativo.

Las agrupamos por propiedad. Se recuperan los órdenes teóricos de los esquemas, por ejemplo cuatro para RK4 y cinco para Radau-5. Los cuatro métodos espaciales alcanzan errores menores que diez a la menos diez con N igual a 24, y diferencias finitas da pendiente menos dos. El primer eigenvalor de la segunda derivada coincide con el exacto, menos pi medios al cuadrado, con error menor que diez a la menos ocho. El escalamiento de la rigidez da N a la cuarta y N al cuadrado. Y el criterio de estabilidad coincide con la simulación, porque a 0.95 del paso crítico la solución decae y a 1.05 explota.

También se comprueba que las animaciones se recomputan y coinciden con lo almacenado. Y que la instrumentación no altera los resultados, con una comparación bit a bit.

Para reproducir basta ejecutar el script de validación, que debe imprimir 22 de 22 comprobaciones superadas. Los scripts de experimentos regeneran cada figura y cada archivo de datos de esta presentación.

El mensaje es que todo número de la presentación sale de una medición reproducible. Lo que no se midió se marca como clásico, teoría o estimación.

## lim
Esta diapositiva convierte los límites que habíamos declarado en mediciones. Para cada uno decimos qué se hizo, qué resultó y qué queda pendiente.

Repasemos los principales. Faltaban los Runge-Kutta aditivos de Kennedy y Carpenter, así que implementamos ARK4(3)6L y medimos orden cuatro. Chebyshev solo estaba en colocación, y ahora tenemos las seis discretizaciones. El espacio-tiempo solo era lineal, y ahora resolvemos el caso no lineal con Newton. Solo teníamos N pequeño, y llegamos a 4096, donde la banda gana unas 8000 veces en factorización. Los tiempos tenían ruido, y ahora usamos la mediana de siete corridas. Los exponenciales en KdV se comparaban mal, y ahora se comparan a igual error. Y no había choques, así que probamos un choque interno real de Burgers.

Lo que queda pendiente es igual de importante. Solo implementamos un esquema de la familia de Kennedy y Carpenter. Solo trabajamos en una dimensión. A N grande medimos el núcleo lineal, no la ecuación completa. Y todo se midió en una sola máquina.

Quedan explícitamente fuera de alcance los problemas en dos y tres dimensiones, como Navier-Stokes, los pasos adaptativos, y los problemas no suaves en Fourier.

El mensaje es que sabemos exactamente qué cubre este trabajo y qué no.

## concl
Cerramos con seis conclusiones.

Primera, el error temporal decide. Con N alrededor de 16, el error espacial ya es diez a la menos once. Para conservarlo, el integrador necesita orden cuatro o pasos muy pequeños.

Segunda, la rigidez es el precio espectral. El radio espectral crece como N a la cuarta en difusión y N al cuadrado en advección, y se paga con pasos de N a la menos cuatro en los explícitos.

Tercera, hay dos buenas parejas generales. Fourier con ETDRK4 o IFRK4 para problemas periódicos. Y colocación o Galerkin, en Legendre o Chebyshev, con IMEX de orden tres o cuatro para difusión y reacción.

Cuarta, las malas parejas están medidas. Tau con RK4, RK4 con difusión a N grande, y Adams-Bashforth o SBDF4 en problemas dispersivos con pasos grandes.

Quinta, Legendre y Chebyshev dan la misma precisión y las mismas pendientes. Chebyshev solo desplaza la constante.

Sexta, la estructura banda de Galerkin de Shen gana unas 170 veces por paso implícito con N igual a 4096, aunque a N pequeño no se distingue.

Si el comité pregunta cuál es la mejor combinación, la respuesta corta es que no hay una única. Depende de la frontera y del operador rígido. Por defecto, en problemas periódicos, Fourier con ETDRK4. En problemas no periódicos, colocación o Galerkin con IMEX de orden tres o cuatro, y ETDRK4 cuando N es menor que aproximadamente 100 y el paso es constante. RK4 solo para advección, y nunca tau con RK4 ni explícitos en difusión.

## refs
Estas son las fuentes principales. Para métodos espectrales, los textos de Canuto y colaboradores, de Boyd y de Trefethen, y el artículo de Shen sobre el método de Galerkin espectral eficiente. Para los esquemas IMEX, los trabajos de Ascher, Ruuth y colaboradores, y el de Kennedy y Carpenter. Para los exponenciales, Cox y Matthews, y Kassam y Trefethen. Para la corrección diferida, Dutt, Greengard y Rokhlin, y Minion. Y como referencia general, Hairer y Wanner.

Los datos bibliográficos se contrastaron en línea. Algunos libros y artículos están citados a partir de sus registros, así que conviene revisar la fuente original antes de un uso formal. Muchas gracias por su atención.
