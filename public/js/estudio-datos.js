/* =========================================================
   Cerebrito — Estudio: contenido de las materias básicas.
   Cada materia es un libro con unidades de lo más fácil a lo más difícil
   (primaria → secundaria). Las 3 primeras unidades de cada materia son gratis.
   Página: { t: título, d: dibujo (emojis), p: [párrafos], ej: ejemplo destacado }
   En los textos, {palabra} o {forma|lema} se puede tocar para verla en el diccionario.
   Quiz: [pregunta, [opciones], índice de la correcta]
   ========================================================= */
window.ESTUDIO = [
  {
    id: 'matematicas',
    nombre: 'Matemáticas',
    emoji: '➗',
    color: 13,
    desc: 'Números, operaciones, fracciones y ecuaciones.',
    unidades: [
      {
        id: 'numeros',
        titulo: 'Los números hasta el 1 000',
        nivel: 'primaria',
        grado: '1.º y 2.º de primaria',
        paginas: [
          { t: 'Los dígitos', d: '0️⃣1️⃣2️⃣3️⃣', p: ['Todos los números se escriben con solo diez símbolos llamados {dígitos|dígito}: 0, 1, 2, 3, 4, 5, 6, 7, 8 y 9.', 'Igual que con las letras formamos palabras, con los dígitos formamos números tan grandes como queramos.'], ej: 'El número 352 usa tres dígitos: 3, 5 y 2.' },
          { t: 'Unidades, decenas y centenas', d: '🟦🟩🟨', p: ['El lugar que ocupa cada dígito le da su valor. Contando de derecha a izquierda: el primero son las unidades, el segundo las decenas y el tercero las centenas.', '10 unidades forman 1 decena, y 10 decenas forman 1 centena.'], ej: '352 = 3 centenas + 5 decenas + 2 unidades = 300 + 50 + 2' },
          { t: 'Comparar números', d: '🐊', p: ['Para comparar dos números, primero miramos las centenas; si son iguales, las decenas; y si también son iguales, las unidades.', 'Usamos los signos > (mayor que), < (menor que) e = (igual). La boca abierta del signo siempre mira hacia el número mayor.'], ej: '452 > 425 porque tienen 4 centenas, pero 5 decenas es más que 2.' }
        ],
        quiz: [
          ['¿Cuántos dígitos distintos existen?', ['9', '10', '100'], 1],
          ['En el número 748, ¿qué valor tiene el 4?', ['4 unidades', '4 decenas (40)', '4 centenas (400)'], 1],
          ['¿Cuántas decenas forman una centena?', ['10', '100', '5'], 0],
          ['¿Cuál es correcto?', ['315 > 351', '315 < 351', '315 = 351'], 1]
        ]
      },
      {
        id: 'suma-resta',
        titulo: 'Sumar y restar',
        nivel: 'primaria',
        grado: '1.º a 3.º de primaria',
        paginas: [
          { t: '¿Qué es sumar?', d: '🥭➕🥭', p: ['{Sumar} es juntar cantidades. Los números que se suman se llaman sumandos y el resultado se llama suma o total.', 'El orden no cambia el resultado: 3 + 5 es lo mismo que 5 + 3.'], ej: 'Tengo 4 mangos y me regalan 3: 4 + 3 = 7 mangos.' },
          { t: 'Sumar llevando', d: '🧮', p: ['Para sumar números grandes los ponemos uno debajo del otro y empezamos por las unidades.', 'Si una columna da 10 o más, escribimos las unidades y «llevamos» la decena a la columna siguiente.'], ej: '  47\n+ 38\n────\n  85   (7 + 8 = 15: escribo 5 y llevo 1)' },
          { t: 'Restar', d: '🍪➖🍪', p: ['{Restar} es quitar una cantidad de otra. El número del que quitamos es el minuendo, el que quitamos es el sustraendo y el resultado es la diferencia.', 'Si arriba hay un número más pequeño, pedimos prestada una decena a la columna de al lado.'], ej: '  52\n− 17\n────\n  35   (2 no alcanza para 7: 12 − 7 = 5, y 4 − 1 = 3)' }
        ],
        quiz: [
          ['¿Cuánto es 26 + 15?', ['31', '41', '311'], 1],
          ['En una resta, ¿cómo se llama el resultado?', ['Suma', 'Diferencia', 'Producto'], 1],
          ['¿Cuánto es 60 − 24?', ['36', '44', '46'], 0],
          ['¿Es verdad que 9 + 4 = 4 + 9?', ['Sí, el orden no cambia la suma', 'No, da distinto', 'Solo a veces'], 0]
        ]
      },
      {
        id: 'multiplicacion',
        titulo: 'La multiplicación',
        nivel: 'primaria',
        grado: '3.º y 4.º de primaria',
        paginas: [
          { t: 'Una suma que se repite', d: '🚗🚗🚗', p: ['{Multiplicar} es una forma rápida de sumar el mismo número muchas veces.', 'Los números que se multiplican se llaman factores y el resultado se llama producto.'], ej: '3 carros con 4 ruedas cada uno: 4 + 4 + 4 = 3 × 4 = 12 ruedas.' },
          { t: 'Las tablas de multiplicar', d: '📋', p: ['Aprender las tablas del 1 al 10 te ayuda a multiplicar sin contar con los dedos.', 'Truco: multiplicar por 10 es agregar un cero al final. Y el orden no cambia el producto: 6 × 7 = 7 × 6 = 42.'], ej: '5 × 10 = 50     8 × 10 = 80     12 × 10 = 120' },
          { t: 'Multiplicar números grandes', d: '✖️', p: ['Para multiplicar un número grande por uno de una cifra, multiplicamos cada dígito empezando por las unidades y llevamos lo que sobre, como en la suma.'], ej: '  23\n×  4\n────\n  92   (4 × 3 = 12: escribo 2, llevo 1; 4 × 2 = 8 + 1 = 9)' }
        ],
        quiz: [
          ['¿Cuánto es 6 × 4?', ['10', '24', '64'], 1],
          ['¿Cómo se llama el resultado de una multiplicación?', ['Producto', 'Cociente', 'Suma'], 0],
          ['¿Cuánto es 15 × 10?', ['150', '25', '1 510'], 0],
          ['¿Cuánto es 32 × 3?', ['66', '96', '35'], 1]
        ]
      },
      {
        id: 'division',
        titulo: 'La división',
        nivel: 'primaria',
        grado: '4.º de primaria',
        paginas: [
          { t: 'Repartir en partes iguales', d: '🍬👧👦', p: ['{Dividir} es repartir una cantidad en partes iguales.', 'El número que repartimos es el dividendo, entre cuántos lo repartimos es el divisor y lo que le toca a cada uno es el cociente.'], ej: '12 caramelos entre 3 niños: 12 ÷ 3 = 4 caramelos para cada uno.' },
          { t: 'La división y la multiplicación son familia', d: '🔁', p: ['Dividir es la operación contraria a multiplicar. Para resolver 20 ÷ 5 pregúntate: ¿qué número por 5 da 20?', 'Por eso, saber las tablas de multiplicar te ayuda muchísimo a dividir.'], ej: '20 ÷ 5 = 4   porque   4 × 5 = 20' },
          { t: 'Cuando sobra algo: el residuo', d: '🍪', p: ['A veces el reparto no es exacto y sobra algo. Lo que sobra se llama {residuo}, y siempre es menor que el divisor.', 'Comprobación: divisor × cociente + residuo = dividendo.'], ej: '17 ÷ 5 = 3 y sobran 2   →   5 × 3 + 2 = 17' }
        ],
        quiz: [
          ['¿Cuánto es 18 ÷ 6?', ['3', '12', '24'], 0],
          ['¿Cómo se llama lo que sobra en una división?', ['Divisor', 'Residuo', 'Producto'], 1],
          ['¿Qué operación ayuda a comprobar una división?', ['La suma', 'La multiplicación', 'La resta'], 1],
          ['¿Cuánto es 23 ÷ 4?', ['5 y sobran 3', '6 exactos', '4 y sobran 7'], 0]
        ]
      },
      {
        id: 'fracciones',
        titulo: 'Las fracciones',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'Partes de un entero', d: '🍕', p: ['Una {fracción} representa partes iguales de algo completo.', 'Tiene dos números: el de abajo, el denominador, dice en cuántas partes se dividió el entero; el de arriba, el numerador, dice cuántas partes tomamos.'], ej: 'Una pizza en 8 pedazos y me como 3: comí 3/8 de la pizza.' },
          { t: 'Fracciones equivalentes', d: '🟰', p: ['Dos fracciones son equivalentes cuando representan la misma cantidad aunque se escriban distinto.', 'Si multiplicas o divides el numerador y el denominador por el mismo número, obtienes una fracción equivalente.'], ej: '1/2 = 2/4 = 4/8   (la mitad es la mitad, la cortes como la cortes)' },
          { t: 'Sumar fracciones', d: '➕', p: ['Si tienen el mismo denominador, se suman los numeradores y el denominador se queda igual.', 'Si tienen denominadores distintos, primero las convertimos en equivalentes con el mismo denominador.'], ej: '2/7 + 3/7 = 5/7        1/2 + 1/4 = 2/4 + 1/4 = 3/4' }
        ],
        quiz: [
          ['En 3/5, ¿cuál es el denominador?', ['3', '5', '8'], 1],
          ['¿Qué fracción es equivalente a 1/2?', ['2/4', '1/4', '2/3'], 0],
          ['¿Cuánto es 1/6 + 4/6?', ['5/12', '5/6', '4/36'], 1],
          ['Si una barra se divide en 4 partes y tomo todas, ¿cuánto tomé?', ['4/4, el entero', '1/4', '0/4'], 0]
        ]
      },
      {
        id: 'ecuaciones',
        titulo: 'Ecuaciones de primer grado',
        nivel: 'secundaria',
        grado: '1.º y 2.º de secundaria',
        paginas: [
          { t: '¿Qué es una ecuación?', d: '⚖️', p: ['Una {ecuación} es una igualdad con un valor desconocido, que llamamos incógnita y escribimos con una letra, casi siempre x.', 'Resolverla es encontrar el número que hace verdadera la igualdad. Imagínala como una balanza en equilibrio.'], ej: 'x + 5 = 12   →   x = 7, porque 7 + 5 = 12' },
          { t: 'Despejar la x', d: '🔑', p: ['Para despejar la x hacemos lo mismo en los dos lados de la igualdad, así la balanza sigue en equilibrio.', 'Lo que suma pasa restando, lo que resta pasa sumando, lo que multiplica pasa dividiendo y lo que divide pasa multiplicando.'], ej: '3x − 4 = 11\n3x = 11 + 4\n3x = 15\nx = 15 ÷ 3 = 5' },
          { t: 'Comprobar la respuesta', d: '✅', p: ['Siempre puedes comprobar: cambia la x por tu resultado y mira si los dos lados dan igual.', 'Las ecuaciones sirven para resolver problemas de la vida real, como calcular precios o tiempos.'], ej: 'Si x = 5 en 3x − 4 = 11:   3 × 5 − 4 = 15 − 4 = 11 ✔️' }
        ],
        quiz: [
          ['Resuelve: x + 9 = 15', ['x = 6', 'x = 24', 'x = 9'], 0],
          ['Resuelve: 4x = 28', ['x = 24', 'x = 7', 'x = 32'], 1],
          ['Resuelve: 2x + 3 = 13', ['x = 8', 'x = 5', 'x = 10'], 1],
          ['¿Cómo se llama el valor desconocido de una ecuación?', ['Incógnita', 'Coeficiente', 'Residuo'], 0]
        ]
      }
    ]
  },
  {
    id: 'lengua',
    nombre: 'Lengua Española',
    emoji: '✏️',
    color: 12,
    desc: 'Letras, palabras, acentos, puntuación y oraciones.',
    unidades: [
      {
        id: 'abecedario',
        titulo: 'El abecedario y las sílabas',
        nivel: 'primaria',
        grado: '1.º y 2.º de primaria',
        paginas: [
          { t: 'Nuestro abecedario', d: '🔤', p: ['El {abecedario} español tiene 27 letras, de la A a la Z. Una de ellas es muy nuestra: la ñ, de niño y de piña.', 'Además existen los dígrafos ch y ll, que son dos letras que juntas forman un solo sonido.'], ej: 'a b c d e f g h i j k l m n ñ o p q r s t u v w x y z' },
          { t: 'Vocales y consonantes', d: '🗣️', p: ['Las letras se dividen en vocales y consonantes. Las vocales son cinco: a, e, i, o, u. Suenan solas, con la boca abierta.', 'Las demás son consonantes: necesitan una vocal para sonar bien.'], ej: 'En «sapo»: s y p son consonantes; a y o son vocales.' },
          { t: 'Las sílabas', d: '👏', p: ['Una {sílaba} es cada golpe de voz con que decimos una palabra. Puedes contarlas aplaudiendo.', 'Según cuántas sílabas tienen, las palabras son monosílabas (1), bisílabas (2), trisílabas (3) o polisílabas (4 o más).'], ej: 'sol (1) · ca-sa (2) · pe-lo-ta (3) · ma-ri-po-sa (4)' }
        ],
        quiz: [
          ['¿Cuántas letras tiene el abecedario español?', ['26', '27', '30'], 1],
          ['¿Cuántas vocales hay?', ['5', '7', '3'], 0],
          ['¿Cuántas sílabas tiene «cocodrilo»?', ['3', '4', '5'], 1],
          ['¿Qué letra es una vocal?', ['m', 'u', 'r'], 1]
        ]
      },
      {
        id: 'sustantivo-adjetivo',
        titulo: 'El sustantivo y el adjetivo',
        nivel: 'primaria',
        grado: '2.º y 3.º de primaria',
        paginas: [
          { t: 'El sustantivo', d: '🏠🐶👩', p: ['El {sustantivo} es la palabra que nombra personas, animales, cosas, lugares o ideas.', 'Los sustantivos comunes nombran de forma general (ciudad, perro). Los propios nombran a uno en particular y se escriben con mayúscula (Santiago, Firulais).'], ej: 'Comunes: niña, río, mesa   ·   Propios: Ana, Amazonas, Montevideo' },
          { t: 'Género y número', d: '👦👧', p: ['Los sustantivos tienen género (masculino o femenino) y número (singular si es uno, plural si son varios).', 'Para formar el plural casi siempre agregamos -s o -es.'], ej: 'gato → gata (género)   ·   flor → flores (número)' },
          { t: 'El adjetivo', d: '🌈', p: ['El {adjetivo} acompaña al sustantivo y dice cómo es: su color, tamaño, forma o cualidad.', 'El adjetivo concuerda con el sustantivo: tiene su mismo género y número.'], ej: 'casa blanca · perros juguetones · niña alegre' }
        ],
        quiz: [
          ['¿Cuál es un sustantivo propio?', ['montaña', 'Lucía', 'ciudad'], 1],
          ['En «el árbol alto», ¿cuál es el adjetivo?', ['el', 'árbol', 'alto'], 2],
          ['¿Cuál es el plural de «lápiz»?', ['lápizs', 'lápices', 'lápiz'], 1],
          ['¿Qué nombra un sustantivo?', ['Acciones', 'Personas, animales, cosas o lugares', 'Cómo son las cosas'], 1]
        ]
      },
      {
        id: 'verbo',
        titulo: 'El verbo y los tiempos verbales',
        nivel: 'primaria',
        grado: '3.º y 4.º de primaria',
        paginas: [
          { t: 'Palabras de acción', d: '🏃‍♀️💤🍽️', p: ['El {verbo} es la palabra que expresa acciones (correr, comer) o estados (estar, ser).', 'En el diccionario los verbos aparecen en infinitivo, que termina en -ar, -er o -ir.'], ej: 'cantar (1.ª conjugación) · comer (2.ª) · vivir (3.ª)' },
          { t: 'Pasado, presente y futuro', d: '⏮️⏺️⏭️', p: ['El verbo nos dice cuándo ocurre la acción.', 'Presente: ocurre ahora. Pasado: ya ocurrió. Futuro: va a ocurrir.'], ej: 'Ayer jugué · Hoy juego · Mañana jugaré' },
          { t: '¿Quién hace la acción?', d: '👤👥', p: ['El verbo también cambia según la persona que realiza la acción: yo, tú, él o ella, nosotros, ustedes, ellos.', 'Cambiar el verbo según la persona y el tiempo se llama conjugar.'], ej: 'yo canto · tú cantas · ella canta · nosotros cantamos · ellos cantan' }
        ],
        quiz: [
          ['¿Cuál es un verbo?', ['saltar', 'feliz', 'mesa'], 0],
          ['«Mañana viajaré» está en…', ['Pasado', 'Presente', 'Futuro'], 2],
          ['¿En qué terminan los infinitivos?', ['-ar, -er, -ir', '-ando, -iendo', '-mente'], 0],
          ['¿Cuál es correcto?', ['nosotros come', 'nosotros comemos', 'nosotros comí'], 1]
        ]
      },
      {
        id: 'acentuacion',
        titulo: 'La acentuación',
        nivel: 'primaria',
        grado: '4.º y 5.º de primaria',
        paginas: [
          { t: 'La sílaba tónica', d: '🔊', p: ['En cada palabra hay una sílaba que pronunciamos con más fuerza: la sílaba tónica.', 'A veces esa fuerza se marca con una rayita llamada {tilde}, y a veces no. Las reglas nos dicen cuándo ponerla.'], ej: 'can-CIÓN · CA-sa · PÁ-ja-ro' },
          { t: 'Agudas, llanas y esdrújulas', d: '1️⃣2️⃣3️⃣', p: ['Agudas: la fuerza está en la última sílaba. Llevan tilde si terminan en n, s o vocal.', 'Llanas (o graves): la fuerza está en la penúltima. Llevan tilde si NO terminan en n, s o vocal.', 'Esdrújulas: la fuerza está en la antepenúltima. ¡Siempre llevan tilde!'], ej: 'Agudas: sofá, camión, reloj · Llanas: árbol, lápiz, mesa · Esdrújulas: música, sábado' },
          { t: 'La tilde que distingue', d: '🎯', p: ['Algunas palabras de una sílaba llevan tilde para no confundirse con otras que se escriben igual. Se llama tilde diacrítica.'], ej: 'tú (persona) / tu (de ti) · él (persona) / el (artículo) · sí (afirmar) / si (condición) · más (cantidad) / mas (pero)' }
        ],
        quiz: [
          ['«Corazón» es una palabra…', ['Aguda', 'Llana', 'Esdrújula'], 0],
          ['¿Qué palabras llevan tilde siempre?', ['Las agudas', 'Las llanas', 'Las esdrújulas'], 2],
          ['¿Cuál está bien escrita?', ['arbol', 'árbol', 'arból'], 1],
          ['«Él vino» lleva tilde porque…', ['Es un pronombre (persona)', 'Es esdrújula', 'Termina en vocal'], 0]
        ]
      },
      {
        id: 'puntuacion',
        titulo: 'Los signos de puntuación',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'El punto y la coma', d: '⏺️', p: ['Los signos de {puntuación} ordenan lo que escribimos para que se entienda.', 'El punto marca una pausa larga y el final de una idea. La coma marca una pausa corta y separa los elementos de una lista.'], ej: 'Compré pan, queso, jugo y manzanas. Luego volví a casa.' },
          { t: 'Preguntas y exclamaciones', d: '❓❗', p: ['En español los signos de pregunta y de exclamación se abren y se cierran: ¿…? y ¡…!', 'Es algo especial de nuestro idioma: en inglés solo se usa el de cierre.'], ej: '¿Vienes a la playa?   ¡Qué alegría verte!' },
          { t: 'Dos puntos y comillas', d: '🗨️', p: ['Los dos puntos anuncian algo: una lista, una explicación o lo que alguien dice.', 'Las comillas encierran las palabras exactas de otra persona o un título.'], ej: 'Mamá dijo: «Lávate las manos antes de comer».' }
        ],
        quiz: [
          ['¿Qué signo separa los elementos de una lista?', ['El punto', 'La coma', 'Las comillas'], 1],
          ['¿Cuál está bien escrita?', ['Cómo estás?', '¿Cómo estás?', '¿Cómo estás¿'], 1],
          ['¿Qué signo anuncia una lista o lo que alguien dice?', ['Los dos puntos', 'La coma', 'El punto final'], 0],
          ['Las comillas sirven para…', ['Hacer preguntas', 'Citar palabras exactas', 'Terminar un párrafo'], 1]
        ]
      },
      {
        id: 'oracion',
        titulo: 'La oración: sujeto y predicado',
        nivel: 'secundaria',
        grado: '1.º y 2.º de secundaria',
        paginas: [
          { t: '¿Qué es una oración?', d: '🧩', p: ['Una {oración} es un grupo de palabras con sentido completo. Empieza con mayúscula y termina con punto.', 'Casi todas las oraciones tienen dos partes: el sujeto y el predicado.'], ej: 'Mi hermana / estudia medicina en Santiago.' },
          { t: 'El sujeto', d: '👤', p: ['El {sujeto} es quien realiza la acción o de quien se habla. Para encontrarlo, pregúntale al verbo «¿quién?».', 'Su palabra más importante, el núcleo, es un sustantivo o un pronombre. A veces el sujeto no aparece: se llama sujeto tácito.'], ej: '¿Quién estudia? → Mi hermana (núcleo: hermana)\n«Llegamos tarde» → sujeto tácito: nosotros' },
          { t: 'El predicado', d: '🎬', p: ['El {predicado} es lo que se dice del sujeto. Su núcleo siempre es el verbo.', 'Sujeto y verbo concuerdan: tienen el mismo número y persona.'], ej: 'Los niños / juegan fútbol en el parque.  (núcleo del predicado: juegan)' }
        ],
        quiz: [
          ['En «El perro ladra fuerte», ¿cuál es el sujeto?', ['ladra fuerte', 'El perro', 'fuerte'], 1],
          ['¿Cuál es el núcleo del predicado?', ['El sustantivo', 'El verbo', 'El adjetivo'], 1],
          ['En «Cantamos el himno», el sujeto es…', ['Tácito (nosotros)', 'el himno', 'Cantamos'], 0],
          ['¿Qué pregunta ayuda a encontrar el sujeto?', ['¿Dónde?', '¿Quién?', '¿Cuándo?'], 1]
        ]
      }
    ]
  }
];

window.ESTUDIO.push(
  {
    id: 'naturales',
    nombre: 'Ciencias Naturales',
    emoji: '🔬',
    color: 14,
    desc: 'Seres vivos, cuerpo humano, materia, espacio y célula.',
    unidades: [
      {
        id: 'seres-vivos',
        titulo: 'Seres vivos y seres no vivos',
        nivel: 'primaria',
        grado: '1.º y 2.º de primaria',
        paginas: [
          { t: '¿Qué tiene vida?', d: '🌱🐞🪨', p: ['A nuestro alrededor hay seres vivos, como las plantas, los animales y las personas, y seres no vivos, como las piedras, el agua o una silla.', 'Los seres vivos cumplen un {ciclo de vida}: nacen, crecen, se reproducen y mueren.'], ej: 'Vivo: un perro, un mango, tú. No vivo: una roca, el aire, un juguete.' },
          { t: 'Lo que hacen los seres vivos', d: '🍃💧', p: ['Todos los seres vivos se alimentan, respiran, crecen, se reproducen y responden a lo que pasa a su alrededor.', 'Una planta, por ejemplo, gira sus hojas hacia la luz del sol.'], ej: 'Un girasol busca el sol · un gato se aleja del agua · tú sientes frío y te abrigas.' },
          { t: 'Animales y plantas', d: '🐄🌳', p: ['Los animales se mueven de un lugar a otro y comen otros seres vivos.', 'Las plantas no se desplazan y fabrican su propio alimento con la luz del sol.', 'Los animales pueden ser {herbívoros|herbívoro} (comen plantas), carnívoros (comen carne) u omnívoros (comen de todo).'], ej: 'Vaca: herbívora · león: carnívoro · cerdo: omnívoro' }
        ],
        quiz: [
          ['¿Cuál es un ser vivo?', ['Una piedra', 'Un árbol', 'Una mesa'], 1],
          ['¿Qué hacen TODOS los seres vivos?', ['Volar', 'Nacer, crecer y reproducirse', 'Hablar'], 1],
          ['Un animal que come plantas es…', ['Carnívoro', 'Herbívoro', 'Omnívoro'], 1],
          ['¿Cómo consiguen su alimento las plantas?', ['Cazando', 'Lo fabrican con la luz del sol', 'No se alimentan'], 1]
        ]
      },
      {
        id: 'plantas',
        titulo: 'Las plantas',
        nivel: 'primaria',
        grado: '2.º y 3.º de primaria',
        paginas: [
          { t: 'Las partes de una planta', d: '🌷', p: ['La raíz sujeta la planta al suelo y absorbe el agua y los minerales.', 'El tallo la sostiene y lleva el agua hacia arriba. Las hojas fabrican el alimento. Las flores producen las semillas, que a veces quedan dentro de un fruto.'], ej: 'raíz → tallo → hojas → flor → fruto con semillas' },
          { t: 'La fotosíntesis', d: '☀️🍃', p: ['Las plantas hacen su comida en las hojas gracias a la {fotosíntesis}: usan la luz del sol, el agua y un gas del aire llamado dióxido de carbono.', 'Las hojas son verdes por la clorofila, que atrapa la luz. Al final, las plantas sueltan oxígeno, ¡el que respiramos nosotros!'], ej: 'luz + agua + dióxido de carbono → alimento + oxígeno' },
          { t: 'De semilla a planta', d: '🌰➡️🌱➡️🌳', p: ['Cuando una semilla tiene agua, aire y la temperatura adecuada, germina: le sale una raíz y luego un tallito.', 'Muchas plantas necesitan ayuda de las abejas, las mariposas o el viento para llevar el polen de flor en flor.'], ej: 'La {polinización} de las abejas ayuda a que haya frutas como el mango y el aguacate.' }
        ],
        quiz: [
          ['¿Qué parte absorbe el agua del suelo?', ['Las hojas', 'La raíz', 'La flor'], 1],
          ['¿Qué gas sueltan las plantas en la fotosíntesis?', ['Oxígeno', 'Humo', 'Vapor'], 0],
          ['¿Por qué las hojas son verdes?', ['Por la clorofila', 'Por el agua', 'Por la tierra'], 0],
          ['¿Quiénes ayudan a llevar el polen?', ['Las piedras', 'Las abejas y el viento', 'Las raíces'], 1]
        ]
      },
      {
        id: 'cuerpo-humano',
        titulo: 'El cuerpo humano y sus sistemas',
        nivel: 'primaria',
        grado: '3.º y 4.º de primaria',
        paginas: [
          { t: 'Un equipo que trabaja junto', d: '🧍', p: ['Nuestro cuerpo está formado por órganos que trabajan en equipo. Un grupo de órganos que hace una tarea se llama {sistema}.', 'El sistema óseo (los huesos) y el muscular (los músculos) nos sostienen y nos permiten movernos.'], ej: 'Tenemos unos 206 huesos y más de 600 músculos.' },
          { t: 'Comer y respirar', d: '🍎🫁', p: ['El sistema digestivo transforma la comida en nutrientes: boca, esófago, estómago e intestinos.', 'El sistema respiratorio toma el oxígeno del aire: nariz, tráquea y pulmones.'], ej: 'Cuando respiras, los pulmones se llenan de aire como dos globos.' },
          { t: 'Corazón y cerebro', d: '❤️🧠', p: ['El sistema circulatorio lleva la sangre por todo el cuerpo: el corazón es la bomba y las venas y arterias son los caminos.', 'El sistema nervioso, con el cerebro al mando, controla todo lo que hacemos, sentimos y pensamos.'], ej: 'Tu corazón late unas 100 000 veces al día.' }
        ],
        quiz: [
          ['¿Qué órgano bombea la sangre?', ['Los pulmones', 'El corazón', 'El estómago'], 1],
          ['¿A qué sistema pertenecen los pulmones?', ['Digestivo', 'Respiratorio', 'Óseo'], 1],
          ['¿Quién controla todo el cuerpo?', ['El cerebro', 'El hígado', 'Los huesos'], 0],
          ['¿Qué hace el sistema digestivo?', ['Mueve los huesos', 'Transforma la comida en nutrientes', 'Lleva el aire'], 1]
        ]
      },
      {
        id: 'materia',
        titulo: 'La materia y sus estados',
        nivel: 'primaria',
        grado: '4.º y 5.º de primaria',
        paginas: [
          { t: '¿Qué es la materia?', d: '🧊💧☁️', p: ['La {materia} es todo lo que ocupa un lugar en el espacio y tiene masa: el agua, el aire, tu cuerpo, una piedra.', 'La materia se presenta en tres estados principales: sólido, líquido y gaseoso.'], ej: 'Hielo (sólido) · agua (líquido) · vapor (gas)' },
          { t: 'Cómo es cada estado', d: '🔍', p: ['Los sólidos tienen forma y volumen fijos. Los líquidos tienen volumen fijo pero toman la forma del recipiente. Los gases no tienen forma ni volumen fijos: se expanden por todo el espacio.'], ej: 'El jugo toma la forma del vaso; el olor del café llena toda la cocina.' },
          { t: 'Los cambios de estado', d: '🌡️', p: ['Con calor o con frío la materia cambia de estado.', 'Fusión: de sólido a líquido. Evaporación: de líquido a gas. Condensación: de gas a líquido. Solidificación: de líquido a sólido.'], ej: 'Un helado al sol se derrite (fusión) · gotitas en un vaso frío (condensación)' }
        ],
        quiz: [
          ['¿En qué estado está el vapor de agua?', ['Sólido', 'Líquido', 'Gaseoso'], 2],
          ['¿Cómo se llama pasar de sólido a líquido?', ['Fusión', 'Condensación', 'Evaporación'], 0],
          ['¿Qué estado toma la forma del recipiente con volumen fijo?', ['Sólido', 'Líquido', 'Gaseoso'], 1],
          ['Las gotitas en un vaso con hielo se forman por…', ['Fusión', 'Condensación', 'Solidificación'], 1]
        ]
      },
      {
        id: 'sistema-solar',
        titulo: 'El sistema solar',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'Nuestra estrella: el Sol', d: '☀️', p: ['El Sol es una {estrella}: una enorme bola de gases muy calientes que da luz y calor.', 'A su alrededor giran ocho planetas, sus lunas, asteroides y cometas. Todo eso forma el sistema solar.'], ej: 'La luz del Sol tarda unos 8 minutos en llegar a la Tierra.' },
          { t: 'Los ocho planetas', d: '🪐', p: ['En orden desde el Sol: Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.', 'Los cuatro primeros son rocosos. Los otros cuatro son gigantes de gas o hielo. Júpiter es el más grande y Saturno tiene los anillos más famosos.'], ej: 'Truco: «Mi Vieja Tía Marta Juega Siempre Una Nota» (Me-Ve-Ti-Ma-Ju-Sa-Ur-Ne)' },
          { t: 'Movimientos de la Tierra', d: '🌍🔄', p: ['{Rotación}: la Tierra gira sobre sí misma en unas 24 horas, y así se forman el día y la noche.', 'Traslación: la Tierra da una vuelta completa alrededor del Sol en unos 365 días, es decir, un año.'], ej: 'Plutón ya no se considera planeta: desde 2006 es un planeta enano.' }
        ],
        quiz: [
          ['¿Qué es el Sol?', ['Un planeta', 'Una estrella', 'Una luna'], 1],
          ['¿Cuál es el planeta más grande?', ['Saturno', 'Júpiter', 'La Tierra'], 1],
          ['¿Qué movimiento produce el día y la noche?', ['Rotación', 'Traslación', 'Ninguno'], 0],
          ['¿Cuántos planetas tiene el sistema solar?', ['Ocho', 'Nueve', 'Siete'], 0]
        ]
      },
      {
        id: 'celula',
        titulo: 'La célula',
        nivel: 'secundaria',
        grado: '1.º y 2.º de secundaria',
        paginas: [
          { t: 'La unidad de la vida', d: '🔬', p: ['La {célula} es la parte más pequeña de un ser vivo que tiene vida propia. Todos los seres vivos están formados por células.', 'Algunos seres tienen una sola célula (unicelulares, como las bacterias) y otros tienen millones (pluricelulares, como nosotros).'], ej: 'El cuerpo humano tiene alrededor de 30 billones de células.' },
          { t: 'Las partes de la célula', d: '🥚', p: ['La membrana celular la rodea y controla lo que entra y sale. El citoplasma es el líquido donde están los organelos. El núcleo guarda el ADN, las instrucciones de la célula.', 'Las mitocondrias producen la energía que la célula necesita.'], ej: 'membrana · citoplasma · núcleo · mitocondrias' },
          { t: 'Célula animal y vegetal', d: '🐾🌿', p: ['La célula vegetal tiene dos cosas que la animal no tiene: una pared celular rígida que le da forma, y los cloroplastos, donde ocurre la fotosíntesis.', 'Las células procariotas, como las bacterias, no tienen núcleo; las eucariotas, como las nuestras, sí.'], ej: 'Solo vegetal: pared celular y cloroplastos · En ambas: membrana, citoplasma y núcleo' }
        ],
        quiz: [
          ['¿Dónde está el ADN de la célula?', ['En la membrana', 'En el núcleo', 'En la pared celular'], 1],
          ['¿Qué tiene la célula vegetal que no tiene la animal?', ['Núcleo', 'Cloroplastos y pared celular', 'Citoplasma'], 1],
          ['Un ser de una sola célula es…', ['Pluricelular', 'Unicelular', 'Vegetal'], 1],
          ['¿Qué organelo produce energía?', ['La mitocondria', 'El cloroplasto', 'La membrana'], 0]
        ]
      }
    ]
  },
  {
    id: 'mundo',
    nombre: 'Historia y Geografía del Mundo',
    corto: 'Historia del Mundo',
    emoji: '🌍',
    color: 5,
    desc: 'Comunidad, continentes, civilizaciones y la historia de América y el mundo.',
    unidades: [
      {
        id: 'comunidad',
        titulo: 'Mi familia y mi comunidad',
        nivel: 'primaria',
        grado: '1.º y 2.º de primaria',
        paginas: [
          { t: 'La familia', d: '👨‍👩‍👧‍👦', p: ['La {familia} es el primer grupo al que pertenecemos. Nos cuida, nos enseña y nos quiere.', 'Hay familias de muchas formas: grandes, pequeñas, con abuelos, tíos o primos. Todas son importantes.'], ej: 'En la familia compartimos tareas: poner la mesa, ordenar, ayudar a los más pequeños.' },
          { t: 'La comunidad', d: '🏘️', p: ['La comunidad es el grupo de personas que vive en un mismo lugar, como tu barrio, tu campo o tu ciudad.', 'En ella hay lugares que nos sirven a todos: la escuela, el centro de salud, el parque, los templos, las tiendas del barrio.'], ej: 'Los bomberos, maestros, médicos y agricultores trabajan para la comunidad.' },
          { t: 'Derechos y deberes', d: '🤝', p: ['Todos los niños y niñas tienen derechos: a la educación, la salud, el juego y a vivir en familia.', 'También tenemos deberes: respetar a los demás, cuidar los espacios de todos y cumplir las normas para vivir en armonía.'], ej: 'Derecho: ir a la escuela · Deber: llegar a tiempo y respetar a los compañeros' }
        ],
        quiz: [
          ['¿Cuál es el primer grupo al que pertenecemos?', ['La escuela', 'La familia', 'El equipo'], 1],
          ['¿Qué es una comunidad?', ['Personas que viven en un mismo lugar', 'Un solo edificio', 'Un país lejano'], 0],
          ['¿Cuál es un derecho de los niños?', ['Trabajar todo el día', 'La educación', 'Manejar un carro'], 1],
          ['¿Cuál es un deber?', ['Respetar a los demás', 'Ensuciar el parque', 'Gritar en clase'], 0]
        ]
      },
      {
        id: 'continentes',
        titulo: 'Continentes y océanos',
        nivel: 'primaria',
        grado: '3.º y 4.º de primaria',
        paginas: [
          { t: 'El planeta azul', d: '🌍', p: ['Casi tres cuartas partes de la Tierra están cubiertas de agua. Por eso desde el espacio se ve azul.', 'Las grandes extensiones de tierra se llaman {continentes|continente}.'], ej: 'Agua: unas 3/4 partes · Tierra firme: unas 1/4 parte' },
          { t: 'Los continentes', d: '🗺️', p: ['Normalmente se cuentan seis continentes: América, Europa, Asia, África, Oceanía y la Antártida.', 'Asia es el más grande y el más poblado. Todos los países de Latinoamérica están en el continente americano.'], ej: 'Algunos libros cuentan siete, porque dividen América en América del Norte y del Sur.' },
          { t: 'Los océanos', d: '🌊', p: ['Los océanos son cinco: Pacífico, Atlántico, Índico, Ártico y Antártico (o Austral).', 'El Pacífico es el más grande y el más profundo. El Atlántico separa a América de Europa y de África.'], ej: 'Para ubicarnos en un mapa usamos los puntos cardinales: norte, sur, este y oeste.' }
        ],
        quiz: [
          ['¿Cuál es el continente más grande?', ['África', 'Asia', 'América'], 1],
          ['¿Cuál es el océano más grande?', ['Atlántico', 'Índico', 'Pacífico'], 2],
          ['¿En qué continente están México, Colombia y Argentina?', ['Europa', 'América', 'África'], 1],
          ['¿Qué cubre la mayor parte de la Tierra?', ['El agua', 'Los desiertos', 'Los bosques'], 0]
        ]
      },
      {
        id: 'civilizaciones-antiguas',
        titulo: 'Las primeras civilizaciones',
        nivel: 'primaria',
        grado: '4.º y 5.º de primaria',
        paginas: [
          { t: 'Junto a los ríos', d: '🌾🏞️', p: ['Hace miles de años, muchas personas dejaron de ser nómadas y se quedaron a vivir junto a los ríos, donde podían sembrar. Así nacieron las primeras ciudades y las primeras {civilizaciones|civilización}.', 'Una de las más antiguas fue Mesopotamia, entre los ríos Tigris y Éufrates, en lo que hoy es Irak.'], ej: 'Mesopotamia significa «tierra entre ríos».' },
          { t: 'Mesopotamia: la escritura', d: '🏺✍️', p: ['En Mesopotamia, los sumerios inventaron una de las primeras formas de escritura, hace unos 5 000 años. Escribían marcando tablillas de barro con una cuña: por eso se llama escritura cuneiforme.', 'También usaron la rueda y crearon leyes escritas, como el Código de Hammurabi.'], ej: 'La invención de la escritura marca el comienzo de la Historia.' },
          { t: 'Egipto: el regalo del Nilo', d: '🐫🔺', p: ['En el norte de África, junto al río Nilo, creció la civilización egipcia. Cada año el río se desbordaba y dejaba la tierra fértil para sembrar.', 'Sus reyes, los faraones, construyeron enormes pirámides como tumbas. Escribían con dibujos llamados {jeroglíficos|jeroglífico} y conservaban los cuerpos como momias.'], ej: 'Las pirámides de Guiza tienen más de 4 500 años.' }
        ],
        quiz: [
          ['¿Entre qué ríos estaba Mesopotamia?', ['Tigris y Éufrates', 'Nilo y Amazonas', 'Danubio y Rin'], 0],
          ['¿Cómo se llama la escritura de Mesopotamia?', ['Jeroglífica', 'Cuneiforme', 'Latina'], 1],
          ['¿Qué río fue clave para Egipto?', ['El Nilo', 'El Tigris', 'El Misisipi'], 0],
          ['¿Cómo se llamaban los reyes de Egipto?', ['Emperadores', 'Faraones', 'Caciques'], 1]
        ]
      },
      {
        id: 'grecia-roma',
        titulo: 'Grecia y Roma',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'La antigua Grecia', d: '🏛️', p: ['Los antiguos griegos vivían en ciudades independientes llamadas polis. En Atenas nació la {democracia}: los ciudadanos votaban para tomar decisiones.', 'Hay que decir que en esa democracia no votaban las mujeres ni los esclavos.'], ej: 'Democracia viene del griego: «demos» (pueblo) y «kratos» (poder).' },
          { t: 'Ideas que llegan hasta hoy', d: '🏅🤔', p: ['Los griegos crearon los Juegos Olímpicos, en honor a sus dioses, y pensadores como Sócrates, Platón y Aristóteles hicieron preguntas sobre la vida que todavía estudiamos.', 'Muchas palabras científicas vienen del griego: geografía, biología, teléfono.'], ej: 'Los primeros Juegos Olímpicos registrados se hicieron en el año 776 a. C.' },
          { t: 'El Imperio romano', d: '🦅🛣️', p: ['Roma empezó como una pequeña ciudad en Italia y llegó a gobernar un enorme {imperio} alrededor del mar Mediterráneo.', 'Los romanos construyeron calzadas, puentes y acueductos. Su idioma, el latín, dio origen al español, el portugués, el francés y el italiano.', 'El Imperio romano de Occidente cayó en el año 476.'], ej: 'Palabras latinas: «aqua» → agua · «schola» → escuela · «familia» → familia' }
        ],
        quiz: [
          ['¿En qué ciudad griega nació la democracia?', ['Esparta', 'Atenas', 'Roma'], 1],
          ['¿Qué crearon los griegos?', ['Los Juegos Olímpicos', 'La imprenta', 'El teléfono'], 0],
          ['¿De qué idioma viene el español?', ['Del griego', 'Del latín', 'Del árabe'], 1],
          ['¿Qué construían los romanos para llevar agua?', ['Pirámides', 'Acueductos', 'Castillos'], 1]
        ]
      },
      {
        id: 'pueblos-america',
        titulo: 'Mayas, aztecas e incas',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'Los mayas', d: '🌽🔺', p: ['Los mayas vivieron en el sur de México y en Centroamérica. Fueron grandes astrónomos y matemáticos: crearon calendarios muy exactos y usaron el número cero.', 'Construyeron ciudades con pirámides, como Chichén Itzá y Tikal, y tenían su propia escritura.'], ej: 'El cero maya se dibujaba como una concha. 🐚' },
          { t: 'Los aztecas', d: '🦅🌵', p: ['Los aztecas, o mexicas, fundaron su capital, Tenochtitlan, sobre un lago. Hoy en ese lugar está la Ciudad de México.', 'Para sembrar en el agua crearon las chinampas: islas artificiales de tierra y plantas.'], ej: 'Palabras del náhuatl, su idioma: chocolate, tomate, aguacate, chicle.' },
          { t: 'Los incas', d: '🏔️🦙', p: ['Los incas formaron un gran imperio en la cordillera de los Andes, en Sudamérica. Su capital era Cusco, en el actual Perú.', 'Construyeron miles de kilómetros de caminos y ciudades en las montañas, como Machu Picchu. Para contar usaban cuerdas con nudos llamadas {quipus|quipu}.'], ej: 'Machu Picchu está a más de 2 400 metros de altura.' }
        ],
        quiz: [
          ['¿Qué pueblo usó el número cero?', ['Los mayas', 'Los romanos', 'Los egipcios'], 0],
          ['¿Qué ciudad está hoy donde estaba Tenochtitlan?', ['Lima', 'Ciudad de México', 'Bogotá'], 1],
          ['¿En qué cordillera vivían los incas?', ['Los Andes', 'Los Alpes', 'El Himalaya'], 0],
          ['¿Qué eran los quipus?', ['Cuerdas con nudos para contar', 'Casas de piedra', 'Barcos'], 0]
        ]
      },
      {
        id: 'encuentro-1492',
        titulo: '1492: el encuentro de dos mundos',
        nivel: 'primaria',
        grado: '6.º de primaria',
        paginas: [
          { t: 'El viaje de Colón', d: '⛵⛵⛵', p: ['Cristóbal Colón quería llegar a Asia navegando hacia el oeste. Con el apoyo de los Reyes Católicos de España, salió con tres carabelas: la Niña, la Pinta y la Santa María.', 'El 12 de octubre de 1492 llegó a una isla de las Bahamas que sus habitantes llamaban Guanahaní.'], ej: 'Colón murió creyendo que había llegado a Asia.' },
          { t: 'El intercambio', d: '🌽🔁🐎', p: ['Desde entonces hubo un gran intercambio entre América y Europa.', 'De América salieron el maíz, la papa, el tomate, el cacao y el tabaco. De Europa llegaron el caballo, la vaca, el trigo y la caña de azúcar.'], ej: 'Antes de 1492 en Italia no había tomates, ¡ni en Irlanda papas!' },
          { t: 'La conquista y sus consecuencias', d: '⚔️', p: ['Después vino la {conquista}: los europeos tomaron por la fuerza los territorios de los pueblos originarios.', 'Muchísimos indígenas murieron por la guerra, el trabajo forzado y enfermedades nuevas. Además, millones de africanos fueron traídos esclavizados a América.', 'De esa historia, dolorosa y compleja, nació la mezcla de culturas de América Latina.'], ej: 'Por eso nuestra cultura tiene raíces indígenas, europeas y africanas.' }
        ],
        quiz: [
          ['¿En qué fecha llegó Colón a América?', ['12 de octubre de 1492', '4 de julio de 1776', '27 de febrero de 1844'], 0],
          ['¿Cómo se llamaban las tres carabelas?', ['Niña, Pinta y Santa María', 'Sol, Luna y Estrella', 'Isabel, Fernando y Juana'], 0],
          ['¿Qué alimento salió de América hacia Europa?', ['El trigo', 'El maíz', 'La caña de azúcar'], 1],
          ['¿Adónde quería llegar Colón?', ['A África', 'A Asia', 'Al Polo Norte'], 1]
        ]
      },
      {
        id: 'independencias',
        titulo: 'Las independencias de América',
        nivel: 'secundaria',
        grado: '1.º y 2.º de secundaria',
        paginas: [
          { t: 'Nuevas ideas', d: '💡📜', p: ['En el siglo XVIII se difundieron las ideas de la Ilustración: la libertad, la igualdad ante la ley y que el pueblo debía elegir a sus gobernantes.', 'Estas ideas inspiraron la independencia de los Estados Unidos en 1776 y la Revolución francesa en 1789.'], ej: 'La {Ilustración} defendía usar la razón para mejorar la sociedad.' },
          { t: 'Haití, la primera de América Latina', d: '✊', p: ['En 1804 Haití se independizó de Francia tras una revolución de personas esclavizadas. Fue la primera nación independiente de América Latina y la primera república fundada por antiguos esclavos.'], ej: 'Toussaint Louverture y Jean-Jacques Dessalines fueron líderes de esa revolución.' },
          { t: 'Hispanoamérica se libera', d: '🗺️', p: ['Entre 1810 y 1825 casi toda Hispanoamérica se independizó de España.', 'Simón Bolívar lideró la independencia de Venezuela, Colombia, Ecuador, Perú y Bolivia. José de San Martín luchó en Argentina, Chile y Perú. En México, el cura Miguel Hidalgo dio el Grito de Dolores en 1810.', 'Cada país celebra hoy su propio día de independencia.'], ej: 'Brasil se independizó de Portugal en 1822 de forma diferente: como un imperio.' }
        ],
        quiz: [
          ['¿Qué país fue el primero en independizarse en América Latina?', ['México', 'Haití', 'Argentina'], 1],
          ['¿Quién lideró la independencia de varios países de Sudamérica?', ['Simón Bolívar', 'Cristóbal Colón', 'Napoleón'], 0],
          ['¿En qué año se independizaron los Estados Unidos?', ['1492', '1776', '1900'], 1],
          ['¿Qué movimiento difundió ideas de libertad e igualdad?', ['La Ilustración', 'La Edad de Piedra', 'El Renacimiento romano'], 0]
        ]
      },
      {
        id: 'guerras-mundiales',
        titulo: 'Las guerras mundiales y la ONU',
        nivel: 'secundaria',
        grado: '3.º y 4.º de secundaria',
        paginas: [
          { t: 'La Primera Guerra Mundial', d: '🪖', p: ['Entre 1914 y 1918 se enfrentaron las grandes potencias de Europa y sus aliados. Fue tan grande que la llamaron la Gran Guerra.', 'Se peleó en trincheras y por primera vez se usaron aviones, tanques y gases tóxicos. Murieron millones de personas.'], ej: 'Comenzó tras el asesinato del archiduque Francisco Fernando de Austria en 1914.' },
          { t: 'La Segunda Guerra Mundial', d: '🌍💥', p: ['De 1939 a 1945 ocurrió la guerra más destructiva de la historia. Alemania nazi, Italia y Japón se enfrentaron a los Aliados: Reino Unido, la Unión Soviética, los Estados Unidos y otros países.', 'Durante la guerra ocurrió el Holocausto: el asesinato de seis millones de judíos y de otros grupos perseguidos por el régimen nazi.'], ej: 'Terminó en 1945, después de que se usaran por primera vez bombas atómicas, en Hiroshima y Nagasaki.' },
          { t: 'Nace la ONU', d: '🕊️🇺🇳', p: ['Para evitar otra guerra así, en 1945 se creó la Organización de las Naciones Unidas (ONU), donde los países dialogan para mantener la paz.', 'En 1948 la ONU aprobó la Declaración Universal de los {Derechos Humanos|derechos humanos}: derechos que tiene toda persona, solo por ser persona.'], ej: 'Hoy casi todos los países del mundo, unos 193, son miembros de la ONU.' }
        ],
        quiz: [
          ['¿Cuándo fue la Primera Guerra Mundial?', ['1914–1918', '1939–1945', '1810–1825'], 0],
          ['¿Qué organización se creó en 1945 para mantener la paz?', ['La ONU', 'La FIFA', 'La OEA'], 0],
          ['¿Qué se aprobó en 1948?', ['La Declaración Universal de los Derechos Humanos', 'Los Juegos Olímpicos', 'La independencia de Haití'], 0],
          ['¿Cuándo terminó la Segunda Guerra Mundial?', ['1918', '1945', '1989'], 1]
        ]
      }
    ]
  },
  {
    id: 'mi-pais-do',
    pais: 'DO',
    paisNombre: 'República Dominicana',
    bandera: '🇩🇴',
    nombre: 'Mi País: República Dominicana',
    corto: 'Mi País',
    emoji: '🇩🇴',
    color: 11,
    desc: 'Geografía, símbolos, taínos, Independencia, cultura y Restauración.',
    unidades: [
      {
        id: 'republica-dominicana',
        titulo: 'Mi país: República Dominicana',
        nivel: 'primaria',
        grado: '2.º a 4.º de primaria',
        paginas: [
          { t: 'Nuestra isla', d: '🏝️', p: ['La República Dominicana está en el mar Caribe y ocupa la parte este de la isla La Española. La parte oeste es Haití.', 'Su capital es Santo Domingo, la primera ciudad fundada por los europeos en América que sigue habitada.'], ej: 'Al norte: el océano Atlántico · Al sur: el mar Caribe' },
          { t: 'Provincias y regiones', d: '🗺️', p: ['El país se divide en 31 provincias y el Distrito Nacional.', 'Se agrupan en tres grandes regiones: el Norte o Cibao, el Sur y el Este. En el Cibao está el pico Duarte, la montaña más alta de las Antillas.'], ej: 'Cibao: Santiago, La Vega · Sur: Barahona, Azua · Este: La Romana, La Altagracia' },
          { t: 'Los símbolos patrios', d: '🇩🇴', p: ['Los {símbolos patrios|símbolo} son la Bandera, el Escudo y el Himno Nacional.', 'La bandera tiene una cruz blanca y cuatro cuadros azules y rojos; en el centro lleva el escudo. El himno tiene letra de Emilio Prud’Homme y música de José Reyes.'], ej: 'Lema nacional: «Dios, Patria, Libertad»' }
        ],
        quiz: [
          ['¿Cuál es la capital de República Dominicana?', ['Santiago', 'Santo Domingo', 'La Vega'], 1],
          ['¿Con qué país compartimos la isla?', ['Cuba', 'Haití', 'Puerto Rico'], 1],
          ['¿Cuántas provincias tiene el país, además del Distrito Nacional?', ['31', '25', '40'], 0],
          ['¿Cuál es el lema nacional?', ['Dios, Patria, Libertad', 'Paz y Trabajo', 'Unión y Fuerza'], 0]
        ]
      },
      {
        id: 'tainos',
        titulo: 'Los taínos',
        nivel: 'primaria',
        grado: '3.º y 4.º de primaria',
        paginas: [
          { t: 'Los primeros habitantes', d: '🛶', p: ['Mucho antes de que llegaran los europeos, la isla estaba habitada por los {taínos|taíno}, que vinieron en canoas desde Sudamérica.', 'Llamaban a la isla Quisqueya, Haití o Bohío.'], ej: 'Los taínos llegaron navegando de isla en isla por el Caribe.' },
          { t: 'Los cacicazgos', d: '👑', p: ['La isla estaba dividida en cinco territorios llamados cacicazgos, cada uno gobernado por un cacique.', 'Marién (Guacanagarix), Maguá (Guarionex), Maguana (Caonabo), Jaragua (Bohechío y luego Anacaona) e Higüey (Cayacoa).'], ej: 'Anacaona fue una cacica famosa por su inteligencia y sus poemas, llamados areítos.' },
          { t: 'Su forma de vida', d: '🌽🏠', p: ['Vivían en casas llamadas bohíos y el cacique en una más grande, el caney. Cultivaban yuca, maíz y batata en el conuco.', 'De la yuca hacían el casabe, que todavía comemos. También nos dejaron palabras como hamaca, huracán, barbacoa y canoa.'], ej: 'Palabras taínas que usamos hoy: hamaca · huracán · casabe · maní · batey' }
        ],
        quiz: [
          ['¿De dónde vinieron los taínos?', ['De Europa', 'De Sudamérica', 'De África'], 1],
          ['¿En cuántos cacicazgos se dividía la isla?', ['Tres', 'Cinco', 'Diez'], 1],
          ['¿Qué alimento hacían con la yuca?', ['Pan de trigo', 'Casabe', 'Arroz'], 1],
          ['¿Cuál es una palabra de origen taíno?', ['Hamaca', 'Televisión', 'Escuela'], 0]
        ]
      },
      {
        id: 'independencia',
        titulo: 'La Independencia dominicana',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'Antes de la Independencia', d: '📜', p: ['Desde 1822 la parte este de la isla estuvo bajo el gobierno de Haití. Muchos dominicanos querían tener una nación propia, con su idioma y sus costumbres.'], ej: 'Ese periodo duró 22 años: de 1822 a 1844.' },
          { t: 'La Trinitaria', d: '🤝', p: ['El 16 de julio de 1838, Juan Pablo Duarte fundó junto a otros jóvenes una sociedad secreta llamada La {Trinitaria}.', 'Su meta era crear una república libre e independiente llamada República Dominicana.'], ej: 'Lema trinitario: «Dios, Patria y Libertad»' },
          { t: 'El 27 de febrero de 1844', d: '🇩🇴🎉', p: ['La noche del 27 de febrero de 1844, en la Puerta de la Misericordia, Ramón Matías Mella disparó el famoso trabucazo. Luego, en la Puerta del Conde, se proclamó la independencia y se izó la bandera.', 'Duarte, Sánchez y Mella son los Padres de la Patria.'], ej: 'Cada 27 de febrero celebramos el Día de la Independencia Nacional.' }
        ],
        quiz: [
          ['¿Qué día se proclamó la Independencia?', ['27 de febrero de 1844', '16 de agosto de 1863', '12 de octubre de 1492'], 0],
          ['¿Quién fundó La Trinitaria?', ['Juan Pablo Duarte', 'Cristóbal Colón', 'Gregorio Luperón'], 0],
          ['¿Quiénes son los Padres de la Patria?', ['Duarte, Sánchez y Mella', 'Colón, Ovando y Bobadilla', 'Luperón, Santana y Báez'], 0],
          ['¿Quién disparó el trabucazo?', ['Mella', 'Duarte', 'Sánchez'], 0]
        ]
      },
      {
        id: 'cultura-dominicana',
        titulo: 'Nuestra cultura',
        nivel: 'primaria',
        grado: '5.º y 6.º de primaria',
        paginas: [
          { t: 'Una mezcla de raíces', d: '🎨', p: ['La cultura dominicana es una mezcla de raíces taínas, españolas y africanas. Se nota en la música, la comida, las palabras y las fiestas.'], ej: 'Taíno: casabe y hamaca · Español: el idioma · Africano: tambores y ritmos' },
          { t: 'Merengue y bachata', d: '🪗🎸', p: ['El {merengue} es el baile nacional. Se toca con acordeón, güira y tambora.', 'La bachata nació en los barrios y campos y hoy se baila en todo el mundo.', 'La UNESCO declaró ambos Patrimonio Cultural Inmaterial de la Humanidad: el merengue en 2016 y la bachata en 2019.'], ej: 'Instrumentos típicos: acordeón 🪗 · güira · tambora 🥁' },
          { t: 'Sabores y fiestas', d: '🍛⚾🎭', p: ['El almuerzo típico es «la bandera»: arroz, habichuelas y carne. También comemos sancocho, mangú y casabe.', 'En febrero celebramos el Carnaval, con personajes como el diablo cojuelo. Y el béisbol es el deporte más querido: muchos dominicanos han brillado en las Grandes Ligas.'], ej: 'La bandera dominicana: arroz 🍚 + habichuelas 🫘 + carne 🍗' }
        ],
        quiz: [
          ['¿Cuál es el baile nacional dominicano?', ['La salsa', 'El merengue', 'El tango'], 1],
          ['¿Qué lleva «la bandera»?', ['Arroz, habichuelas y carne', 'Pan y queso', 'Pescado y papas'], 0],
          ['¿Qué personaje sale en el Carnaval?', ['El diablo cojuelo', 'Papá Noel', 'El conejo de Pascua'], 0],
          ['¿Qué instrumentos se usan en el merengue?', ['Violín y piano', 'Acordeón, güira y tambora', 'Gaita y flauta'], 1]
        ]
      },
      {
        id: 'restauracion',
        titulo: 'La Guerra de la Restauración',
        nivel: 'secundaria',
        grado: '1.º y 2.º de secundaria',
        paginas: [
          { t: 'La anexión a España', d: '⚓', p: ['En 1861, el presidente Pedro Santana entregó el país a España. A esto se le llama {anexión}: la República Dominicana dejó de ser independiente.', 'Muchos dominicanos se sintieron traicionados y empezaron a organizarse.'], ej: '1861: la República vuelve a ser colonia española.' },
          { t: 'El Grito de Capotillo', d: '🔥', p: ['El 16 de agosto de 1863, un grupo de patriotas izó la bandera dominicana en el cerro de Capotillo, cerca de Dajabón. Así empezó la Guerra de la Restauración.', 'Los dominicanos usaron la guerra de guerrillas: ataques rápidos aprovechando que conocían bien el terreno.'], ej: 'Cada 16 de agosto celebramos el Día de la Restauración.' },
          { t: 'Se restaura la República', d: '🏅', p: ['Tras dos años de lucha y muchas bajas por la guerra y las enfermedades, las tropas españolas se retiraron en 1865.', 'Entre los héroes restauradores destacan Gregorio Luperón, Santiago Rodríguez, Gaspar Polanco y José María Cabral.'], ej: '«Restaurar» significa recuperar: los dominicanos recuperaron su independencia.' }
        ],
        quiz: [
          ['¿Qué fue la anexión de 1861?', ['La unión del país a España', 'La independencia de Haití', 'Una elección'], 0],
          ['¿Qué día empezó la Guerra de la Restauración?', ['27 de febrero de 1844', '16 de agosto de 1863', '19 de marzo de 1844'], 1],
          ['¿En qué año se retiraron los españoles?', ['1865', '1844', '1900'], 0],
          ['¿Quién es un héroe de la Restauración?', ['Gregorio Luperón', 'Pedro Santana', 'Cristóbal Colón'], 0]
        ]
      }
    ]
  },
  {
    id: 'ingles',
    nombre: 'Inglés',
    emoji: '🗽',
    color: 10,
    desc: 'Saludos, números, colores y los tiempos básicos.',
    unidades: [
      {
        id: 'greetings',
        titulo: 'Greetings: saludos',
        nivel: 'primaria',
        grado: 'Nivel inicial',
        paginas: [
          { t: 'Hello!', d: '👋', p: ['En inglés saludamos con «Hello» (hola) o «Hi», más informal.', 'Según la hora del día decimos: «Good morning» (buenos días), «Good afternoon» (buenas tardes) y «Good evening» (buenas noches, al llegar).'], ej: 'Hello, teacher! Good morning!' },
          { t: 'Presentarse', d: '🙋', p: ['Para decir tu nombre: «My name is…» (Mi nombre es…) o «I am…» (Yo soy…).', 'Para preguntar el nombre de alguien: «What is your name?» (¿Cómo te llamas?).'], ej: '— What is your name?   — My name is Ana. Nice to meet you!' },
          { t: 'Despedirse y ser amable', d: '😊', p: ['Para despedirnos: «Goodbye» o «Bye». «Good night» se usa al irse a dormir.', 'Palabras mágicas: «please» (por favor), «thank you» (gracias) y «you are welcome» (de nada).'], ej: 'Thank you! — You are welcome. Goodbye!' }
        ],
        quiz: [
          ['¿Cómo se dice «buenos días»?', ['Good night', 'Good morning', 'Goodbye'], 1],
          ['¿Qué significa «What is your name?»', ['¿Cuántos años tienes?', '¿Cómo te llamas?', '¿Dónde vives?'], 1],
          ['¿Cómo se dice «gracias»?', ['Please', 'Thank you', 'Sorry'], 1],
          ['«Good night» se dice…', ['Al despertar', 'Al irse a dormir', 'Al almorzar'], 1]
        ]
      },
      {
        id: 'numbers-colors',
        titulo: 'Numbers and colors',
        nivel: 'primaria',
        grado: 'Nivel inicial',
        paginas: [
          { t: 'Numbers 1–10', d: '🔢', p: ['one (1), two (2), three (3), four (4), five (5), six (6), seven (7), eight (8), nine (9), ten (10).', 'Para preguntar cuántos hay: «How many?»'], ej: 'How many apples? — Three apples. 🍎🍎🍎' },
          { t: 'Numbers 11–100', d: '💯', p: ['eleven (11), twelve (12), thirteen (13)… twenty (20), thirty (30), forty (40), fifty (50)… one hundred (100).', 'Del 13 al 19 terminan en -teen. Las decenas terminan en -ty.'], ej: '21 = twenty-one · 45 = forty-five · 99 = ninety-nine' },
          { t: 'Colors', d: '🎨', p: ['red (rojo), blue (azul), yellow (amarillo), green (verde), orange (naranja), purple (morado), pink (rosado), black (negro), white (blanco), brown (marrón).', '¡Ojo! En inglés el color va ANTES del objeto.'], ej: 'a red car (un carro rojo) · a blue sky (un cielo azul)' }
        ],
        quiz: [
          ['¿Cómo se dice 8 en inglés?', ['Eight', 'Eighteen', 'Eighty'], 0],
          ['¿Qué número es «fifteen»?', ['50', '15', '5'], 1],
          ['¿Qué color es «yellow»?', ['Amarillo', 'Verde', 'Azul'], 0],
          ['¿Cómo se dice «un perro negro»?', ['a dog black', 'a black dog', 'black a dog'], 1]
        ]
      },
      {
        id: 'to-be',
        titulo: 'The verb to be',
        nivel: 'primaria',
        grado: 'Nivel básico',
        paginas: [
          { t: 'Ser o estar', d: '🪞', p: ['El verbo «to be» significa ser o estar, ¡las dos cosas a la vez!', 'Se conjuga así: I am · you are · he is · she is · it is · we are · they are.'], ej: 'I am a student (soy estudiante) · She is happy (ella está feliz)' },
          { t: 'Formas cortas', d: '✂️', p: ['En inglés hablado casi siempre se usan contracciones: I’m, you’re, he’s, she’s, it’s, we’re, they’re.'], ej: 'I am ten years old → I’m ten years old (tengo diez años)' },
          { t: 'Negar y preguntar', d: '❓', p: ['Para negar agregamos «not»: I am not, she is not (isn’t), they are not (aren’t).', 'Para preguntar, el verbo va primero.'], ej: 'You are a student → Are you a student? — Yes, I am. / No, I’m not.' }
        ],
        quiz: [
          ['Completa: «She ___ my sister»', ['am', 'is', 'are'], 1],
          ['Completa: «We ___ friends»', ['are', 'is', 'am'], 0],
          ['¿Cuál es la pregunta correcta?', ['You are happy?', 'Are you happy?', 'Is you happy?'], 1],
          ['«I’m» es la forma corta de…', ['I is', 'I am', 'I are'], 1]
        ]
      },
      {
        id: 'simple-present',
        titulo: 'Simple present: lo que hago siempre',
        nivel: 'primaria',
        grado: 'Nivel intermedio',
        paginas: [
          { t: 'Rutinas y costumbres', d: '⏰', p: ['El presente simple se usa para hablar de cosas que hacemos siempre o con frecuencia.', 'Palabras que lo acompañan: always (siempre), usually (normalmente), sometimes (a veces), never (nunca).'], ej: 'I play baseball every Saturday. · We always eat rice.' },
          { t: 'La -s de he, she, it', d: '🐍', p: ['Con he, she e it, el verbo lleva una -s al final. Es el error más común: ¡no la olvides!', 'Si el verbo termina en -o, -sh, -ch o -x, se agrega -es.'], ej: 'I play → She plays · I watch → He watches · I go → It goes' },
          { t: 'Negar y preguntar con do / does', d: '🔁', p: ['Para negar usamos don’t (do not), y doesn’t con he, she e it. Para preguntar ponemos Do o Does al principio.', 'Con does el verbo ya no lleva -s.'], ej: 'She doesn’t like milk. · Does he speak Spanish? — Yes, he does.' }
        ],
        quiz: [
          ['Completa: «My brother ___ soccer»', ['play', 'plays', 'playing'], 1],
          ['¿Cuál es correcta?', ['She don’t like fish', 'She doesn’t like fish', 'She doesn’t likes fish'], 1],
          ['Completa: «___ you live in Santiago?»', ['Do', 'Does', 'Are'], 0],
          ['¿Qué significa «never»?', ['Siempre', 'Nunca', 'A veces'], 1]
        ]
      },
      {
        id: 'present-continuous',
        titulo: 'Present continuous: lo que estoy haciendo',
        nivel: 'secundaria',
        grado: 'Nivel intermedio',
        paginas: [
          { t: 'Ahora mismo', d: '🎥', p: ['El presente continuo describe acciones que están pasando en este momento.', 'Se forma con el verbo to be + el verbo terminado en -ing.'], ej: 'I am reading. (Estoy leyendo.) · They are playing. (Están jugando.)' },
          { t: 'Cómo agregar -ing', d: '✍️', p: ['Casi siempre solo se agrega -ing: eat → eating.', 'Si termina en -e, se quita la e: dance → dancing. Si termina en vocal + consonante con fuerza, se duplica la consonante: run → running, swim → swimming.'], ej: 'write → writing · sit → sitting · study → studying' },
          { t: '¿Presente simple o continuo?', d: '⚖️', p: ['Simple: lo que haces siempre. Continuo: lo que haces ahora.', 'Palabras clave del continuo: now (ahora), right now (ahora mismo), at the moment (en este momento).'], ej: 'I usually walk to school, but today I’m taking the bus.' }
        ],
        quiz: [
          ['Completa: «She ___ dancing now»', ['is', 'are', 'am'], 0],
          ['¿Cuál es el -ing de «swim»?', ['swiming', 'swimming', 'swimeing'], 1],
          ['¿Cuál describe algo que pasa AHORA?', ['I play every day', 'I am playing', 'I played'], 1],
          ['¿Cuál es el -ing de «make»?', ['making', 'makeing', 'makking'], 0]
        ]
      },
      {
        id: 'simple-past',
        titulo: 'Simple past: lo que pasó',
        nivel: 'secundaria',
        grado: 'Nivel intermedio',
        paginas: [
          { t: 'Hablar del pasado', d: '⏪', p: ['El pasado simple cuenta acciones que ya terminaron: yesterday (ayer), last week (la semana pasada), in 2020.', 'En los verbos regulares agregamos -ed, y es igual para todas las personas.'], ej: 'I played · she watched · we visited · they cleaned' },
          { t: 'Verbos irregulares', d: '🧩', p: ['Algunos verbos muy usados son irregulares: cambian de forma y hay que aprenderlos de memoria.', 'go → went · eat → ate · see → saw · have → had · make → made · buy → bought'], ej: 'Yesterday we went to the beach and ate fish. (Ayer fuimos a la playa y comimos pescado.)' },
          { t: 'Negar y preguntar con did', d: '❔', p: ['Para negar usamos didn’t + el verbo normal. Para preguntar ponemos Did al principio.', 'Con did el verbo vuelve a su forma base: ¡nada de -ed ni forma irregular!'], ej: 'I didn’t go to school. · Did you see the game? — Yes, I did.' }
        ],
        quiz: [
          ['¿Cuál es el pasado de «play»?', ['plaied', 'played', 'playd'], 1],
          ['¿Cuál es el pasado de «go»?', ['goed', 'went', 'gone'], 1],
          ['¿Cuál es correcta?', ['Did you saw it?', 'Did you see it?', 'Do you saw it?'], 1],
          ['Completa: «I ___ like the movie»', ['didn’t', 'don’t liked', 'not'], 0]
        ]
      }
    ]
  }
);
