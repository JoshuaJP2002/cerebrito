/* =========================================================
   Cerebrito — Curso de inglés del juego "Traductor veloz"
   Una entrada por sección del camino (sección 1 = posición 0).
   - vocab:     [español, inglés, emoji]  → preguntas de elegir la traducción y de escuchar
   - completar: [frase con ___, opciones, correcta, traducción]
   - ordenar:   [frase en inglés, traducción]  → tocar las palabras en orden
   Para agregar más secciones (11 a 20), copia el formato de abajo.
   ========================================================= */
window.CURSO_INGLES = [
  // ---------------- Etapa 1 · Primeras palabras ----------------
  {
    titulo: 'Saludos y cortesía',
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
  }
];
