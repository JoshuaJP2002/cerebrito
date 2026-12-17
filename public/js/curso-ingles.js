/* =========================================================
   Cerebrito — Curso de inglés del juego "Traductor veloz"
   Una entrada por sección del camino (sección 1 = posición 0).
   - vocab:     [español, inglés, emoji]  → preguntas de elegir la traducción y de escuchar
   - completar: [frase con ___, opciones, correcta, traducción]
   - ordenar:   [frase en inglés, traducción]  → tocar las palabras en orden
   - tituloEn:  nombre de la sección para la página en inglés, donde el curso
                funciona al revés (curso de español para quien habla inglés)
   Para agregar o corregir frases, copia el formato de abajo.
   ========================================================= */
window.CURSO_INGLES = [
  // ---------------- Etapa 1 · Primeras palabras ----------------
  {
    titulo: 'Saludos y cortesía',
    tituloEn: 'Greetings and manners',
    vocab: [
      ['hola', 'hello', '👋'], ['adiós', 'goodbye', '👋'], ['buenos días', 'good morning', '🌅'],
      ['buenas tardes', 'good afternoon', '☀️'], ['buenas noches', 'good night', '🌙'], ['por favor', 'please', '🙏'],
      ['gracias', 'thank you', '💖'], ['de nada', "you're welcome", '😊'], ['sí', 'yes', '✅'],
      ['lo siento', "I'm sorry", '😔'], ['¿cómo estás?', 'how are you?', '🙂'], ['bien', 'fine', '👍'],
      ['mucho gusto', 'nice to meet you', '🤝'], ['amigo', 'friend', '🧑‍🤝‍🧑'], ['hasta luego', 'see you later', '🚶']
    ],
    ordenar: [
      ['How are you?', '¿Cómo estás?'], ['Nice to meet you', 'Mucho gusto'], ['Thank you very much', 'Muchas gracias'],
      ['Good morning teacher', 'Buenos días, maestra'], ['See you later', 'Hasta luego']
    ]
  },
  {
    titulo: 'Colores y números',
    tituloEn: 'Colors and numbers',
    vocab: [
      ['rojo', 'red', '🔴'], ['azul', 'blue', '🔵'], ['amarillo', 'yellow', '🟡'], ['verde', 'green', '🟢'],
      ['morado', 'purple', '🟣'], ['negro', 'black', '⚫'], ['blanco', 'white', '⚪'], ['marrón', 'brown', '🟤'],
      ['uno', 'one', '1️⃣'], ['dos', 'two', '2️⃣'], ['tres', 'three', '3️⃣'], ['cuatro', 'four', '4️⃣'],
      ['cinco', 'five', '5️⃣'], ['seis', 'six', '6️⃣'], ['siete', 'seven', '7️⃣'], ['ocho', 'eight', '8️⃣'],
      ['nueve', 'nine', '9️⃣'], ['diez', 'ten', '🔟']
    ],
    ordenar: [
      ['A red apple', 'Una manzana roja'], ['Two blue cars', 'Dos carros azules'], ['Three green frogs', 'Tres ranas verdes'],
      ['One yellow sun', 'Un sol amarillo'], ['Ten white stars', 'Diez estrellas blancas']
    ]
  },
  {
    titulo: 'Animales y familia',
    tituloEn: 'Animals and family',
    vocab: [
      ['perro', 'dog', '🐶'], ['gato', 'cat', '🐱'], ['pájaro', 'bird', '🐦'], ['pez', 'fish', '🐟'],
      ['caballo', 'horse', '🐴'], ['vaca', 'cow', '🐮'], ['cerdo', 'pig', '🐷'], ['pato', 'duck', '🦆'],
      ['conejo', 'rabbit', '🐰'], ['ratón', 'mouse', '🐭'], ['mamá', 'mom', '👩'], ['papá', 'dad', '👨'],
      ['hermano', 'brother', '👦'], ['hermana', 'sister', '👧'], ['bebé', 'baby', '👶'], ['abuela', 'grandma', '👵'],
      ['abuelo', 'grandpa', '👴'], ['familia', 'family', '👨‍👩‍👧']
    ],
    ordenar: [
      ['My big family', 'Mi familia grande'], ['A small dog', 'Un perro pequeño'], ['My little sister', 'Mi hermanita'],
      ['A white rabbit', 'Un conejo blanco'], ['My grandma and grandpa', 'Mi abuela y mi abuelo']
    ]
  },
  {
    titulo: 'Casa y escuela',
    tituloEn: 'Home and school',
    vocab: [
      ['casa', 'house', '🏠'], ['puerta', 'door', '🚪'], ['ventana', 'window', '🪟'], ['cama', 'bed', '🛏️'],
      ['mesa', 'table', '🍽️'], ['silla', 'chair', '🪑'], ['cocina', 'kitchen', '🍳'], ['libro', 'book', '📖'],
      ['lápiz', 'pencil', '✏️'], ['cuaderno', 'notebook', '📓'], ['mochila', 'backpack', '🎒'], ['maestra', 'teacher', '🧑‍🏫'],
      ['escuela', 'school', '🏫'], ['borrador', 'eraser', '🧽'], ['regla', 'ruler', '📏'], ['salón de clases', 'classroom', '🧑‍🎓']
    ],
    ordenar: [
      ['My new book', 'Mi libro nuevo'], ['The school bus', 'El autobús escolar'], ['A blue pencil', 'Un lápiz azul'],
      ['Open the door', 'Abre la puerta'], ['Close the window', 'Cierra la ventana']
    ]
  },
  {
    titulo: 'Comida y frutas',
    tituloEn: 'Food and fruit',
    vocab: [
      ['manzana', 'apple', '🍎'], ['plátano', 'banana', '🍌'], ['uva', 'grape', '🍇'], ['fresa', 'strawberry', '🍓'],
      ['pan', 'bread', '🍞'], ['leche', 'milk', '🥛'], ['agua', 'water', '💧'], ['huevo', 'egg', '🥚'],
      ['queso', 'cheese', '🧀'], ['arroz', 'rice', '🍚'], ['pollo', 'chicken', '🍗'], ['jugo', 'juice', '🧃'],
      ['galleta', 'cookie', '🍪'], ['helado', 'ice cream', '🍦'], ['sandía', 'watermelon', '🍉'], ['zanahoria', 'carrot', '🥕']
    ],
    ordenar: [
      ['A glass of milk', 'Un vaso de leche'], ['Cold water', 'Agua fría'], ['Chocolate ice cream', 'Helado de chocolate'],
      ['Bread and cheese', 'Pan y queso'], ['A big red apple', 'Una manzana roja grande']
    ]
  },

  // ---------------- Etapa 2 · El verbo "to be" ----------------
  {
    titulo: 'Yo soy, tú eres (to be)',
    tituloEn: 'I am, you are (ser and estar)',
    vocab: [
      ['yo soy', 'I am', '🙋'], ['tú eres', 'you are', '👉'], ['él es', 'he is', '👦'], ['ella es', 'she is', '👧'],
      ['eso es', 'it is', '📦'], ['nosotros somos', 'we are', '👫'], ['ellos son', 'they are', '👨‍👩‍👧‍👦'],
      ['Yo soy un niño', 'I am a boy', '👦'], ['Ella es mi mamá', 'She is my mom', '👩'], ['Él es mi amigo', 'He is my friend', '🤝'],
      ['Somos amigos', 'We are friends', '🧑‍🤝‍🧑'], ['Es un libro', 'It is a book', '📖'], ['Ellos son gatos', 'They are cats', '🐱']
    ],
    completar: [
      ['I ___ a boy', ['am', 'is', 'are'], 'am', 'Yo soy un niño'],
      ['She ___ my mom', ['am', 'is', 'are'], 'is', 'Ella es mi mamá'],
      ['They ___ cats', ['am', 'is', 'are'], 'are', 'Ellos son gatos'],
      ['You ___ my friend', ['am', 'is', 'are'], 'are', 'Tú eres mi amigo'],
      ['He ___ my dad', ['am', 'is', 'are'], 'is', 'Él es mi papá'],
      ['We ___ friends', ['am', 'is', 'are'], 'are', 'Somos amigos'],
      ['It ___ a dog', ['am', 'is', 'are'], 'is', 'Es un perro']
    ],
    ordenar: [
      ['I am a boy', 'Yo soy un niño'], ['She is my mom', 'Ella es mi mamá'], ['We are friends', 'Somos amigos'],
      ['It is a book', 'Es un libro'], ['They are cats', 'Ellos son gatos']
    ]
  },
  {
    titulo: 'Cómo soy y cómo estoy',
    tituloEn: 'What I’m like and how I feel',
    vocab: [
      ['feliz', 'happy', '😊'], ['triste', 'sad', '😢'], ['alto', 'tall', '🦒'], ['bajo', 'short', '🐭'],
      ['grande', 'big', '🐘'], ['pequeño', 'small', '🐜'], ['cansado', 'tired', '😴'], ['enojado', 'angry', '😠'],
      ['bonito', 'pretty', '🌸'], ['rápido', 'fast', '🐆'], ['lento', 'slow', '🐢'],
      ['Yo estoy feliz', 'I am happy', '😊'], ['Ella es alta', 'She is tall', '🧍‍♀️'], ['El perro es grande', 'The dog is big', '🐕'],
      ['Estamos cansados', 'We are tired', '😴']
    ],
    completar: [
      ['I ___ happy', ['am', 'is', 'are'], 'am', 'Yo estoy feliz'],
      ['The dog ___ big', ['am', 'is', 'are'], 'is', 'El perro es grande'],
      ['We ___ tired', ['am', 'is', 'are'], 'are', 'Estamos cansados'],
      ['The cats ___ small', ['am', 'is', 'are'], 'are', 'Los gatos son pequeños'],
      ['The turtle is ___', ['slow', 'fast', 'tall'], 'slow', 'La tortuga es lenta'],
      ['The elephant is ___', ['big', 'small', 'sad'], 'big', 'El elefante es grande']
    ],
    ordenar: [
      ['I am happy', 'Yo estoy feliz'], ['She is tall', 'Ella es alta'], ['The dog is big', 'El perro es grande'],
      ['We are tired', 'Estamos cansados'], ['The turtle is slow', 'La tortuga es lenta']
    ]
  },
  {
    titulo: 'Negar y preguntar',
    tituloEn: 'Saying no and asking questions',
    vocab: [
      ['No estoy triste', 'I am not sad', '🙂'], ['Ella no es alta', 'She is not tall', '🧍‍♀️'], ['¿Estás listo?', 'Are you ready?', '🏁'],
      ['¿Es grande?', 'Is it big?', '📦'], ['¿Él es tu hermano?', 'Is he your brother?', '👦'], ['¿Están cansados?', 'Are they tired?', '😴'],
      ['Sí, lo estoy', 'Yes, I am', '✅'], ['No es grande', "It isn't big", '🐜'], ['No somos gatos', 'We are not cats', '🙅'],
      ['¿Eres feliz?', 'Are you happy?', '😊']
    ],
    completar: [
      ['I am ___ sad', ['not', 'no', 'yes'], 'not', 'No estoy triste'],
      ['___ you ready?', ['Are', 'Is', 'Am'], 'Are', '¿Estás listo?'],
      ['___ he your brother?', ['Is', 'Are', 'Am'], 'Is', '¿Él es tu hermano?'],
      ['___ they tired?', ['Are', 'Is', 'Am'], 'Are', '¿Están cansados?'],
      ['It ___ big', ["isn't", "aren't", 'am not'], "isn't", 'No es grande'],
      ['We ___ not cats', ['are', 'is', 'am'], 'are', 'No somos gatos']
    ],
    ordenar: [
      ['I am not sad', 'No estoy triste'], ['Are you ready?', '¿Estás listo?'], ['Is it big?', '¿Es grande?'],
      ['She is not tall', 'Ella no es alta'], ['Are you happy?', '¿Eres feliz?']
    ]
  },
  {
    titulo: '¿Dónde está?',
    tituloEn: 'Where is it?',
    vocab: [
      ['en / dentro de', 'in', '📥'], ['sobre', 'on', '⬆️'], ['debajo de', 'under', '⬇️'], ['al lado de', 'next to', '↔️'],
      ['detrás de', 'behind', '🔙'], ['delante de', 'in front of', '🔜'],
      ['El gato está sobre la mesa', 'The cat is on the table', '🐱'], ['La pelota está debajo de la cama', 'The ball is under the bed', '⚽'],
      ['El libro está en la mochila', 'The book is in the backpack', '🎒'], ['¿Dónde está mi lápiz?', 'Where is my pencil?', '✏️'],
      ['El perro está detrás de la puerta', 'The dog is behind the door', '🚪']
    ],
    completar: [
      ['The cat is ___ the table', ['on', 'in', 'under'], 'on', 'El gato está sobre la mesa'],
      ['The ball is ___ the bed', ['under', 'on', 'in'], 'under', 'La pelota está debajo de la cama'],
      ['The book is ___ the backpack', ['in', 'on', 'behind'], 'in', 'El libro está en la mochila'],
      ['___ is my pencil?', ['Where', 'What', 'Who'], 'Where', '¿Dónde está mi lápiz?'],
      ['The dog is ___ the door', ['behind', 'in', 'on'], 'behind', 'El perro está detrás de la puerta']
    ],
    ordenar: [
      ['The cat is on the table', 'El gato está sobre la mesa'], ['Where is my pencil?', '¿Dónde está mi lápiz?'],
      ['The ball is under the bed', 'La pelota está debajo de la cama'], ['My house is next to the school', 'Mi casa está al lado de la escuela']
    ]
  },
  {
    titulo: 'Hay… (there is / there are)',
    tituloEn: 'There is… (hay)',
    vocab: [
      ['Hay un perro', 'There is a dog', '🐶'], ['Hay dos gatos', 'There are two cats', '🐱'],
      ['Hay una manzana en la mesa', 'There is an apple on the table', '🍎'], ['Hay tres libros', 'There are three books', '📚'],
      ['¿Hay leche?', 'Is there milk?', '🥛'], ['No hay agua', 'There is no water', '🚱'],
      ['¿Cuántos perros hay?', 'How many dogs are there?', '🐕'], ['Hay muchas estrellas', 'There are many stars', '⭐']
    ],
    completar: [
      ['There ___ a dog', ['is', 'are', 'am'], 'is', 'Hay un perro'],
      ['There ___ two cats', ['are', 'is', 'am'], 'are', 'Hay dos gatos'],
      ['There is ___ apple', ['an', 'a', 'two'], 'an', 'Hay una manzana'],
      ['There are three ___', ['books', 'book', 'a book'], 'books', 'Hay tres libros'],
      ['___ there milk?', ['Is', 'Are', 'Am'], 'Is', '¿Hay leche?'],
      ['How many dogs ___ there?', ['are', 'is', 'am'], 'are', '¿Cuántos perros hay?']
    ],
    ordenar: [
      ['There is a dog', 'Hay un perro'], ['There are two cats', 'Hay dos gatos'], ['Is there milk?', '¿Hay leche?'],
      ['There are many stars', 'Hay muchas estrellas']
    ]
  },
  // ---------------- Etapa 3 · Acciones ----------------
  {
    titulo: 'Verbos del día a día',
    tituloEn: 'Everyday verbs',
    vocab: [
      ['comer', 'eat', '🍽️'], ['beber', 'drink', '🥤'], ['jugar', 'play', '⚽'], ['correr', 'run', '🏃'],
      ['leer', 'read', '📖'], ['escribir', 'write', '✍️'], ['dormir', 'sleep', '😴'], ['cantar', 'sing', '🎤'],
      ['bailar', 'dance', '💃'], ['nadar', 'swim', '🏊'], ['caminar', 'walk', '🚶'], ['dibujar', 'draw', '🎨'],
      ['abrir', 'open', '📂'], ['cerrar', 'close', '🚪'], ['ayudar', 'help', '🤝'], ['aprender', 'learn', '🧠']
    ],
    completar: [
      ['I ___ a book', ['read', 'eat', 'swim'], 'read', 'Leo un libro'],
      ['We ___ soccer', ['play', 'drink', 'sleep'], 'play', 'Jugamos fútbol'],
      ['Fish ___ in the water', ['swim', 'run', 'write'], 'swim', 'Los peces nadan en el agua'],
      ['I ___ water', ['drink', 'draw', 'dance'], 'drink', 'Bebo agua']
    ],
    ordenar: [
      ['I play soccer', 'Juego fútbol'], ['We eat rice', 'Comemos arroz'], ['They run fast', 'Ellos corren rápido'],
      ['I read books', 'Leo libros'], ['Birds sing', 'Los pájaros cantan']
    ]
  },
  {
    titulo: 'Lo que hago siempre',
    tituloEn: 'Things I always do',
    vocab: [
      ['Yo juego', 'I play', '⚽'], ['Ella juega', 'She plays', '👧'], ['Él come', 'He eats', '🍽️'], ['Nosotros leemos', 'We read', '📚'],
      ['Mi gato duerme mucho', 'My cat sleeps a lot', '🐱'], ['Ella no come carne', "She doesn't eat meat", '🥗'],
      ['¿Tú juegas fútbol?', 'Do you play soccer?', '⚽'], ['Mi papá trabaja', 'My dad works', '👨‍💼'], ['Ellos viven aquí', 'They live here', '🏠']
    ],
    completar: [
      ['She ___ soccer', ['plays', 'play', 'playing'], 'plays', 'Ella juega fútbol'],
      ['They ___ books', ['read', 'reads', 'reading'], 'read', 'Ellos leen libros'],
      ['He ___ milk', ['drinks', 'drink', 'drinking'], 'drinks', 'Él bebe leche'],
      ['___ you play soccer?', ['Do', 'Does', 'Are'], 'Do', '¿Tú juegas fútbol?'],
      ['She ___ eat meat', ["doesn't", "don't", "isn't"], "doesn't", 'Ella no come carne'],
      ['My cat ___ a lot', ['sleeps', 'sleep', 'sleeping'], 'sleeps', 'Mi gato duerme mucho']
    ],
    ordenar: [
      ['She plays soccer', 'Ella juega fútbol'], ['My dad works', 'Mi papá trabaja'], ['Do you play soccer?', '¿Tú juegas fútbol?'],
      ['He drinks milk', 'Él bebe leche'], ['They live here', 'Ellos viven aquí']
    ]
  },
  {
    titulo: 'Lo que estoy haciendo',
    tituloEn: 'What I’m doing right now',
    vocab: [
      ['Estoy comiendo', 'I am eating', '🍽️'], ['Ella está leyendo', 'She is reading', '📖'], ['Están corriendo', 'They are running', '🏃'],
      ['Estamos jugando', 'We are playing', '🎲'], ['¿Qué estás haciendo?', 'What are you doing?', '🤔'],
      ['El perro está durmiendo', 'The dog is sleeping', '🐶'], ['Está lloviendo', 'It is raining', '🌧️'], ['Él está cantando', 'He is singing', '🎤']
    ],
    completar: [
      ['I am ___', ['eating', 'eat', 'eats'], 'eating', 'Estoy comiendo'],
      ['She ___ reading', ['is', 'are', 'am'], 'is', 'Ella está leyendo'],
      ['They are ___', ['running', 'run', 'runs'], 'running', 'Están corriendo'],
      ['What ___ you doing?', ['are', 'is', 'do'], 'are', '¿Qué estás haciendo?'],
      ['It is ___', ['raining', 'rain', 'rains'], 'raining', 'Está lloviendo']
    ],
    ordenar: [
      ['I am eating', 'Estoy comiendo'], ['She is reading a book', 'Ella está leyendo un libro'], ['What are you doing?', '¿Qué estás haciendo?'],
      ['The dog is sleeping', 'El perro está durmiendo'], ['We are playing', 'Estamos jugando']
    ]
  },
  {
    titulo: 'Mi rutina',
    tituloEn: 'My routine',
    vocab: [
      ['lunes', 'Monday', '📅'], ['martes', 'Tuesday', '📅'], ['miércoles', 'Wednesday', '📅'], ['jueves', 'Thursday', '📅'],
      ['viernes', 'Friday', '📅'], ['sábado', 'Saturday', '🎉'], ['domingo', 'Sunday', '☀️'],
      ['despertarse', 'wake up', '⏰'], ['desayunar', 'have breakfast', '🥣'], ['ir a la escuela', 'go to school', '🏫'],
      ['hacer la tarea', 'do homework', '📝'], ['irse a dormir', 'go to bed', '🛏️'], ['hoy', 'today', '📆'], ['mañana', 'tomorrow', '➡️']
    ],
    completar: [
      ['I wake ___ at seven', ['up', 'on', 'in'], 'up', 'Me despierto a las siete'],
      ['I go ___ school', ['to', 'at', 'in'], 'to', 'Voy a la escuela'],
      ['I ___ my homework', ['do', 'make', 'play'], 'do', 'Hago mi tarea'],
      ['Today is ___', ['Friday', 'tomorrow', 'school'], 'Friday', 'Hoy es viernes'],
      ['I go to bed at ___', ['night', 'Monday', 'breakfast'], 'night', 'Me voy a dormir en la noche']
    ],
    ordenar: [
      ['I wake up at seven', 'Me despierto a las siete'], ['I go to school', 'Voy a la escuela'], ['I do my homework', 'Hago mi tarea'],
      ['Today is Friday', 'Hoy es viernes'], ['I have breakfast', 'Desayuno']
    ]
  },
  {
    titulo: 'Puedo y me gusta',
    tituloEn: 'I can and I like',
    vocab: [
      ['Puedo nadar', 'I can swim', '🏊'], ['Ella puede correr', 'She can run', '🏃‍♀️'], ['No puedo volar', "I can't fly", '🙅'],
      ['¿Puedes ayudarme?', 'Can you help me?', '🙋'], ['Me gusta el helado', 'I like ice cream', '🍦'],
      ['No me gustan las arañas', "I don't like spiders", '🕷️'], ['A ella le gusta bailar', 'She likes to dance', '💃'],
      ['¿Te gusta el fútbol?', 'Do you like soccer?', '⚽']
    ],
    completar: [
      ['I ___ swim', ['can', 'cans', 'am'], 'can', 'Puedo nadar'],
      ['Birds can ___', ['fly', 'flies', 'flying'], 'fly', 'Los pájaros pueden volar'],
      ['I ___ like spiders', ["don't", "doesn't", 'not'], "don't", 'No me gustan las arañas'],
      ['She ___ to dance', ['likes', 'like', 'liking'], 'likes', 'A ella le gusta bailar'],
      ['___ you help me?', ['Can', 'Do', 'Are'], 'Can', '¿Puedes ayudarme?']
    ],
    ordenar: [
      ['I can swim', 'Puedo nadar'], ['I like ice cream', 'Me gusta el helado'], ['Can you help me?', '¿Puedes ayudarme?'],
      ['She likes to dance', 'A ella le gusta bailar'], ['Birds can fly', 'Los pájaros pueden volar']
    ]
  },

  // ---------------- Etapa 4 · Nivel avanzado ----------------
  {
    titulo: 'Ayer era… (was / were)',
    tituloEn: 'Yesterday it was… (era / estaba)',
    vocab: [
      ['ayer', 'yesterday', '⏪'], ['Yo estaba cansado', 'I was tired', '😴'], ['Ella estaba feliz', 'She was happy', '😊'],
      ['Estábamos en casa', 'We were at home', '🏠'], ['Ellos estaban en la escuela', 'They were at school', '🏫'],
      ['Fue divertido', 'It was fun', '🎉'], ['¿Estabas triste?', 'Were you sad?', '😢'], ['No hacía frío', "It wasn't cold", '🌤️']
    ],
    completar: [
      ['I ___ tired', ['was', 'were', 'am'], 'was', 'Yo estaba cansado'],
      ['They ___ at school', ['were', 'was', 'is'], 'were', 'Ellos estaban en la escuela'],
      ['It ___ fun', ['was', 'were', 'are'], 'was', 'Fue divertido'],
      ['___ you sad?', ['Were', 'Was', 'Did'], 'Were', '¿Estabas triste?'],
      ['We ___ at home yesterday', ['were', 'was', 'are'], 'were', 'Ayer estábamos en casa'],
      ['It ___ cold', ["wasn't", "weren't", "isn't"], "wasn't", 'No hacía frío']
    ],
    ordenar: [
      ['I was tired', 'Yo estaba cansado'], ['It was fun', 'Fue divertido'], ['Were you sad?', '¿Estabas triste?'],
      ['We were at home yesterday', 'Ayer estábamos en casa']
    ]
  },
  {
    titulo: 'Lo que hice (pasado)',
    tituloEn: 'What I did (past)',
    vocab: [
      ['Jugué fútbol', 'I played soccer', '⚽'], ['Vimos una película', 'We watched a movie', '🎬'], ['Ella fue a la playa', 'She went to the beach', '🏖️'],
      ['Comí pizza', 'I ate pizza', '🍕'], ['Él escribió una carta', 'He wrote a letter', '✉️'], ['Corrimos rápido', 'We ran fast', '🏃'],
      ['¿Qué hiciste ayer?', 'What did you do yesterday?', '🤔'], ['No fui a la escuela', "I didn't go to school", '🏠']
    ],
    completar: [
      ['I ___ soccer yesterday', ['played', 'play', 'playing'], 'played', 'Ayer jugué fútbol'],
      ['She ___ to the beach', ['went', 'goed', 'go'], 'went', 'Ella fue a la playa'],
      ['We ___ pizza', ['ate', 'eated', 'eat'], 'ate', 'Comimos pizza'],
      ['He ___ a letter', ['wrote', 'writed', 'write'], 'wrote', 'Él escribió una carta'],
      ["I didn't ___ to school", ['go', 'went', 'goes'], 'go', 'No fui a la escuela'],
      ['What ___ you do yesterday?', ['did', 'do', 'does'], 'did', '¿Qué hiciste ayer?']
    ],
    ordenar: [
      ['I played soccer', 'Jugué fútbol'], ['We watched a movie', 'Vimos una película'], ['She went to the beach', 'Ella fue a la playa'],
      ['What did you do yesterday?', '¿Qué hiciste ayer?']
    ]
  },
  {
    titulo: 'Comparar',
    tituloEn: 'Comparing',
    vocab: [
      ['más grande', 'bigger', '🐘'], ['más pequeño', 'smaller', '🐜'], ['más alto', 'taller', '🦒'], ['más rápido', 'faster', '🐆'],
      ['mejor', 'better', '👍'], ['peor', 'worse', '👎'], ['el más grande', 'the biggest', '🐋'], ['más bonito', 'more beautiful', '🌹'],
      ['El elefante es más grande que el perro', 'The elephant is bigger than the dog', '🐘']
    ],
    completar: [
      ['An elephant is ___ than a dog', ['bigger', 'big', 'biggest'], 'bigger', 'Un elefante es más grande que un perro'],
      ['A cheetah is ___ than a turtle', ['faster', 'fast', 'fastest'], 'faster', 'El guepardo es más rápido que la tortuga'],
      ['The whale is the ___ animal', ['biggest', 'bigger', 'big'], 'biggest', 'La ballena es el animal más grande'],
      ['My drawing is ___ than yours', ['better', 'gooder', 'best'], 'better', 'Mi dibujo es mejor que el tuyo'],
      ['This flower is ___ beautiful', ['more', 'most', 'much'], 'more', 'Esta flor es más bonita'],
      ['I am ___ than my brother', ['taller', 'tall', 'tallest'], 'taller', 'Soy más alto que mi hermano']
    ],
    ordenar: [
      ['The elephant is bigger than the dog', 'El elefante es más grande que el perro'], ['I am taller than my brother', 'Soy más alto que mi hermano'],
      ['The whale is the biggest animal', 'La ballena es el animal más grande'], ['My drawing is better', 'Mi dibujo es mejor']
    ]
  },
  {
    titulo: 'Lo que haré (futuro)',
    tituloEn: 'What I will do (future)',
    vocab: [
      ['mañana', 'tomorrow', '📆'], ['Te ayudaré', 'I will help you', '🤝'], ['Lloverá mañana', 'It will rain tomorrow', '🌧️'],
      ['Voy a viajar', 'I am going to travel', '✈️'], ['Ella va a cantar', 'She is going to sing', '🎤'],
      ['¿Vendrás a mi fiesta?', 'Will you come to my party?', '🎉'], ['No llegaré tarde', "I won't be late", '⏰'], ['Vamos a jugar', 'We are going to play', '🎲']
    ],
    completar: [
      ['I ___ help you', ['will', 'am', 'was'], 'will', 'Te ayudaré'],
      ['It will ___ tomorrow', ['rain', 'rains', 'rained'], 'rain', 'Lloverá mañana'],
      ['She is going ___ sing', ['to', 'for', 'at'], 'to', 'Ella va a cantar'],
      ['___ you come to my party?', ['Will', 'Are', 'Did'], 'Will', '¿Vendrás a mi fiesta?'],
      ['I ___ be late', ["won't", "willn't", "don't"], "won't", 'No llegaré tarde'],
      ['We are ___ to play', ['going', 'go', 'went'], 'going', 'Vamos a jugar']
    ],
    ordenar: [
      ['I will help you', 'Te ayudaré'], ['It will rain tomorrow', 'Lloverá mañana'], ['We are going to play', 'Vamos a jugar'],
      ['Will you come to my party?', '¿Vendrás a mi fiesta?']
    ]
  },
  {
    titulo: 'Palabras trampa (falsos amigos)',
    tituloEn: 'Tricky words (false friends)',
    vocab: [
      ['biblioteca', 'library', '📚'], ['librería', 'bookstore', '🏪'], ['avergonzado', 'embarrassed', '😳'], ['en realidad', 'actually', '💡'],
      ['actual', 'current', '🕒'], ['alfombra', 'carpet', '🟥'], ['carpeta', 'folder', '📁'], ['éxito', 'success', '🏆'],
      ['salida', 'exit', '🚪'], ['ropa', 'clothes', '👕'], ['cuerda', 'rope', '🪢'], ['recordar', 'remember', '🧠']
    ],
    completar: [
      ['I read books at the ___', ['library', 'bookstore', 'carpet'], 'library', 'Leo libros en la biblioteca'],
      ['The ___ is on the floor', ['carpet', 'folder', 'clothes'], 'carpet', 'La alfombra está en el piso'],
      ['Follow the signs to the ___', ['exit', 'success', 'current'], 'exit', 'Sigue las señales hacia la salida'],
      ['Our trip was a great ___', ['success', 'exit', 'rope'], 'success', 'Nuestro viaje fue un gran éxito'],
      ['Put on your ___', ['clothes', 'ropes', 'carpet'], 'clothes', 'Ponte la ropa'],
      ['I feel ___', ['embarrassed', 'current', 'library'], 'embarrassed', 'Me siento avergonzado']
    ],
    ordenar: [
      ['I read books at the library', 'Leo libros en la biblioteca'], ['Our trip was a great success', 'Nuestro viaje fue un gran éxito'],
      ['Put on your clothes', 'Ponte la ropa'], ['I remember you', 'Me acuerdo de ti']
    ]
  }
];
