/* =========================================================
   Cerebrito — Cuentos
   - Clásicos de DOMINIO PÚBLICO (Esopo, Perrault, Grimm, Andersen, cuentos populares),
     contados con palabras propias de Cerebrito (no se copia ninguna traducción).
   - Historias ORIGINALES de Cerebrito.
   Formato del texto: {palabra} o {forma|lema} marca una "palabra nueva":
   se resalta y al tocarla se abre en el diccionario (lema = cómo se busca).
   ========================================================= */
window.HISTORIAS = [
  {
    id: 'liebre-tortuga',
    titulo: 'La liebre y la tortuga',
    autor: 'Fábula de Esopo',
    tipo: 'fabula',
    edad: '3-6',
    color: 1,
    portada: ['🐢', '🐇', '🏁'],
    resumen: 'Una liebre muy rápida se burla de una tortuga lenta… hasta que hacen una carrera.',
    paginas: [
      { dibujo: '🐇💨', texto: 'En un prado verde vivía una liebre que corría más rápido que el viento. Le encantaba presumir: —¡Nadie en el bosque es tan veloz como yo!' },
      { dibujo: '🐢🌿', texto: 'Un día vio pasar a una tortuga que caminaba despacito, paso a paso. La liebre se rio tanto que se le movían las orejas.' },
      { dibujo: '🐢🤝🐇', texto: '—Te reto a una carrera —dijo la tortuga con calma. Los animales no lo podían creer. ¿Una tortuga contra una liebre?' },
      { dibujo: '🏁🦉', texto: 'El búho marcó la salida y la meta. ¡Uno, dos, tres! La liebre salió disparada y en un momento dejó a la tortuga muy atrás.' },
      { dibujo: '🐇😴🌳', texto: '—Tengo tiempo de sobra —pensó la liebre, y se acostó a la sombra de un árbol. Sin darse cuenta, se quedó dormida.' },
      { dibujo: '🐢👣', texto: 'Mientras tanto, la tortuga seguía caminando sin parar. Paso a paso, con {paciencia}, pasó junto a la liebre dormida.' },
      { dibujo: '🐢🏆🎉', texto: 'Cuando la liebre despertó, corrió con todas sus fuerzas… pero era tarde. ¡La tortuga ya había cruzado la meta! Todos los animales aplaudieron.' }
    ],
    moraleja: 'La {constancia} vale más que la rapidez. No hay que burlarse de nadie.',
    preguntas: [
      ['¿Por qué perdió la liebre?', ['Porque se quedó dormida', 'Porque se cayó', 'Porque se perdió'], 0],
      ['¿Cómo caminaba la tortuga?', ['Saltando', 'Paso a paso, sin parar', 'Muy rápido'], 1],
      ['¿Quién marcó la salida?', ['El zorro', 'La tortuga', 'El búho'], 2]
    ]
  },
  {
    id: 'leon-raton',
    titulo: 'El león y el ratón',
    autor: 'Fábula de Esopo',
    tipo: 'fabula',
    edad: '3-6',
    color: 3,
    portada: ['🦁', '🐭', '🕸️'],
    resumen: 'Un ratoncito le promete ayuda al rey de la selva. ¿Podrá alguien tan pequeño ayudar a alguien tan grande?',
    paginas: [
      { dibujo: '🦁😴', texto: 'Un gran león dormía la siesta bajo el sol. Un ratoncito que pasaba por allí subió por su lomo sin querer y lo despertó.' },
      { dibujo: '🦁🐾🐭', texto: '¡Zas! El león atrapó al ratón con su enorme pata. —¿Cómo te atreves a despertarme? —rugió.' },
      { dibujo: '🐭🙏', texto: '—Por favor, déjame ir —dijo el ratón temblando—. Algún día yo podré ayudarte.' },
      { dibujo: '🦁😂', texto: 'El león se rio. ¿Cómo podría ayudarle algo tan chiquito? Pero le pareció gracioso y lo dejó ir.' },
      { dibujo: '🕸️🦁', texto: 'Días después, el león cayó en una red de cazadores. Rugía y rugía, pero mientras más se movía, más se enredaba.' },
      { dibujo: '🐭🦷', texto: 'El ratón escuchó los rugidos y corrió a ayudar. Con sus dientes pequeños y fuertes empezó a {roer} las cuerdas, una por una.' },
      { dibujo: '🦁❤️🐭', texto: '¡El león quedó libre! —Gracias, amigo —le dijo—. Ahora sé que nadie es demasiado pequeño para ayudar.' }
    ],
    moraleja: 'Hay que ser {amable} con todos: hasta el más pequeño puede ser un gran amigo.',
    preguntas: [
      ['¿Qué despertó al león?', ['Un ruido fuerte', 'Un ratoncito', 'La lluvia'], 1],
      ['¿Cómo ayudó el ratón al león?', ['Llamó a otros leones', 'Mordió las cuerdas de la red', 'Le trajo comida'], 1],
      ['¿Qué aprendió el león?', ['Que los ratones son malos', 'Que nadie es demasiado pequeño para ayudar', 'Que hay que dormir más'], 1]
    ]
  },
  {
    id: 'cigarra-hormiga',
    titulo: 'La cigarra y la hormiga',
    autor: 'Fábula de Esopo',
    tipo: 'fabula',
    edad: '3-6',
    color: 20,
    portada: ['🦗', '🐜', '❄️'],
    resumen: 'Todo el verano la cigarra canta mientras la hormiga trabaja. ¿Qué pasará cuando llegue el invierno?',
    paginas: [
      { dibujo: '☀️🦗🎶', texto: 'Era verano. Una cigarra pasaba los días cantando sobre una hoja: —¡Qué calor tan rico! ¡A cantar y a descansar!' },
      { dibujo: '🐜🌾', texto: 'Una hormiga pasaba cargando granos de trigo, uno tras otro, hacia su casa bajo la tierra.' },
      { dibujo: '🦗😄🐜', texto: '—¿Por qué trabajas tanto? —se burló la cigarra—. ¡Ven a cantar conmigo! —Estoy guardando comida para el invierno —respondió la hormiga.' },
      { dibujo: '🍂🌬️', texto: 'Pasó el verano y llegó el otoño. Las hojas cayeron y el viento empezó a soplar frío.' },
      { dibujo: '❄️🦗🥶', texto: 'Cuando llegó el invierno, la nieve cubrió todo. La cigarra no tenía nada que comer y tenía mucho frío.' },
      { dibujo: '🚪🐜', texto: 'Tocó la puerta de la hormiga. —Tengo hambre —dijo con voz bajita—. ¿Me puedes ayudar?' },
      { dibujo: '🐜🍞🦗', texto: 'La hormiga le dio un plato de comida y un rincón calentito. —Cuando llegue el verano, te enseñaré a guardar —le dijo. Y la cigarra prometió {ahorrar} y trabajar.' }
    ],
    moraleja: 'Hay tiempo para jugar y tiempo para trabajar. Ser {previsor} nos ayuda en los días difíciles.',
    preguntas: [
      ['¿Qué hacía la cigarra en verano?', ['Trabajaba', 'Cantaba y descansaba', 'Dormía bajo la tierra'], 1],
      ['¿Qué guardaba la hormiga?', ['Juguetes', 'Granos de trigo', 'Hojas secas'], 1],
      ['¿Qué hizo la hormiga cuando llegó la cigarra?', ['La ayudó', 'Cerró la puerta', 'Se fue a dormir'], 0]
    ]
  },
  {
    id: 'tres-cerditos',
    titulo: 'Los tres cerditos',
    autor: 'Cuento popular',
    tipo: 'clasico',
    edad: '3-6',
    color: 12,
    portada: ['🐷', '🏠', '🐺'],
    resumen: 'Tres hermanos construyen sus casas: una de paja, una de madera y una de ladrillos. Y llega el lobo…',
    paginas: [
      { dibujo: '🐷🐷🐷', texto: 'Había una vez tres cerditos hermanos que decidieron construir cada uno su propia casa.' },
      { dibujo: '🌾🏚️', texto: 'El más pequeño tenía prisa por jugar, así que hizo su casa de paja en un ratito.' },
      { dibujo: '🪵🏠', texto: 'El mediano hizo su casa de madera. Le tomó un poco más, pero también terminó rápido para ir a jugar.' },
      { dibujo: '🧱👷', texto: 'El mayor trabajó días enteros poniendo {ladrillo} sobre ladrillo. Sus hermanos se reían: —¡Qué lento eres!' },
      { dibujo: '🐺💨🌾', texto: 'Un día llegó el lobo. Sopló y sopló sobre la casa de paja, ¡y se la llevó el viento! El cerdito corrió a casa de su hermano.' },
      { dibujo: '🐺💨🪵', texto: 'El lobo sopló y sopló sobre la casa de madera, ¡y también se cayó! Los dos cerditos corrieron a la casa de ladrillos.' },
      { dibujo: '🐺😮‍💨🧱', texto: 'El lobo sopló tan fuerte que se puso rojo… pero la casa de ladrillos no se movió ni un poquito.' },
      { dibujo: '🐺🏃‍♂️🌲', texto: 'Cansado y sin aire, el lobo se fue corriendo al bosque y nunca más volvió. Los tres hermanos celebraron juntos.' },
      { dibujo: '🐷🧱🎉', texto: 'Desde ese día, los tres cerditos vivieron en casas {resistentes|resistente} de ladrillo, y aprendieron que el buen trabajo vale la pena.' }
    ],
    moraleja: 'Lo que se hace con {esfuerzo} y cuidado dura mucho más.',
    preguntas: [
      ['¿De qué hizo su casa el cerdito más pequeño?', ['De ladrillos', 'De paja', 'De madera'], 1],
      ['¿Qué casa no pudo tumbar el lobo?', ['La de ladrillos', 'La de madera', 'La de paja'], 0],
      ['¿Qué aprendieron los cerditos?', ['Que jugar es lo único importante', 'Que el buen trabajo vale la pena', 'Que el lobo era su amigo'], 1]
    ]
  },
  {
    id: 'caperucita',
    titulo: 'Caperucita Roja',
    autor: 'Cuento de Perrault y los hermanos Grimm',
    tipo: 'clasico',
    edad: '6-9',
    color: 11,
    portada: ['👧', '🧺', '🐺'],
    resumen: 'Una niña lleva una cesta a su abuela atravesando el bosque, pero no debe hablar con desconocidos.',
    paginas: [
      { dibujo: '👧🧣', texto: 'Había una niña que siempre usaba una capa roja con capucha. Por eso todos la llamaban Caperucita Roja.' },
      { dibujo: '👩🧺', texto: 'Un día su mamá le dijo: —Lleva esta cesta con pan y frutas a la abuela, que está enferma. Ve por el camino y no hables con desconocidos.' },
      { dibujo: '🌲👧🌲', texto: 'Caperucita entró al bosque. Había flores de todos los colores y mariposas por todas partes. ¡Qué bonito estaba!' },
      { dibujo: '🐺🎩', texto: 'De pronto apareció un lobo muy educado. —¿A dónde vas, niña? —preguntó con voz dulce. Y Caperucita, olvidando el consejo, le contó todo.' },
      { dibujo: '🐺🏃🏡', texto: 'El lobo, que era muy {astuto}, tomó un atajo y llegó primero a casa de la abuela. La encerró en el armario y se puso su gorro de dormir.' },
      { dibujo: '👀👂🦷', texto: '—Abuelita, ¡qué ojos tan grandes tienes! —Son para verte mejor. —¡Y qué dientes tan grandes! —¡Son para comerte mejor!' },
      { dibujo: '🪓👨', texto: 'Justo en ese momento entró un leñador que pasaba por ahí. Al verlo, el lobo saltó por la ventana y huyó para siempre.' },
      { dibujo: '👵🤗👧', texto: 'Sacaron a la abuela del armario, sana y salva. Los tres comieron pan con frutas y Caperucita prometió escuchar siempre los consejos de su mamá.' }
    ],
    moraleja: 'Hay que ser {prudente}: no hablar con desconocidos y escuchar los consejos de quienes nos cuidan.',
    preguntas: [
      ['¿Qué llevaba Caperucita en la cesta?', ['Juguetes', 'Pan y frutas', 'Flores'], 1],
      ['¿Qué consejo olvidó Caperucita?', ['No hablar con desconocidos', 'Llevar paraguas', 'Volver temprano'], 0],
      ['¿Quién ayudó al final?', ['Un leñador', 'Un policía', 'Un oso'], 0]
    ]
  },
  {
    id: 'patito-feo',
    titulo: 'El patito feo',
    autor: 'Cuento de Hans Christian Andersen',
    tipo: 'clasico',
    edad: '6-9',
    color: 4,
    portada: ['🐣', '🦢', '💧'],
    resumen: 'Un patito diferente a sus hermanos busca su lugar en el mundo. Al final descubre quién es de verdad.',
    paginas: [
      { dibujo: '🥚🥚🥚🥚', texto: 'En una granja, una mamá pata cuidaba sus huevos. Uno a uno, los patitos fueron saliendo: amarillitos y pequeños.' },
      { dibujo: '🥚➡️🐥', texto: 'Pero el último huevo era más grande. De él salió un patito gris, grandote y torpe. —¡Qué feo es! —dijeron los demás.' },
      { dibujo: '🐥😢', texto: 'Los otros animales se burlaban de él. Las gallinas lo picaban y los patos no querían jugar con él. El patito se sentía muy triste.' },
      { dibujo: '🐥🚶🌾', texto: 'Una mañana decidió irse de la granja. Caminó por campos y pantanos buscando un lugar donde lo quisieran.' },
      { dibujo: '❄️🐥🏚️', texto: 'Llegó el invierno, largo y frío. El patito se refugió entre las cañas del lago, solo y con hambre, esperando la primavera.' },
      { dibujo: '🌸☀️🦢', texto: 'Cuando por fin llegó la primavera, vio unas aves blancas y elegantes nadando en el lago. —¡Qué hermosas son! —pensó.' },
      { dibujo: '💧🪞🦢', texto: 'Se acercó con miedo y miró su reflejo en el agua. ¡No lo podía creer! Ya no era un patito gris: era un cisne {elegante}.' },
      { dibujo: '🦢🦢🦢❤️', texto: 'Los otros cisnes lo recibieron con cariño. Por fin había encontrado a su familia, y era feliz siendo quien era.' }
    ],
    moraleja: 'No juzgues a nadie por su apariencia. Cada uno crece a su tiempo y todos merecemos {respeto}.',
    preguntas: [
      ['¿Por qué se burlaban del patito?', ['Porque era diferente', 'Porque cantaba mal', 'Porque era pequeño'], 0],
      ['¿Dónde pasó el invierno?', ['En la granja', 'Entre las cañas del lago', 'En una casa'], 1],
      ['¿En qué se convirtió el patito?', ['En un pato amarillo', 'En una gallina', 'En un cisne'], 2]
    ]
  },
  {
    id: 'musicos-bremen',
    titulo: 'Los músicos de Bremen',
    autor: 'Cuento de los hermanos Grimm',
    tipo: 'clasico',
    edad: '6-9',
    color: 9,
    portada: ['🫏', '🐕', '🐈', '🐓'],
    resumen: 'Cuatro animales que ya nadie quiere se juntan para formar una banda de música. ¡Y viven una gran aventura!',
    paginas: [
      { dibujo: '🫏💭🎺', texto: 'Un burro había trabajado toda su vida cargando sacos. Ya estaba viejo y su dueño no lo quería. —Me iré a la ciudad de Bremen a ser músico —decidió.' },
      { dibujo: '🫏🐕', texto: 'En el camino encontró a un perro cansado. —Mi dueño dice que ya no sirvo para cazar —le contó. —¡Ven conmigo! Tú puedes tocar el tambor —dijo el burro.' },
      { dibujo: '🫏🐕🐈', texto: 'Más adelante encontraron a una gata triste porque ya no atrapaba ratones. —¡Únete a la banda! Tú cantas muy bonito de noche.' },
      { dibujo: '🐓🎶', texto: 'Luego vieron a un gallo cantando con todas sus fuerzas. —¡Qué voz tan potente! Vente con nosotros. Y así fueron cuatro {compañeros|compañero}.' },
      { dibujo: '🌙🏚️💡', texto: 'Al llegar la noche vieron una casita con luz en el bosque. Por la ventana vieron a unos ladrones comiendo un gran banquete.' },
      { dibujo: '🐓🐈🐕🫏', texto: 'Tuvieron una idea: el perro se subió al burro, la gata al perro y el gallo encima de todos. ¡Y cantaron juntos al mismo tiempo!' },
      { dibujo: '💥😱🏃', texto: 'Rebuznos, ladridos, maullidos y quiquiriquíes sonaron tan fuerte que los ladrones creyeron que era un monstruo y huyeron asustados.' },
      { dibujo: '🏡🎶❤️', texto: 'Los cuatro amigos se quedaron a vivir en la casita. Nunca llegaron a Bremen, pero cada noche daban un concierto juntos y eran muy felices.' }
    ],
    moraleja: 'Todos tenemos algo valioso que aportar. Juntos y en {equipo} podemos lograr cosas increíbles.',
    preguntas: [
      ['¿A qué ciudad querían ir?', ['A Bremen', 'A Madrid', 'A París'], 0],
      ['¿Cómo asustaron a los ladrones?', ['Con fuego', 'Cantando todos juntos muy fuerte', 'Llamando a la policía'], 1],
      ['¿Quién fue el primero en decidir ser músico?', ['El gallo', 'El burro', 'La gata'], 1]
    ]
  },
  {
    id: 'traje-emperador',
    titulo: 'El traje nuevo del emperador',
    autor: 'Cuento de Hans Christian Andersen',
    tipo: 'clasico',
    edad: '9-12',
    color: 19,
    portada: ['👑', '🧵', '👦'],
    resumen: 'Dos estafadores prometen una tela que solo ven los inteligentes. Nadie se atreve a decir la verdad… excepto un niño.',
    paginas: [
      { dibujo: '👑👔👗', texto: 'Hace mucho tiempo vivía un emperador al que le importaba más su ropa que su reino. Tenía un traje distinto para cada hora del día.' },
      { dibujo: '🧑‍🤝‍🧑🧵', texto: 'Un día llegaron dos hombres que decían ser tejedores. —Tejemos la tela más fina del mundo —anunciaron—. Tiene algo especial: las personas tontas no pueden verla.' },
      { dibujo: '🪡💰', texto: 'El emperador, encantado, les dio oro y seda. Los tejedores se sentaron frente al telar vacío y fingieron trabajar día y noche. Eran unos {estafadores|estafador}.' },
      { dibujo: '🧔🤔', texto: 'El emperador mandó a su ministro a revisar la tela. El ministro no veía nada, pero pensó: «Si digo que no la veo, creerán que soy tonto». Y la elogió muchísimo.' },
      { dibujo: '👑🪞', texto: 'Cuando el traje estuvo “listo”, el emperador tampoco vio nada. Pero, por {orgullo}, dijo que era el más hermoso que había visto en su vida.' },
      { dibujo: '🎺👑🚶', texto: 'Se organizó un gran desfile por la ciudad. Toda la gente gritaba: —¡Qué traje tan magnífico! Nadie quería parecer tonto.' },
      { dibujo: '👦☝️', texto: 'Entonces un niño, desde la multitud, dijo en voz alta: —¡Pero si el emperador no lleva nada puesto!' },
      { dibujo: '😳👑🏃', texto: 'La gente empezó a murmurar y luego a reír. El emperador se dio cuenta de que el niño tenía razón, y aprendió una lección que nunca olvidó.' }
    ],
    moraleja: 'Decir la verdad requiere valentía. Hay que ser {honesto}, aunque los demás no lo sean.',
    preguntas: [
      ['¿Qué decían los tejedores sobre su tela?', ['Que era invisible para los tontos', 'Que brillaba de noche', 'Que era la más barata'], 0],
      ['¿Por qué nadie decía la verdad?', ['Porque no querían parecer tontos', 'Porque tenían sueño', 'Porque no miraban'], 0],
      ['¿Quién dijo la verdad?', ['El ministro', 'Un niño', 'El emperador'], 1]
    ]
  },
  {
    id: 'cerebrito-palabra-perdida',
    titulo: 'Cerebrito y la palabra perdida',
    autor: 'Historia original de Cerebrito',
    tipo: 'original',
    edad: '6-9',
    color: 13,
    portada: ['🧠', '🔎', '📖'],
    resumen: 'Una palabra se escapa del diccionario y Cerebrito sale a buscarla por toda la ciudad.',
    paginas: [
      { dibujo: '🧠📖✨', texto: 'Cada mañana, Cerebrito abría su gran diccionario y saludaba a las palabras. —¡Buenos días, mariposa! ¡Buenos días, arcoíris!' },
      { dibujo: '📖❓', texto: 'Pero aquella mañana algo andaba mal: en la página de la letra A había un hueco. ¡La palabra «alegría» se había escapado!' },
      { dibujo: '🧠🔎🏙️', texto: 'Cerebrito tomó su lupa y salió a buscarla. —Sin alegría, la gente no va a poder decir lo que siente —pensó preocupado.' },
      { dibujo: '🏫👧😞', texto: 'En la escuela encontró a una niña triste. —Quiero contarle a mi abuela cómo me siento hoy, pero no encuentro la palabra —le dijo.' },
      { dibujo: '🌳🎈', texto: 'Cerebrito siguió las pistas: una risa en el parque, un globo rojo, un perro que movía la cola. ¡La palabra tenía que estar cerca!' },
      { dibujo: '🎂🎉', texto: 'Por fin la encontró en una fiesta de cumpleaños, bailando entre los niños. —¡Alegría! ¿Por qué te fuiste? —Quería ver dónde vivo de verdad —respondió.' },
      { dibujo: '🧠🤝📖', texto: 'Cerebrito sonrió. —Vives en los libros, pero también en las personas. Vuelve conmigo y así todos podrán encontrarte cuando te busquen.' },
      { dibujo: '👧💬👵', texto: 'Esa tarde, la niña llamó a su abuela: —¡Abuela, hoy siento mucha alegría! Y en el diccionario, la palabra brilló más que nunca.' }
    ],
    moraleja: 'Las palabras nos ayudan a {expresar} lo que sentimos. ¡Mientras más palabras conocemos, mejor nos entendemos!',
    preguntas: [
      ['¿Qué palabra se escapó del diccionario?', ['Tristeza', 'Alegría', 'Mariposa'], 1],
      ['¿Dónde la encontró Cerebrito?', ['En una fiesta de cumpleaños', 'En el mar', 'En la biblioteca'], 0],
      ['¿Para qué necesitaba la niña la palabra?', ['Para un examen', 'Para decirle a su abuela cómo se sentía', 'Para cantar'], 1]
    ]
  },
  {
    id: 'cocuyo-valiente',
    titulo: 'El cocuyo que le temía a la noche',
    autor: 'Historia original de Cerebrito',
    tipo: 'original',
    edad: '3-6',
    color: 18,
    portada: ['✨', '🌙', '🌺'],
    resumen: 'Un pequeño cocuyo dominicano tiene miedo de la oscuridad… pero descubre que lleva una luz dentro.',
    paginas: [
      { dibujo: '🌺🪲', texto: 'En un jardín de Santo Domingo, debajo de un flamboyán lleno de flores rojas, vivía Lucecito, un cocuyo muy pequeño.' },
      { dibujo: '🌇😟', texto: 'Cuando el sol se escondía, todos los cocuyos salían a volar. Pero Lucecito se escondía debajo de una hoja. ¡Le tenía miedo a la noche!' },
      { dibujo: '🌙🦉', texto: '—¿Por qué no sales? —le preguntó una lechuza. —Porque la noche es muy oscura y no veo nada —respondió Lucecito temblando.' },
      { dibujo: '🦉💡', texto: 'La lechuza sonrió. —Mira tu barriguita, pequeño. Los cocuyos llevan una luz dentro. Solo tienes que ser {valiente} y encenderla.' },
      { dibujo: '🪲✨', texto: 'Lucecito respiró hondo, cerró los ojos y pensó en algo bonito: el olor de los mangos, la risa de su mamá… ¡y su barriga empezó a brillar!' },
      { dibujo: '✨✨✨🌙', texto: 'Voló despacito y descubrió que la noche no era tan oscura. Había estrellas, luna y cientos de cocuyos bailando como lucecitas de Navidad.' },
      { dibujo: '🌺✨😊', texto: 'Desde esa noche, Lucecito vuela feliz sobre el flamboyán. Y cuando ve a otro cocuyo con miedo, le dice: —Tú también llevas una luz dentro.' }
    ],
    moraleja: 'Todos tenemos miedo alguna vez. Ser valiente es intentarlo aunque tengamos miedo.',
    preguntas: [
      ['¿A qué le tenía miedo Lucecito?', ['Al agua', 'A la noche', 'A los pájaros'], 1],
      ['¿Quién lo ayudó?', ['Una lechuza', 'Una tortuga', 'Su hermano'], 0],
      ['¿En qué árbol vivía?', ['En un mango', 'En un flamboyán', 'En una palmera'], 1]
    ]
  },
  {
    id: 'tortuga-samana',
    titulo: 'Marina y las tortugas de Samaná',
    autor: 'Historia original de Cerebrito',
    tipo: 'original',
    edad: '9-12',
    color: 14,
    portada: ['🐢', '🌊', '🏖️'],
    resumen: 'De vacaciones en la playa, Marina descubre un nido de tortugas marinas y decide protegerlo.',
    paginas: [
      { dibujo: '🚌🏖️', texto: 'En las vacaciones de verano, Marina viajó con su familia a Samaná. El mar era tan azul que parecía pintado con témpera.' },
      { dibujo: '🌅👣', texto: 'Una mañana, muy temprano, caminaba por la orilla cuando vio unas huellas extrañas en la arena: dos líneas largas que salían del mar.' },
      { dibujo: '🧑‍🔬🐢', texto: 'Siguiendo las huellas encontró a Don Ramón, un {biólogo} que cuidaba la playa. —Son huellas de una tortuga marina —le explicó—. Vino de noche a poner sus huevos.' },
      { dibujo: '🥚🏖️⚠️', texto: 'Don Ramón le mostró el nido: más de cien huevos escondidos bajo la arena. —Las tortugas están en peligro de {extinción} —dijo—. La basura, las luces y la gente que pisa los nidos las afectan mucho.' },
      { dibujo: '👧🪧', texto: 'Marina decidió ayudar. Hizo carteles con dibujos que decían «¡Cuidado, nido de tortugas!» y los puso alrededor del nido con ayuda de su hermano.' },
      { dibujo: '🛍️🧹', texto: 'También organizó a otros niños de la playa para recoger plásticos. En una sola tarde llenaron doce bolsas de basura.' },
      { dibujo: '🌙🐢🐢🐢', texto: 'Semanas después, Don Ramón la llamó por teléfono: —¡Están naciendo! Esa noche, con linternas apagadas, vieron a decenas de tortuguitas correr hacia el mar.' },
      { dibujo: '🌊💙', texto: 'Marina las miró hasta que la última desapareció entre las olas. —Algún día volverán a esta playa a poner sus huevos —dijo Don Ramón—. Y será gracias a ti.' }
    ],
    moraleja: 'Cuidar la {naturaleza} es tarea de todos. Hasta las acciones pequeñas pueden salvar vidas.',
    preguntas: [
      ['¿Qué encontró Marina en la arena?', ['Una concha gigante', 'Huellas de una tortuga marina', 'Un tesoro'], 1],
      ['¿Por qué vieron nacer las tortugas con las linternas apagadas?', ['Para no asustarlas ni confundirlas con la luz', 'Porque no tenían pilas', 'Para dormir mejor'], 0],
      ['¿Qué hicieron los niños para ayudar?', ['Recoger plásticos y poner carteles', 'Llevarse los huevos a casa', 'Nadar con las tortugas'], 0]
    ]
  }
];
// ---------- Cuentos Premium ----------
window.HISTORIAS.push(
  {
    id: 'pastorcito-mentiroso',
    titulo: 'El pastorcito mentiroso',
    autor: 'Fábula de Esopo',
    tipo: 'fabula',
    edad: '3-6',
    premium: true,
    color: 6,
    portada: ['🐑', '👦', '🐺'],
    resumen: 'Un pastorcito aburrido grita que viene el lobo solo para divertirse. ¿Qué pasará el día que sea verdad?',
    paginas: [
      { dibujo: '⛰️🐑🐑', texto: 'En lo alto de una montaña, un pastorcito cuidaba las ovejas de su pueblo. Los días eran largos y tranquilos… demasiado tranquilos.' },
      { dibujo: '👦😏', texto: 'Un día, muy aburrido, tuvo una idea: —¡Socorro! ¡Viene el lobo! —gritó con todas sus fuerzas.' },
      { dibujo: '🏃‍♂️🏃‍♀️⛰️', texto: 'La gente del pueblo dejó lo que hacía y subió corriendo con palos y escobas. Pero arriba no había ningún lobo. El pastorcito se moría de la risa.' },
      { dibujo: '😠👨‍🌾', texto: 'A la semana siguiente hizo la misma {broma}. Otra vez todos subieron, y otra vez se rio de ellos. Los vecinos bajaron muy enojados.' },
      { dibujo: '🐺🌲🐑', texto: 'Una tarde, un lobo de verdad salió del bosque. —¡Socorro! ¡Viene el lobo! ¡Esta vez es verdad! —gritó el pastorcito asustado.' },
      { dibujo: '🏘️🙉', texto: 'Pero en el pueblo nadie se movió. —Es otra de sus mentiras —dijeron—. Ya no le creemos.' },
      { dibujo: '👦😢🐑', texto: 'El lobo espantó a las ovejas y se llevó una. Desde ese día, el pastorcito siempre dijo la verdad para que la gente volviera a {confiar} en él.' }
    ],
    moraleja: 'Quien miente pierde la {confianza} de los demás, aunque después diga la verdad.',
    preguntas: [
      ['¿Qué gritaba el pastorcito para divertirse?', ['¡Viene el lobo!', '¡Se escapó una oveja!', '¡Está lloviendo!'], 0],
      ['¿Por qué nadie subió la última vez?', ['Porque estaban dormidos', 'Porque ya no le creían', 'Porque no lo oyeron'], 1],
      ['¿Qué aprendió el pastorcito?', ['A correr más rápido', 'A decir siempre la verdad', 'A cuidar lobos'], 1]
    ]
  },
  {
    id: 'zorra-uvas',
    titulo: 'La zorra y las uvas',
    autor: 'Fábula de Esopo',
    tipo: 'fabula',
    edad: '3-6',
    premium: true,
    color: 16,
    portada: ['🦊', '🍇', '☀️'],
    resumen: 'Una zorra con hambre encuentra unas uvas deliciosas… pero están muy, muy altas.',
    paginas: [
      { dibujo: '🦊☀️', texto: 'Era un día de mucho calor. Una zorra caminaba por el campo con la barriga haciendo ruido: ¡grrr, grrr! Tenía muchísima hambre.' },
      { dibujo: '🍇🌿', texto: 'De pronto vio una parra con racimos de uvas moradas, gordas y brillantes. —¡Qué suerte! —dijo relamiéndose.' },
      { dibujo: '🦊⬆️🍇', texto: 'Pero las uvas colgaban muy alto. La zorra dio un salto… y no llegó. Dio otro salto más alto… y tampoco.' },
      { dibujo: '🦊💦', texto: 'Saltó y saltó hasta quedar sin aire. Probó subiéndose a una piedra, estirándose de puntillas… pero nada funcionaba.' },
      { dibujo: '🦊😤', texto: 'Al final se sentó, cansada y {frustrada|frustrado}. Miró las uvas una última vez y levantó la nariz.' },
      { dibujo: '🦊🚶🍇', texto: '—Bah, seguro están verdes y agrias. No me gustan las uvas verdes —dijo, y se fue caminando como si no le importara.' },
      { dibujo: '🐦😄', texto: 'Un pajarito que lo había visto todo se rio bajito. Él sabía que las uvas estaban maduras y dulcísimas.' }
    ],
    moraleja: 'A veces decimos que no queríamos algo solo porque no lo pudimos lograr. Es mejor {aceptar} que algo nos costó.',
    preguntas: [
      ['¿Por qué no alcanzaba las uvas la zorra?', ['Porque estaban muy altas', 'Porque eran de otro animal', 'Porque estaba dormida'], 0],
      ['¿Qué dijo la zorra al final?', ['Que las uvas estaban verdes y agrias', 'Que volvería mañana', 'Que pediría ayuda'], 0],
      ['¿Cómo estaban las uvas de verdad?', ['Podridas', 'Maduras y dulces', 'Pintadas'], 1]
    ]
  },
  {
    id: 'gallinita-roja',
    titulo: 'La gallinita roja',
    autor: 'Cuento popular',
    tipo: 'clasico',
    edad: '3-6',
    premium: true,
    color: 5,
    portada: ['🐔', '🌾', '🍞'],
    resumen: 'La gallinita encuentra unos granos de trigo y pide ayuda para sembrarlos. ¿Quién la ayudará?',
    paginas: [
      { dibujo: '🐔🌾', texto: 'Una gallinita roja vivía en una granja con un gato, un perro y un pato. Un día, picoteando la tierra, encontró unos granos de trigo.' },
      { dibujo: '🐔❓🐈🐕🦆', texto: '—¿Quién me ayuda a sembrar este trigo? —preguntó. —Yo no —dijo el gato. —Yo no —dijo el perro. —Yo no —dijo el pato.' },
      { dibujo: '🐔🌱', texto: '—Entonces lo sembraré yo sola —dijo la gallinita. Y así lo hizo. Lo regó cada día hasta que creció alto y dorado.' },
      { dibujo: '🌾✂️', texto: '—¿Quién me ayuda a {cosechar} el trigo? —Yo no, yo no, yo no —respondieron los tres, tirados al sol. Y la gallinita lo cosechó sola.' },
      { dibujo: '⚙️🌾➡️🥣', texto: '—¿Quién me ayuda a llevar el trigo al molino para hacer harina? —Yo no, yo no, yo no. Y la gallinita fue sola al molino.' },
      { dibujo: '👩‍🍳🍞🔥', texto: 'Con la harina amasó un pan y lo horneó. El olor a pan calentito llenó toda la granja.' },
      { dibujo: '🐈🐕🦆🤤', texto: '—¿Quién me ayuda a comer este pan? —¡Yo! ¡Yo! ¡Yo! —gritaron el gato, el perro y el pato corriendo hacia ella.' },
      { dibujo: '🐔🐣🍞', texto: '—Quien no ayudó a hacerlo, no lo comerá —dijo la gallinita. Y se lo comió con sus pollitos. Desde ese día, los tres amigos aprendieron a {colaborar}.' }
    ],
    moraleja: 'El que trabaja con esfuerzo disfruta de los resultados. ¡Ayudar a los demás también es ayudarse!',
    preguntas: [
      ['¿Qué encontró la gallinita?', ['Granos de trigo', 'Un huevo de oro', 'Una flor'], 0],
      ['¿Quién la ayudó a sembrar?', ['El gato', 'Nadie', 'El pato'], 1],
      ['¿Qué hizo con la harina?', ['Un pastel', 'Un pan', 'Galletas'], 1]
    ]
  },
  {
    id: 'ricitos-oro',
    titulo: 'Ricitos de Oro y los tres osos',
    autor: 'Cuento popular',
    tipo: 'clasico',
    edad: '3-6',
    premium: true,
    color: 7,
    portada: ['👧', '🐻', '🥣'],
    resumen: 'Una niña curiosa entra en una casita del bosque. Prueba la sopa, las sillas y las camas… ¡pero es la casa de tres osos!',
    paginas: [
      { dibujo: '🐻🐻🧸🏡', texto: 'En una casita del bosque vivían tres osos: Papá Oso, grande; Mamá Osa, mediana; y Osito, pequeñito.' },
      { dibujo: '🥣🥣🥣🚶', texto: 'Una mañana prepararon sopa, pero estaba muy caliente. —Vamos a pasear mientras se enfría —dijo Mamá Osa.' },
      { dibujo: '👧🚪', texto: 'Mientras tanto, una niña de cabello dorado y rizado, a quien llamaban Ricitos de Oro, encontró la casita. La puerta estaba abierta y, muy {curiosa|curioso}, entró.' },
      { dibujo: '🥣😋', texto: 'Probó la sopa grande: ¡muy caliente! La mediana: ¡muy fría! La pequeña: ¡perfecta! Y se la comió toda.' },
      { dibujo: '🪑💥', texto: 'Luego se sentó en las sillas. La grande era muy dura, la mediana muy blanda y la pequeña perfecta… hasta que, ¡crac!, se rompió.' },
      { dibujo: '🛏️😴', texto: 'Subió a las camas. La grande era muy alta, la mediana muy baja, y en la pequeñita se acomodó y se quedó dormida.' },
      { dibujo: '🐻😮🧸', texto: 'Los osos volvieron. —¡Alguien probó mi sopa! —dijo Papá Oso. —¡Alguien se comió la mía! —lloró Osito. Y subieron las escaleras.' },
      { dibujo: '👧😱🏃‍♀️', texto: '—¡Hay alguien en mi cama! —gritó Osito. Ricitos de Oro despertó, vio a los tres osos y saltó por la ventana corriendo a su casa.' },
      { dibujo: '👧💌🐻', texto: 'Al día siguiente volvió con su mamá para pedir perdón y llevarle a Osito una silla nueva. Desde entonces, siempre toca la puerta antes de entrar.' }
    ],
    moraleja: 'Hay que {respetar} las cosas de los demás y pedir permiso antes de usarlas.',
    preguntas: [
      ['¿Qué sopa se comió Ricitos de Oro?', ['La grande', 'La mediana', 'La pequeña'], 2],
      ['¿Qué pasó con la silla pequeña?', ['Se rompió', 'Se perdió', 'La pintaron'], 0],
      ['¿Qué hizo Ricitos de Oro al día siguiente?', ['Volvió a comer sopa', 'Pidió perdón y llevó una silla nueva', 'Se mudó al bosque'], 1]
    ]
  },
  {
    id: 'ratita-presumida',
    titulo: 'La ratita presumida',
    autor: 'Cuento popular',
    tipo: 'clasico',
    edad: '6-9',
    premium: true,
    color: 12,
    portada: ['🐭', '🎀', '🐈'],
    resumen: 'Una ratita encuentra una moneda, se pone un lazo precioso y muchos quieren casarse con ella. ¿A quién elegirá?',
    paginas: [
      { dibujo: '🐭🧹🪙', texto: 'Una ratita muy limpia barría la puerta de su casa cuando encontró una moneda brillante. —¿Qué me compraré? —pensó.' },
      { dibujo: '🎀✨', texto: 'No quiso caramelos porque le dolían los dientes. Al final se compró un lazo rojo, se lo puso en la cola y se sentó en el balcón. ¡Estaba muy {presumida|presumido}!' },
      { dibujo: '🐓🎶', texto: 'Pasó un gallo: —Ratita, ratita, qué guapa estás. ¿Te quieres casar conmigo? —¿Y cómo harás de noche? —¡Quiquiriquí! —¡Ay, no, que me despertarás!' },
      { dibujo: '🐕🎶', texto: 'Pasó un perro: —¿Te quieres casar conmigo? —¿Y cómo harás de noche? —¡Guau, guau! —¡Ay, no, que me asustarás!' },
      { dibujo: '🐷🎶', texto: 'Pasó un cerdo: —¿Te casas conmigo? —¿Y cómo harás de noche? —¡Oink, oink! —¡Ay, no, que no me dejarás dormir!' },
      { dibujo: '🐈😼', texto: 'Entonces pasó un gato elegante y habló bajito: —¿Te quieres casar conmigo? —¿Y cómo harás de noche? —Miau, miau… —dijo con voz dulce. —¡Contigo sí!' },
      { dibujo: '🐈🍽️🐭', texto: 'Pero aquel gato solo pensaba en comérsela. La invitó a cenar y, cuando ella se distrajo, ¡abrió la boca para atraparla!' },
      { dibujo: '🐭🐁🏃', texto: 'Por suerte, el ratoncito vecino, que siempre la había querido, llegó corriendo, tiró del mantel y la sacó de allí a tiempo.' },
      { dibujo: '🐭❤️🐁', texto: 'La ratita aprendió que lo importante no es la voz bonita ni la ropa elegante, sino tener buen corazón. Y se hizo la mejor amiga del ratoncito.' }
    ],
    moraleja: 'No hay que dejarse engañar por las apariencias: lo que importa es lo que hay en el corazón.',
    preguntas: [
      ['¿Qué se compró la ratita con la moneda?', ['Caramelos', 'Un lazo rojo', 'Un sombrero'], 1],
      ['¿Por qué eligió al gato?', ['Porque era rico', 'Porque tenía la voz dulce', 'Porque cocinaba bien'], 1],
      ['¿Quién la salvó?', ['El perro', 'El ratoncito vecino', 'El gallo'], 1]
    ]
  },
  {
    id: 'gato-botas',
    titulo: 'El gato con botas',
    autor: 'Cuento de Charles Perrault',
    tipo: 'clasico',
    edad: '6-9',
    premium: true,
    color: 15,
    portada: ['🐈', '👢', '🏰'],
    resumen: 'Un joven solo hereda un gato… pero no es un gato cualquiera: con unas botas y mucho ingenio, cambiará su suerte.',
    paginas: [
      { dibujo: '👴⚙️🫏🐈', texto: 'Un molinero dejó a sus tres hijos todo lo que tenía: al mayor, el molino; al mediano, un burro; y al menor, solamente un gato.' },
      { dibujo: '👦😞🐈', texto: '—¿Qué haré con un gato? —se lamentó el joven. —No te preocupes, amo —respondió el gato—. Dame unas botas y un saco, y verás.' },
      { dibujo: '👢🐈🎒', texto: 'Con sus botas nuevas, el gato atrapó un conejo y se lo llevó al rey. —Es un regalo de mi señor, el Marqués de Carabás —dijo con una reverencia. El nombre se lo había inventado.' },
      { dibujo: '🏞️🚣👑', texto: 'Un día supo que el rey y la princesa pasarían por el río. —Métete al agua —le dijo a su amo. Luego gritó: —¡Socorro! ¡Le robaron la ropa al Marqués!' },
      { dibujo: '👑🤵', texto: 'El rey mandó traer ropa elegante para el joven, que se veía como un verdadero príncipe. La princesa lo invitó a subir a la carroza.' },
      { dibujo: '🏰👹', texto: 'El gato corrió hasta el castillo de un ogro que podía convertirse en cualquier animal. —Seguro que no puedes volverte algo tan pequeño como un ratón —lo retó el gato.' },
      { dibujo: '🐭🐈💨', texto: 'El ogro, orgulloso, se convirtió en ratón… y el gato, ¡zas!, lo persiguió hasta sacarlo del castillo para siempre. Usó su {ingenio} en vez de la fuerza.' },
      { dibujo: '🏰🎉👑', texto: '—Bienvenidos al castillo del Marqués de Carabás —dijo el gato cuando llegó la carroza. El joven y la princesa se hicieron grandes amigos, y el gato vivió como un señor.' }
    ],
    moraleja: 'El {ingenio} y la confianza pueden abrir muchas puertas. Pero recuerda: lo mejor es lograr las cosas con honestidad.',
    preguntas: [
      ['¿Qué heredó el hijo menor?', ['Un molino', 'Un burro', 'Un gato'], 2],
      ['¿Qué le pidió el gato a su amo?', ['Comida y leche', 'Unas botas y un saco', 'Un castillo'], 1],
      ['¿Cómo venció el gato al ogro?', ['Con una espada', 'Retándolo a convertirse en ratón', 'Llamando al rey'], 1]
    ]
  },
  {
    id: 'habichuelas-magicas',
    titulo: 'Juan y las habichuelas mágicas',
    autor: 'Cuento popular',
    tipo: 'clasico',
    edad: '6-9',
    premium: true,
    color: 2,
    portada: ['🌱', '☁️', '🏰', '👦'],
    resumen: 'Juan cambia su vaca por unas habichuelas que crecen hasta las nubes. Allá arriba vive un gigante…',
    paginas: [
      { dibujo: '👩👦🐄', texto: 'Juan vivía con su mamá en una casita muy pobre. Solo tenían una vaca, y un día su mamá le pidió que fuera al mercado a venderla.' },
      { dibujo: '🧓🫘', texto: 'En el camino, un anciano le ofreció cinco habichuelas a cambio de la vaca. —Son mágicas —le aseguró. Y Juan aceptó.' },
      { dibujo: '👩😠🪟', texto: '—¿Cambiaste la vaca por unas habichuelas? —gritó su mamá, y las tiró por la ventana. Esa noche Juan se acostó triste.' },
      { dibujo: '🌱⬆️☁️', texto: 'A la mañana siguiente, ¡sorpresa! Una planta gigante había crecido durante la noche y llegaba más allá de las nubes. Juan, {valiente}, empezó a trepar.' },
      { dibujo: '☁️🏰', texto: 'Arriba encontró un castillo enorme. Adentro vivía un gigante gruñón que tenía una gallina que ponía huevos de oro y un arpa que cantaba sola.' },
      { dibujo: '🦶👂😴', texto: '—¡Fi, fa, fo, fum! —tronó el gigante, olfateando. Juan se escondió en un armario hasta que el gigante se durmió roncando como un trueno.' },
      { dibujo: '🐔🥚✨', texto: 'El arpa le contó que el gigante se la había quitado a la gente del valle, igual que la gallina. Juan tomó a las dos para devolverlas, y bajó por la planta a toda prisa.' },
      { dibujo: '🪓🌱💥', texto: 'El gigante despertó y lo siguió. Al llegar abajo, Juan cortó la planta con un hacha y el gigante se quedó arriba, sin poder bajar nunca más.' },
      { dibujo: '🏡🥚🎶', texto: 'Juan devolvió el arpa a los músicos del valle, y con los huevos de oro ayudó a su mamá y a sus vecinos. Nunca más pasaron hambre.' }
    ],
    moraleja: 'El valor y la {generosidad} pueden cambiar la vida de muchos, no solo la nuestra.',
    preguntas: [
      ['¿Por qué cambió Juan la vaca?', ['Por un caballo', 'Por cinco habichuelas mágicas', 'Por dinero'], 1],
      ['¿Qué ponía la gallina del gigante?', ['Huevos de oro', 'Huevos de colores', 'Huevos gigantes'], 0],
      ['¿Cómo se libró Juan del gigante?', ['Lo encerró', 'Cortó la planta', 'Se escondió para siempre'], 1]
    ]
  },
  {
    id: 'flautista-hamelin',
    titulo: 'El flautista de Hamelín',
    autor: 'Leyenda contada por los hermanos Grimm',
    tipo: 'clasico',
    edad: '9-12',
    premium: true,
    color: 10,
    portada: ['🪈', '🐀', '🏘️'],
    resumen: 'Un pueblo invadido por ratas contrata a un músico misterioso. Pero cuando llega la hora de pagar, el alcalde no cumple su palabra.',
    paginas: [
      { dibujo: '🏘️🐀🐀🐀', texto: 'Hace muchos siglos, la ciudad de Hamelín sufrió una {plaga} terrible: miles de ratas corrían por las calles, las cocinas y hasta las camas.' },
      { dibujo: '🎩😰', texto: 'El alcalde no sabía qué hacer. Probaron con gatos, trampas y venenos, pero las ratas seguían multiplicándose.' },
      { dibujo: '🧑‍🎤🪈', texto: 'Un día llegó un hombre vestido de colores con una flauta. —Yo puedo librarlos de las ratas —dijo—, a cambio de mil monedas de oro. —¡Trato hecho! —respondió el alcalde.' },
      { dibujo: '🪈🎶🐀🐀', texto: 'El flautista empezó a tocar una melodía extraña. Una a una, las ratas salieron de sus escondites y lo siguieron, como hipnotizadas, hasta el río, donde se las llevó la corriente.' },
      { dibujo: '🎩💰🙅', texto: 'Pero cuando el flautista pidió su pago, el alcalde se rio. —¿Mil monedas por tocar una flauta? Te daré cincuenta. El flautista lo miró en silencio y se fue.' },
      { dibujo: '🪈🎶👧👦', texto: 'Al día siguiente volvió a tocar, pero con otra melodía. Esta vez fueron los niños del pueblo quienes lo siguieron bailando hasta una pradera lejana en la montaña.' },
      { dibujo: '👨‍👩‍👧😭🎩', texto: 'Los padres, desesperados, culparon al alcalde. Avergonzado, el alcalde subió a la montaña con las mil monedas y pidió perdón delante de todos.' },
      { dibujo: '🪈🏘️❤️', texto: 'El flautista aceptó el pago y tocó una última melodía: los niños volvieron a casa felices. Desde entonces, en Hamelín nadie olvida que hay que cumplir lo que se promete.' }
    ],
    moraleja: 'Hay que cumplir nuestras {promesas|promesa}. Romper un trato trae consecuencias para todos.',
    preguntas: [
      ['¿Qué problema tenía Hamelín?', ['Una sequía', 'Una plaga de ratas', 'Un dragón'], 1],
      ['¿Qué hizo mal el alcalde?', ['No pagó lo que había prometido', 'Perdió la flauta', 'Echó a los gatos'], 0],
      ['¿Cómo se solucionó todo al final?', ['El alcalde pagó y pidió perdón', 'Llegaron más ratas', 'El flautista se quedó con los niños'], 0]
    ]
  },
  {
    id: 'robot-chistes',
    titulo: 'El robot que no entendía los chistes',
    autor: 'Historia original de Cerebrito',
    tipo: 'original',
    edad: '9-12',
    premium: true,
    color: 17,
    portada: ['🤖', '😂', '💻'],
    resumen: 'Byte es un robot que lo sabe todo… menos por qué la gente se ríe. Una niña programadora decide enseñarle.',
    paginas: [
      { dibujo: '🏫🤖', texto: 'En una escuela de Santiago había un robot llamado Byte. Sabía todas las capitales del mundo, resolvía divisiones larguísimas y hablaba cinco idiomas.' },
      { dibujo: '🤖❓😂', texto: 'Pero había algo que Byte no entendía: los chistes. Cuando los niños se reían, él decía: —Error 404: gracia no encontrada.' },
      { dibujo: '👧💻', texto: 'Valeria, una niña a la que le encantaba programar, decidió ayudarlo. —Un chiste es como un {algoritmo} —le explicó—: tiene pasos, pero el último paso te sorprende.' },
      { dibujo: '📝🤖', texto: 'Le enseñó uno: —¿Qué le dijo un pez a otro pez? —Procesando… —¡Nada! Byte se quedó quieto. —Pero los peces sí nadan —respondió confundido.' },
      { dibujo: '💡🤖', texto: 'Valeria le explicó que «nada» tenía dos significados: «no decir nada» y «nadar». Las luces de Byte parpadearon. —¡Una palabra con dos significados! ¡Qué {ingenioso|ingenio}!' },
      { dibujo: '📚🤖📊', texto: 'Desde ese día, Byte estudió las palabras con varios significados en el diccionario: banco, gato, sierra, carta… Hizo una lista con miles de ellas.' },
      { dibujo: '🎤🤖😆', texto: 'En el acto de fin de curso, Byte subió al escenario: —¿Por qué el libro de matemáticas estaba triste? ¡Porque tenía muchos problemas! Todo el salón estalló en risas.' },
      { dibujo: '🤖❤️👧', texto: 'Byte miró a Valeria y escribió en su pantalla: «Aprendí que reír juntos también es una forma de entenderse». Y por primera vez, su risa sonó como una melodía: ¡bip, bip, ja, ja!' }
    ],
    moraleja: 'Aprender cosas nuevas cuesta, pero con {paciencia} y un buen amigo todo se puede entender.',
    preguntas: [
      ['¿Qué no entendía Byte?', ['Las matemáticas', 'Los chistes', 'Los idiomas'], 1],
      ['¿Por qué era gracioso el chiste del pez?', ['Porque «nada» tiene dos significados', 'Porque los peces hablan', 'Porque era muy largo'], 0],
      ['¿Quién ayudó a Byte?', ['El director', 'Valeria, una niña programadora', 'Otro robot'], 1]
    ]
  },
  {
    id: 'coco-loro',
    titulo: 'Coco, el loro de dos idiomas',
    autor: 'Historia original de Cerebrito',
    tipo: 'original',
    edad: '6-9',
    premium: true,
    color: 8,
    portada: ['🦜', '🌴', '💬'],
    resumen: 'Coco, un loro dominicano, aprende inglés y ayuda a una familia de turistas perdida en la Zona Colonial.',
    paginas: [
      { dibujo: '🦜🌴', texto: 'Coco era un loro verde que vivía en un patio de la Zona Colonial, en Santo Domingo. Repetía todo lo que oía: —¡Buenos días! ¡Qué calor! ¡A comer!' },
      { dibujo: '📺🦜', texto: 'Cada tarde, la dueña de la casa veía clases de inglés en la tele. Y Coco, muy atento, aprendía también: —Hello! Good morning! Thank you!' },
      { dibujo: '👨‍👩‍👧🗺️😟', texto: 'Un día, una familia de turistas se detuvo frente al patio. Miraban un mapa al revés y parecían muy perdidos. —Where is the cathedral? —preguntaban.' },
      { dibujo: '🧑‍🦱❓', texto: 'Los vecinos querían ayudar, pero no entendían inglés. —¿Catedral? ¿Qué dicen? —se preguntaban rascándose la cabeza.' },
      { dibujo: '🦜💬', texto: '—Cathedral! Catedral! —gritó Coco desde su rama—. Straight! ¡Derecho! Left! ¡Izquierda! Los turistas no podían creer que un loro les diera direcciones.' },
      { dibujo: '⛪📸', texto: 'Siguiendo las indicaciones, llegaron a la Catedral Primada de América. Volvieron más tarde con un regalo para Coco: un mango maduro y una foto juntos.' },
      { dibujo: '🦜🌍❤️', texto: 'Desde entonces, Coco es el loro más famoso del barrio. Y cada vez que alguien dice que aprender otro idioma es difícil, él grita: —¡Practice! ¡Práctica! ¡Practice!' }
    ],
    moraleja: 'Aprender otro {idioma} nos ayuda a conocer y ayudar a más personas.',
    preguntas: [
      ['¿Dónde vivía Coco?', ['En la Zona Colonial', 'En Punta Cana', 'En un zoológico'], 0],
      ['¿Cómo aprendió inglés Coco?', ['En la escuela', 'Escuchando las clases de la tele', 'Con un libro'], 1],
      ['¿A dónde querían ir los turistas?', ['A la playa', 'A la catedral', 'Al aeropuerto'], 1]
    ]
  }
);
