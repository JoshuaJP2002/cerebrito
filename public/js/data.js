/* =========================================================
   Cerebrito — base de datos de palabras
   Cada palabra tiene:
   - simple / ejemploSimple   → para niños y jóvenes
   - adulto / ejemploAdulto   → para adultos
   - traducciones             → en, fr, pt, it, de
   Para agregar palabras, copia un objeto y cambia los datos.
   ========================================================= */

window.PALABRAS = [
  {
    palabra: 'casa', emoji: '🏠', tipo: 'sustantivo femenino', silabas: 'ca·sa',
    simple: 'Lugar donde vive una familia. Tiene paredes, techo y puertas para protegernos del frío y la lluvia.',
    ejemploSimple: 'Después de la escuela, vuelvo a mi casa a merendar.',
    adulto: 'Edificio o parte de él destinado a vivienda. Por extensión, hogar o conjunto de personas que viven juntas; también, empresa o establecimiento comercial (casa editorial).',
    ejemploAdulto: 'Compraron una casa con patio a las afueras de la ciudad.',
    sinonimos: ['hogar', 'vivienda', 'morada'],
    traducciones: { en: 'house / home', fr: 'maison', pt: 'casa', it: 'casa', de: 'Haus' }
  },
  {
    palabra: 'perro', emoji: '🐶', tipo: 'sustantivo masculino', silabas: 'pe·rro',
    simple: 'Animal de cuatro patas que ladra, mueve la cola cuando está contento y es muy buen amigo de las personas.',
    ejemploSimple: 'Mi perro me espera en la puerta todos los días.',
    adulto: 'Mamífero carnívoro doméstico de la familia de los cánidos (Canis familiaris), con gran variedad de razas, criado desde hace miles de años para compañía, guarda, caza o trabajo.',
    ejemploAdulto: 'El perro guía ayuda a su dueño a cruzar la calle con seguridad.',
    sinonimos: ['can', 'chucho'],
    traducciones: { en: 'dog', fr: 'chien', pt: 'cão / cachorro', it: 'cane', de: 'Hund' }
  },
  {
    palabra: 'gato', emoji: '🐱', tipo: 'sustantivo masculino', silabas: 'ga·to',
    simple: 'Animal pequeño y peludo que maúlla, tiene bigotes y le encanta dormir y jugar con ovillos.',
    ejemploSimple: 'El gato se acurrucó al sol en la ventana.',
    adulto: 'Mamífero felino doméstico (Felis catus), de cuerpo flexible, uñas retráctiles y gran agilidad. También, herramienta que sirve para levantar grandes pesos a poca altura.',
    ejemploAdulto: 'Usó el gato hidráulico para cambiar la llanta del carro.',
    sinonimos: ['minino', 'michi'],
    traducciones: { en: 'cat', fr: 'chat', pt: 'gato', it: 'gatto', de: 'Katze' }
  },
  {
    palabra: 'sol', emoji: '☀️', tipo: 'sustantivo masculino', silabas: 'sol',
    simple: 'La gran estrella que vemos en el cielo de día. Nos da luz y calor.',
    ejemploSimple: 'Hoy salió el sol y fuimos a la playa.',
    adulto: 'Estrella central del sistema solar, alrededor de la cual orbitan la Tierra y los demás planetas; su energía, producida por fusión nuclear, hace posible la vida en el planeta.',
    ejemploAdulto: 'La luz del Sol tarda unos ocho minutos en llegar a la Tierra.',
    sinonimos: ['astro rey'],
    traducciones: { en: 'sun', fr: 'soleil', pt: 'sol', it: 'sole', de: 'Sonne' }
  },
  {
    palabra: 'luna', emoji: '🌙', tipo: 'sustantivo femenino', silabas: 'lu·na',
    simple: 'La bola brillante que vemos en el cielo de noche. A veces se ve redonda y a veces como una sonrisa.',
    ejemploSimple: 'Desde mi cuarto veo la luna llena.',
    adulto: 'Satélite natural de la Tierra, que la orbita aproximadamente cada 27 días y refleja la luz solar mostrando distintas fases; su gravedad influye en las mareas.',
    ejemploAdulto: 'La luna llena provocó una marea más alta de lo normal.',
    sinonimos: ['satélite'],
    traducciones: { en: 'moon', fr: 'lune', pt: 'lua', it: 'luna', de: 'Mond' }
  },
  {
    palabra: 'agua', emoji: '💧', tipo: 'sustantivo femenino', silabas: 'a·gua',
    simple: 'Líquido transparente que bebemos para vivir. Está en los ríos, el mar y la lluvia.',
    ejemploSimple: 'Tomo agua cuando tengo sed después de jugar.',
    adulto: 'Sustancia líquida, inodora, insípida e incolora en pequeñas cantidades, formada por dos átomos de hidrógeno y uno de oxígeno (H₂O); es esencial para la vida y cubre cerca del 71 % de la superficie terrestre.',
    ejemploAdulto: 'El acceso al agua potable es un derecho humano reconocido.',
    sinonimos: ['líquido'],
    traducciones: { en: 'water', fr: 'eau', pt: 'água', it: 'acqua', de: 'Wasser' }
  },
  {
    palabra: 'árbol', emoji: '🌳', tipo: 'sustantivo masculino', silabas: 'ár·bol',
    simple: 'Planta grande con tronco de madera, ramas y hojas. Nos da sombra, frutas y aire limpio.',
    ejemploSimple: 'Trepamos al árbol del parque.',
    adulto: 'Planta perenne de tronco leñoso que se ramifica a cierta altura del suelo; produce oxígeno, captura carbono y sostiene la biodiversidad. En sentido figurado, estructura ramificada (árbol genealógico).',
    ejemploAdulto: 'Dibujó el árbol genealógico de su familia.',
    sinonimos: ['planta leñosa'],
    traducciones: { en: 'tree', fr: 'arbre', pt: 'árvore', it: 'albero', de: 'Baum' }
  },
  {
    palabra: 'libro', emoji: '📚', tipo: 'sustantivo masculino', silabas: 'li·bro',
    simple: 'Muchas hojas de papel unidas con historias, dibujos o información para leer y aprender.',
    ejemploSimple: 'Mi libro favorito tiene dragones.',
    adulto: 'Obra científica, literaria o de cualquier otra índole, impresa o digital, con extensión suficiente para formar un volumen. También, conjunto de hojas encuadernadas.',
    ejemploAdulto: 'Publicó su primer libro de ensayos.',
    sinonimos: ['obra', 'volumen', 'tomo'],
    traducciones: { en: 'book', fr: 'livre', pt: 'livro', it: 'libro', de: 'Buch' }
  },
  {
    palabra: 'escuela', emoji: '🏫', tipo: 'sustantivo femenino', silabas: 'es·cue·la',
    simple: 'Lugar donde vamos a aprender cosas nuevas con maestros y compañeros.',
    ejemploSimple: 'En la escuela aprendí a sumar.',
    adulto: 'Establecimiento público o privado donde se imparte enseñanza. También, conjunto de seguidores de una doctrina, estilo o maestro (escuela impresionista).',
    ejemploAdulto: 'Pertenece a la escuela de pensamiento clásico en economía.',
    sinonimos: ['colegio', 'academia', 'instituto'],
    traducciones: { en: 'school', fr: 'école', pt: 'escola', it: 'scuola', de: 'Schule' }
  },
  {
    palabra: 'amigo', emoji: '🤝', tipo: 'sustantivo masculino', silabas: 'a·mi·go',
    simple: 'Persona que te quiere, juega contigo, te ayuda y en quien puedes confiar.',
    ejemploSimple: 'Mi amigo me prestó sus colores.',
    adulto: 'Persona con quien se mantiene una relación de afecto, confianza y apoyo mutuo, no basada en el parentesco. Como adjetivo, afín o partidario de algo.',
    ejemploAdulto: 'Es muy amigo de la puntualidad.',
    sinonimos: ['compañero', 'camarada', 'colega'],
    traducciones: { en: 'friend', fr: 'ami', pt: 'amigo', it: 'amico', de: 'Freund' }
  },
  {
    palabra: 'feliz', emoji: '😊', tipo: 'adjetivo', silabas: 'fe·liz',
    simple: 'Cuando te sientes muy contento y con ganas de sonreír.',
    ejemploSimple: 'Me siento feliz cuando juego con mi familia.',
    adulto: 'Que siente o expresa felicidad, un estado de satisfacción y bienestar. También se dice de lo que ocurre con acierto u oportunidad (una idea feliz).',
    ejemploAdulto: 'Fue una feliz coincidencia encontrarnos en el aeropuerto.',
    sinonimos: ['contento', 'alegre', 'dichoso'],
    traducciones: { en: 'happy', fr: 'heureux', pt: 'feliz', it: 'felice', de: 'glücklich' }
  },
  {
    palabra: 'triste', emoji: '😢', tipo: 'adjetivo', silabas: 'tris·te',
    simple: 'Cuando te sientes mal por dentro y a veces tienes ganas de llorar.',
    ejemploSimple: 'Estaba triste porque se rompió mi juguete.',
    adulto: 'Que siente o expresa pena, melancolía o aflicción. También se aplica a lo que produce ese sentimiento o a lo que resulta insuficiente o pobre (un triste salario).',
    ejemploAdulto: 'Recibió la triste noticia por teléfono.',
    sinonimos: ['apenado', 'afligido', 'melancólico'],
    traducciones: { en: 'sad', fr: 'triste', pt: 'triste', it: 'triste', de: 'traurig' }
  },
  {
    palabra: 'correr', emoji: '🏃', tipo: 'verbo', silabas: 'co·rrer',
    simple: 'Moverse muy rápido usando las piernas, más rápido que caminar.',
    ejemploSimple: 'Corrí hasta la meta y gané la carrera.',
    adulto: 'Desplazarse rápidamente de modo que, entre un paso y el siguiente, ambos pies quedan por un momento en el aire. Por extensión, fluir un líquido, transcurrir el tiempo o apresurarse a hacer algo.',
    ejemploAdulto: 'El tiempo corre y aún no terminamos el informe.',
    sinonimos: ['trotar', 'apresurarse', 'darse prisa'],
    traducciones: { en: 'to run', fr: 'courir', pt: 'correr', it: 'correre', de: 'laufen' }
  },
  {
    palabra: 'comer', emoji: '🍎', tipo: 'verbo', silabas: 'co·mer',
    simple: 'Masticar y tragar alimentos para tener energía y crecer.',
    ejemploSimple: 'Me gusta comer frutas en el recreo.',
    adulto: 'Ingerir alimentos por la boca. También, tomar la comida principal del día y, en sentido figurado, consumir o gastar algo poco a poco.',
    ejemploAdulto: 'En muchas familias se acostumbra comer juntos los domingos.',
    sinonimos: ['alimentarse', 'ingerir', 'almorzar'],
    traducciones: { en: 'to eat', fr: 'manger', pt: 'comer', it: 'mangiare', de: 'essen' }
  },
  {
    palabra: 'aprender', emoji: '🧠', tipo: 'verbo', silabas: 'a·pren·der',
    simple: 'Llegar a saber algo nuevo o a hacer algo que antes no sabías.',
    ejemploSimple: 'Este año aprendí a montar bicicleta.',
    adulto: 'Adquirir conocimientos, habilidades o conductas por medio del estudio, la experiencia o la práctica.',
    ejemploAdulto: 'Aprender un idioma requiere constancia y exposición diaria.',
    sinonimos: ['estudiar', 'instruirse', 'asimilar'],
    traducciones: { en: 'to learn', fr: 'apprendre', pt: 'aprender', it: 'imparare', de: 'lernen' }
  },
  {
    palabra: 'computadora', emoji: '💻', tipo: 'sustantivo femenino', silabas: 'com·pu·ta·do·ra',
    simple: 'Máquina que nos ayuda a escribir, dibujar, jugar y buscar información.',
    ejemploSimple: 'Hice mi tarea en la computadora.',
    adulto: 'Máquina electrónica programable que procesa datos según instrucciones almacenadas (programas) y realiza cálculos y operaciones lógicas a gran velocidad. En España se le llama ordenador.',
    ejemploAdulto: 'Configuró la computadora para ejecutar el servidor de pruebas.',
    sinonimos: ['ordenador', 'computador', 'PC'],
    traducciones: { en: 'computer', fr: 'ordinateur', pt: 'computador', it: 'computer', de: 'Computer' }
  },
  {
    palabra: 'corazón', emoji: '❤️', tipo: 'sustantivo masculino', silabas: 'co·ra·zón',
    simple: 'Parte del cuerpo dentro del pecho que late y lleva la sangre a todo el cuerpo. También es símbolo del amor.',
    ejemploSimple: 'Siento latir mi corazón cuando corro.',
    adulto: 'Órgano muscular hueco que impulsa la sangre a través del sistema circulatorio. En sentido figurado, centro de algo o sede de los sentimientos.',
    ejemploAdulto: 'La plaza está en el corazón de la ciudad.',
    sinonimos: ['centro', 'núcleo'],
    traducciones: { en: 'heart', fr: 'cœur', pt: 'coração', it: 'cuore', de: 'Herz' }
  },
  {
    palabra: 'estrella', emoji: '⭐', tipo: 'sustantivo femenino', silabas: 'es·tre·lla',
    simple: 'Puntitos de luz que brillan en el cielo de noche. ¡En realidad son soles muy lejanos!',
    ejemploSimple: 'Contamos estrellas en el campamento.',
    adulto: 'Cuerpo celeste que emite luz propia por reacciones de fusión nuclear en su interior. En sentido figurado, persona que destaca en su profesión, especialmente en el espectáculo o el deporte.',
    ejemploAdulto: 'Se convirtió en la estrella del equipo.',
    sinonimos: ['astro', 'lucero'],
    traducciones: { en: 'star', fr: 'étoile', pt: 'estrela', it: 'stella', de: 'Stern' }
  },
  {
    palabra: 'flor', emoji: '🌸', tipo: 'sustantivo femenino', silabas: 'flor',
    simple: 'Parte bonita y colorida de las plantas que muchas veces huele rico.',
    ejemploSimple: 'Le regalé una flor a mi mamá.',
    adulto: 'Órgano reproductor de las plantas con flores (angiospermas), formado generalmente por cáliz, corola, estambres y pistilo. En sentido figurado, lo mejor y más selecto de algo.',
    ejemploAdulto: 'Las abejas polinizan la flor al buscar néctar.',
    sinonimos: ['capullo', 'pimpollo'],
    traducciones: { en: 'flower', fr: 'fleur', pt: 'flor', it: 'fiore', de: 'Blume' }
  },
  {
    palabra: 'música', emoji: '🎵', tipo: 'sustantivo femenino', silabas: 'mú·si·ca',
    simple: 'Sonidos bonitos que se hacen con la voz o con instrumentos, como las canciones.',
    ejemploSimple: 'Bailamos con la música de la radio.',
    adulto: 'Arte de combinar sonidos y silencios de acuerdo con principios de melodía, armonía y ritmo, con fines expresivos o estéticos.',
    ejemploAdulto: 'La música del Caribe mezcla raíces africanas, europeas e indígenas.',
    sinonimos: ['melodía', 'armonía'],
    traducciones: { en: 'music', fr: 'musique', pt: 'música', it: 'musica', de: 'Musik' }
  },
  {
    palabra: 'familia', emoji: '👨‍👩‍👧', tipo: 'sustantivo femenino', silabas: 'fa·mi·lia',
    simple: 'Grupo de personas que se quieren y se cuidan, como papás, hermanos, abuelos y tíos.',
    ejemploSimple: 'Los domingos visitamos a mi familia.',
    adulto: 'Grupo de personas emparentadas entre sí que viven juntas o comparten vínculos. En biología, categoría de clasificación situada entre el orden y el género.',
    ejemploAdulto: 'El león pertenece a la familia de los félidos.',
    sinonimos: ['parentela', 'hogar', 'clan'],
    traducciones: { en: 'family', fr: 'famille', pt: 'família', it: 'famiglia', de: 'Familie' }
  },
  {
    palabra: 'tiempo', emoji: '⏰', tipo: 'sustantivo masculino', silabas: 'tiem·po',
    simple: 'Lo que pasa mientras hacemos cosas: segundos, minutos, horas y días. También es si hace sol, lluvia o frío.',
    ejemploSimple: '¿Qué tiempo hace hoy?',
    adulto: 'Magnitud física que permite ordenar la secuencia de los sucesos. También, estado de la atmósfera en un lugar y momento dados, y en gramática, categoría verbal que sitúa la acción (presente, pasado, futuro).',
    ejemploAdulto: 'Gestionar bien el tiempo mejora la productividad.',
    sinonimos: ['época', 'periodo', 'clima'],
    traducciones: { en: 'time / weather', fr: 'temps', pt: 'tempo', it: 'tempo', de: 'Zeit / Wetter' }
  },
  {
    palabra: 'mariposa', emoji: '🦋', tipo: 'sustantivo femenino', silabas: 'ma·ri·po·sa',
    simple: 'Insecto con alas grandes y de colores. ¡Antes de volar fue una oruga!',
    ejemploSimple: 'Una mariposa se posó en mi mano.',
    adulto: 'Insecto del orden de los lepidópteros, con cuatro alas cubiertas de escamas y metamorfosis completa (huevo, oruga, crisálida y adulto). También, estilo de natación.',
    ejemploAdulto: 'Ganó la medalla en los 100 metros mariposa.',
    sinonimos: ['lepidóptero'],
    traducciones: { en: 'butterfly', fr: 'papillon', pt: 'borboleta', it: 'farfalla', de: 'Schmetterling' }
  },
  {
    palabra: 'arcoíris', emoji: '🌈', tipo: 'sustantivo masculino', silabas: 'ar·co·í·ris',
    simple: 'Franja de colores que aparece en el cielo cuando sale el sol después de llover.',
    ejemploSimple: 'Después de la lluvia vimos un arcoíris enorme.',
    adulto: 'Fenómeno óptico en forma de arco con los colores del espectro visible, producido por la refracción, reflexión y dispersión de la luz solar en las gotas de agua de la atmósfera.',
    ejemploAdulto: 'El arcoíris se forma cuando el sol queda a espaldas del observador.',
    sinonimos: ['arco iris'],
    traducciones: { en: 'rainbow', fr: 'arc-en-ciel', pt: 'arco-íris', it: 'arcobaleno', de: 'Regenbogen' }
  },
  {
    palabra: 'valiente', emoji: '🦁', tipo: 'adjetivo', silabas: 'va·lien·te',
    simple: 'Alguien que hace algo aunque le dé miedo, porque es lo correcto.',
    ejemploSimple: 'Fue valiente al decir la verdad.',
    adulto: 'Que actúa con valor y decisión ante el peligro, la dificultad o el miedo. También se aplica a lo que se hace con audacia (una propuesta valiente).',
    ejemploAdulto: 'Presentó una propuesta valiente frente a la junta directiva.',
    sinonimos: ['audaz', 'intrépido', 'osado'],
    traducciones: { en: 'brave', fr: 'courageux', pt: 'corajoso', it: 'coraggioso', de: 'mutig' }
  },
  {
    palabra: 'curiosidad', emoji: '🔍', tipo: 'sustantivo femenino', silabas: 'cu·rio·si·dad',
    simple: 'Ganas de saber, preguntar y descubrir cosas nuevas.',
    ejemploSimple: 'Por curiosidad, abrí el libro de los planetas.',
    adulto: 'Deseo de saber o averiguar algo, motor del aprendizaje y la investigación. También, cosa rara o interesante (una curiosidad histórica).',
    ejemploAdulto: 'La curiosidad científica impulsa los grandes descubrimientos.',
    sinonimos: ['interés', 'inquietud'],
    traducciones: { en: 'curiosity', fr: 'curiosité', pt: 'curiosidade', it: 'curiosità', de: 'Neugier' }
  },
  {
    palabra: 'planeta', emoji: '🪐', tipo: 'sustantivo masculino', silabas: 'pla·ne·ta',
    simple: 'Mundo grande y redondo que gira alrededor de una estrella. ¡La Tierra es nuestro planeta!',
    ejemploSimple: 'Júpiter es el planeta más grande del sistema solar.',
    adulto: 'Cuerpo celeste que orbita una estrella, tiene masa suficiente para adoptar forma casi esférica y ha despejado la vecindad de su órbita, según la definición de la Unión Astronómica Internacional (2006).',
    ejemploAdulto: 'Desde 2006, Plutón se clasifica como planeta enano.',
    sinonimos: ['mundo', 'astro'],
    traducciones: { en: 'planet', fr: 'planète', pt: 'planeta', it: 'pianeta', de: 'Planet' }
  },
  {
    palabra: 'ciencia', emoji: '🔬', tipo: 'sustantivo femenino', silabas: 'cien·cia',
    simple: 'Forma de descubrir cómo funciona el mundo haciendo preguntas, observando y haciendo experimentos.',
    ejemploSimple: 'En la clase de ciencia hicimos un volcán.',
    adulto: 'Conjunto de conocimientos obtenidos mediante la observación, la experimentación y el razonamiento sistemático, organizados en leyes y teorías verificables.',
    ejemploAdulto: 'La ciencia de datos combina estadística y programación.',
    sinonimos: ['saber', 'conocimiento', 'disciplina'],
    traducciones: { en: 'science', fr: 'science', pt: 'ciência', it: 'scienza', de: 'Wissenschaft' }
  },
  {
    palabra: 'energía', emoji: '⚡', tipo: 'sustantivo femenino', silabas: 'e·ner·gí·a',
    simple: 'La fuerza que nos permite movernos, jugar y hacer funcionar las máquinas.',
    ejemploSimple: 'Desayunar me da energía para todo el día.',
    adulto: 'Capacidad de un sistema para realizar trabajo, que se manifiesta en distintas formas (cinética, térmica, eléctrica, química) y se conserva en sus transformaciones. También, vigor para actuar.',
    ejemploAdulto: 'La energía solar es una fuente renovable.',
    sinonimos: ['fuerza', 'vigor', 'potencia'],
    traducciones: { en: 'energy', fr: 'énergie', pt: 'energia', it: 'energia', de: 'Energie' }
  },
  {
    palabra: 'respeto', emoji: '🙏', tipo: 'sustantivo masculino', silabas: 'res·pe·to',
    simple: 'Tratar bien a los demás, escucharlos y cuidar sus cosas, aunque piensen distinto.',
    ejemploSimple: 'Mostramos respeto al esperar nuestro turno para hablar.',
    adulto: 'Consideración y reconocimiento del valor, los derechos y la dignidad de las personas, las normas o las cosas; base de la convivencia.',
    ejemploAdulto: 'El respeto a la diversidad fortalece a una comunidad.',
    sinonimos: ['consideración', 'deferencia', 'tolerancia'],
    traducciones: { en: 'respect', fr: 'respect', pt: 'respeito', it: 'rispetto', de: 'Respekt' }
  }
];
