/* =========================================================
   Cerebrito — Study in English (the same bookshelf as estudio-datos.js, in English)
   Only downloaded when the page is in English (estudio.js loads it).
   - Math, Science, World History & Geography and My Country: the same units, in English.
   - "English Language Arts" replaces "Lengua Española" (grammar of English).
   - "Spanish" replaces "Inglés" (Spanish for English speakers).
   Page: { t: title, d: picture (emojis), p: [paragraphs], ej: highlighted example }
   {word} or {form|lemma} can be tapped to see it in the English dictionary.
   Quiz: [question, [options], index of the right one]
   ========================================================= */
window.ESTUDIO_EN = [
  {
    id: 'matematicas',
    nombre: 'Math',
    emoji: '➗',
    color: 13,
    desc: 'Numbers, operations, fractions and equations.',
    unidades: [
      {
        id: 'numeros',
        titulo: 'Numbers up to 1,000',
        nivel: 'primaria',
        grado: 'Grades 1 and 2',
        paginas: [
          { t: 'Digits', d: '0️⃣1️⃣2️⃣3️⃣', p: ['Every number is written with just ten symbols called {digits|digit}: 0, 1, 2, 3, 4, 5, 6, 7, 8 and 9.', 'Just as we put letters together to make words, we put digits together to make numbers as big as we want.'], ej: 'The number 352 uses three digits: 3, 5 and 2.' },
          { t: 'Ones, tens and hundreds', d: '🟦🟩🟨', p: ['The place of each digit gives it its value. Counting from right to left: the first place is the ones, the second is the tens and the third is the hundreds.', '10 ones make 1 ten, and 10 tens make 1 hundred.'], ej: '352 = 3 hundreds + 5 tens + 2 ones = 300 + 50 + 2' },
          { t: 'Comparing numbers', d: '🐊', p: ['To compare two numbers, first look at the hundreds; if they are the same, look at the tens; and if those are the same too, look at the ones.', 'We use the signs > (greater than), < (less than) and = (equal to). The open mouth of the sign always faces the bigger number.'], ej: '452 > 425 because both have 4 hundreds, but 5 tens is more than 2.' }
        ],
        quiz: [
          ['How many different digits are there?', ['9', '10', '100'], 1],
          ['In the number 748, what is the value of the 4?', ['4 ones', '4 tens (40)', '4 hundreds (400)'], 1],
          ['How many tens make one hundred?', ['10', '100', '5'], 0],
          ['Which one is correct?', ['315 > 351', '315 < 351', '315 = 351'], 1]
        ]
      },
      {
        id: 'suma-resta',
        titulo: 'Adding and subtracting',
        nivel: 'primaria',
        grado: 'Grades 1 to 3',
        paginas: [
          { t: 'What is adding?', d: '🥭➕🥭', p: ['To {add} is to put amounts together. The numbers we add are called addends and the result is called the sum or total.', 'The order does not change the result: 3 + 5 is the same as 5 + 3.'], ej: 'I have 4 mangoes and I get 3 more: 4 + 3 = 7 mangoes.' },
          { t: 'Adding with carrying', d: '🧮', p: ['To add big numbers, we write one under the other and start with the ones.', 'If a column adds up to 10 or more, we write the ones and “carry” the ten to the next column.'], ej: '  47\n+ 38\n────\n  85   (7 + 8 = 15: write 5, carry 1)' },
          { t: 'Subtracting', d: '🍪➖🍪', p: ['To {subtract} is to take one amount away from another. The result is called the difference.', 'If the top digit is smaller, we borrow a ten from the column next to it.'], ej: '  52\n− 17\n────\n  35   (2 is less than 7: 12 − 7 = 5, and 4 − 1 = 3)' }
        ],
        quiz: [
          ['What is 26 + 15?', ['31', '41', '311'], 1],
          ['In a subtraction, what is the result called?', ['Sum', 'Difference', 'Product'], 1],
          ['What is 60 − 24?', ['36', '44', '46'], 0],
          ['Is it true that 9 + 4 = 4 + 9?', ['Yes, the order doesn’t change the sum', 'No, it’s different', 'Only sometimes'], 0]
        ]
      },
      {
        id: 'multiplicacion',
        titulo: 'Multiplication',
        nivel: 'primaria',
        grado: 'Grades 3 and 4',
        paginas: [
          { t: 'Adding again and again', d: '🚗🚗🚗', p: ['To {multiply} is a quick way of adding the same number many times.', 'The numbers we multiply are called factors and the result is called the product.'], ej: '3 cars with 4 wheels each: 4 + 4 + 4 = 3 × 4 = 12 wheels.' },
          { t: 'Times tables', d: '📋', p: ['Learning the times tables from 1 to 10 helps you multiply without counting on your fingers.', 'Trick: multiplying by 10 means adding a zero at the end. And the order doesn’t change the product: 6 × 7 = 7 × 6 = 42.'], ej: '5 × 10 = 50     8 × 10 = 80     12 × 10 = 120' },
          { t: 'Multiplying big numbers', d: '✖️', p: ['To multiply a big number by a one-digit number, we multiply each digit starting with the ones and carry what is left over, just like in addition.'], ej: '  23\n×  4\n────\n  92   (4 × 3 = 12: write 2, carry 1; 4 × 2 = 8 + 1 = 9)' }
        ],
        quiz: [
          ['What is 6 × 4?', ['10', '24', '64'], 1],
          ['What is the result of a multiplication called?', ['Product', 'Quotient', 'Sum'], 0],
          ['What is 15 × 10?', ['150', '25', '1,510'], 0],
          ['What is 32 × 3?', ['66', '96', '35'], 1]
        ]
      },
      {
        id: 'division',
        titulo: 'Division',
        nivel: 'primaria',
        grado: 'Grade 4',
        paginas: [
          { t: 'Sharing equally', d: '🍬👧👦', p: ['To {divide} is to share an amount into equal parts.', 'The number we share is the dividend, how many we share it among is the divisor and what each one gets is the quotient.'], ej: '12 candies shared by 3 kids: 12 ÷ 3 = 4 candies each.' },
          { t: 'Division and multiplication are family', d: '🔁', p: ['Dividing is the opposite of multiplying. To solve 20 ÷ 5, ask yourself: what number times 5 equals 20?', 'That is why knowing your times tables helps you a lot with division.'], ej: '20 ÷ 5 = 4   because   4 × 5 = 20' },
          { t: 'When something is left over: the remainder', d: '🍪', p: ['Sometimes the sharing isn’t exact and something is left over. What is left over is called the {remainder}, and it is always smaller than the divisor.', 'Check: divisor × quotient + remainder = dividend.'], ej: '17 ÷ 5 = 3 with 2 left over   →   5 × 3 + 2 = 17' }
        ],
        quiz: [
          ['What is 18 ÷ 6?', ['3', '12', '24'], 0],
          ['What do we call what is left over in a division?', ['Divisor', 'Remainder', 'Product'], 1],
          ['Which operation helps you check a division?', ['Addition', 'Multiplication', 'Subtraction'], 1],
          ['What is 23 ÷ 4?', ['5 with 3 left over', 'Exactly 6', '4 with 7 left over'], 0]
        ]
      },
      {
        id: 'fracciones',
        titulo: 'Fractions',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'Parts of a whole', d: '🍕', p: ['A {fraction} shows equal parts of something whole.', 'It has two numbers: the bottom one, the denominator, says how many parts the whole was divided into; the top one, the numerator, says how many parts we take.'], ej: 'A pizza cut into 8 slices and I eat 3: I ate 3/8 of the pizza.' },
          { t: 'Equivalent fractions', d: '🟰', p: ['Two fractions are equivalent when they show the same amount even though they are written differently.', 'If you multiply or divide the numerator and the denominator by the same number, you get an equivalent fraction.'], ej: '1/2 = 2/4 = 4/8   (half is half, no matter how you cut it)' },
          { t: 'Adding fractions', d: '➕', p: ['If they have the same denominator, we add the numerators and the denominator stays the same.', 'If the denominators are different, we first change them into equivalent fractions with the same denominator.'], ej: '2/7 + 3/7 = 5/7        1/2 + 1/4 = 2/4 + 1/4 = 3/4' }
        ],
        quiz: [
          ['In 3/5, which number is the denominator?', ['3', '5', '8'], 1],
          ['Which fraction is equivalent to 1/2?', ['2/4', '1/4', '2/3'], 0],
          ['What is 1/6 + 4/6?', ['5/12', '5/6', '4/36'], 1],
          ['If a bar is cut into 4 parts and I take them all, how much did I take?', ['4/4, the whole bar', '1/4', '0/4'], 0]
        ]
      },
      {
        id: 'ecuaciones',
        titulo: 'Linear equations',
        nivel: 'secundaria',
        grado: 'Grades 7 and 8',
        paginas: [
          { t: 'What is an equation?', d: '⚖️', p: ['An {equation} is an equality with an unknown value, which we call the variable and write with a letter, usually x.', 'Solving it means finding the number that makes the equality true. Picture it as a balanced scale.'], ej: 'x + 5 = 12   →   x = 7, because 7 + 5 = 12' },
          { t: 'Solving for x', d: '🔑', p: ['To get x by itself, we do the same thing on both sides of the equals sign, so the scale stays balanced.', 'Adding becomes subtracting on the other side, subtracting becomes adding, multiplying becomes dividing and dividing becomes multiplying.'], ej: '3x − 4 = 11\n3x = 11 + 4\n3x = 15\nx = 15 ÷ 3 = 5' },
          { t: 'Checking the answer', d: '✅', p: ['You can always check: replace x with your answer and see if both sides are equal.', 'Equations help us solve real-life problems, like working out prices or times.'], ej: 'If x = 5 in 3x − 4 = 11:   3 × 5 − 4 = 15 − 4 = 11 ✔️' }
        ],
        quiz: [
          ['Solve: x + 9 = 15', ['x = 6', 'x = 24', 'x = 9'], 0],
          ['Solve: 4x = 28', ['x = 24', 'x = 7', 'x = 32'], 1],
          ['Solve: 2x + 3 = 13', ['x = 8', 'x = 5', 'x = 10'], 1],
          ['What is the unknown value in an equation called?', ['The variable', 'The coefficient', 'The remainder'], 0]
        ]
      }
    ]
  },
  {
    id: 'english',
    nombre: 'English Language Arts',
    corto: 'English',
    emoji: '✏️',
    color: 12,
    desc: 'Letters, words, capital letters, punctuation and sentences.',
    unidades: [
      {
        id: 'alphabet',
        titulo: 'The alphabet and syllables',
        nivel: 'primaria',
        grado: 'Grades 1 and 2',
        paginas: [
          { t: 'Our alphabet', d: '🔤', p: ['The English {alphabet} has 26 letters, from A to Z.', 'Every letter has a capital form (A, B, C) and a lowercase form (a, b, c).'], ej: 'a b c d e f g h i j k l m n o p q r s t u v w x y z' },
          { t: 'Vowels and consonants', d: '🗣️', p: ['Letters are divided into vowels and consonants. The vowels are a, e, i, o and u. Sometimes y works as a vowel too, as in “happy” and “my”.', 'All the other letters are consonants.'], ej: 'In “cat”: c and t are consonants; a is a vowel.' },
          { t: 'Syllables', d: '👏', p: ['A {syllable} is each beat of sound in a word. You can count them by clapping.', 'Every syllable has a vowel sound. Some words have one syllable and others have many.'], ej: 'dog (1) · ap-ple (2) · el-e-phant (3) · cat-er-pil-lar (4)' }
        ],
        quiz: [
          ['How many letters are in the English alphabet?', ['26', '27', '30'], 0],
          ['Which letter is a vowel?', ['m', 'u', 'r'], 1],
          ['How many syllables are in “banana”?', ['2', '3', '4'], 1],
          ['Which letter can sometimes work as a vowel?', ['y', 'z', 'k'], 0]
        ]
      },
      {
        id: 'nouns-adjectives',
        titulo: 'Nouns and adjectives',
        nivel: 'primaria',
        grado: 'Grades 2 and 3',
        paginas: [
          { t: 'Nouns', d: '🏠🐶👩', p: ['A {noun} is a word that names a person, animal, thing, place or idea.', 'Common nouns name things in general (city, dog). Proper nouns name one particular thing and start with a capital letter (Chicago, Rover).'], ej: 'Common: girl, river, table   ·   Proper: Emma, Amazon, Texas' },
          { t: 'Singular and plural', d: '🐱🐱🐱', p: ['A singular noun means one; a plural noun means more than one.', 'Most nouns add -s to make the plural. Words ending in s, sh, ch or x add -es, and some plurals are irregular.'], ej: 'cat → cats · box → boxes · child → children · mouse → mice' },
          { t: 'Adjectives', d: '🌈', p: ['An {adjective} describes a noun: its color, size, shape or how it is.', 'In English the adjective usually goes before the noun, and it never changes for plurals.'], ej: 'a white house · two playful dogs · a happy girl' }
        ],
        quiz: [
          ['Which one is a proper noun?', ['mountain', 'Lucy', 'city'], 1],
          ['In “the tall tree”, which word is the adjective?', ['the', 'tall', 'tree'], 1],
          ['What is the plural of “child”?', ['childs', 'children', 'childes'], 1],
          ['What does a noun name?', ['Actions', 'People, animals, things or places', 'How things are'], 1]
        ]
      },
      {
        id: 'verbs',
        titulo: 'Verbs and verb tenses',
        nivel: 'primaria',
        grado: 'Grades 3 and 4',
        paginas: [
          { t: 'Action words', d: '🏃‍♀️💤🍽️', p: ['A {verb} is a word that shows an action (run, eat) or a state of being (be, seem).', 'Every complete sentence needs a verb.'], ej: 'The dog runs. · I am happy. · We eat lunch.' },
          { t: 'Past, present and future', d: '⏮️⏺️⏭️', p: ['The verb tells us when the action happens.', 'Present: it happens now. Past: it already happened. Future: it is going to happen.'], ej: 'Yesterday I played · Today I play · Tomorrow I will play' },
          { t: 'Who does the action?', d: '👤👥', p: ['In the present tense, the verb changes a little with he, she and it: we add -s.', 'Making the subject and the verb match is called subject-verb agreement.'], ej: 'I sing · you sing · she sings · we sing · they sing' }
        ],
        quiz: [
          ['Which word is a verb?', ['jump', 'happy', 'table'], 0],
          ['“Tomorrow I will travel” is in the…', ['Past', 'Present', 'Future'], 2],
          ['Which sentence is correct?', ['She play soccer', 'She plays soccer', 'She playing soccer'], 1],
          ['What is the past tense of “walk”?', ['walked', 'walks', 'walking'], 0]
        ]
      },
      {
        id: 'capitals-spelling',
        titulo: 'Capital letters and spelling',
        nivel: 'primaria',
        grado: 'Grades 4 and 5',
        paginas: [
          { t: 'When to use capital letters', d: '🔠', p: ['We use a {capital} letter at the beginning of every sentence and for proper nouns: names of people, places and pets.', 'In English, the word “I” is always a capital letter, and so are the days of the week, the months and languages.'], ej: 'On Monday, I visited Grandma in Miami. We spoke Spanish.' },
          { t: 'Silent letters', d: '🤫', p: ['Some English words have letters that we write but do not say.', 'Learning these words by heart helps your spelling.'], ej: 'knife · write · lamb · hour · island' },
          { t: 'Words that sound the same', d: '👂', p: ['{Homophones|homophone} are words that sound the same but have different spellings and meanings.', 'Read the whole sentence to choose the right one.'], ej: 'their (belongs to them) · there (a place) · they’re (they are)\nto · too · two     ·     your · you’re' }
        ],
        quiz: [
          ['Which sentence uses capital letters correctly?', ['i live in texas.', 'I live in Texas.', 'I Live In texas.'], 1],
          ['Which word has a silent letter?', ['knee', 'cat', 'jump'], 0],
          ['Choose the right word: “___ going to the park.”', ['Their', 'There', 'They’re'], 2],
          ['Which of these always starts with a capital letter in English?', ['The days of the week', 'Colors', 'Animals'], 0]
        ]
      },
      {
        id: 'punctuation',
        titulo: 'Punctuation marks',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'The period and the comma', d: '⏺️', p: ['{Punctuation} marks organize what we write so it can be understood.', 'A period marks the end of a sentence. A comma marks a short pause and separates items in a list.'], ej: 'I bought bread, cheese, juice and apples. Then I went home.' },
          { t: 'Questions and exclamations', d: '❓❗', p: ['A question ends with a question mark (?) and a strong feeling ends with an exclamation point (!).', 'In English these marks go only at the end. In Spanish they also go at the beginning, upside down: ¿…? and ¡…!'], ej: 'Are you coming to the beach?   What a great day!' },
          { t: 'Apostrophes and quotation marks', d: '🗨️', p: ['The {apostrophe} shows that letters are missing (don’t = do not) or that something belongs to someone (Sam’s bike).', 'Quotation marks go around the exact words someone says.'], ej: 'Mom said, “Wash your hands before dinner.”' }
        ],
        quiz: [
          ['Which mark separates items in a list?', ['The period', 'The comma', 'Quotation marks'], 1],
          ['Which sentence is written correctly in English?', ['¿How are you?', 'How are you?', 'How are you¿'], 1],
          ['What does the apostrophe in “Sam’s bike” show?', ['That the bike belongs to Sam', 'That it is a question', 'That Sam is shouting'], 0],
          ['Quotation marks are used for…', ['Asking questions', 'The exact words someone says', 'Ending a paragraph'], 1]
        ]
      },
      {
        id: 'sentence',
        titulo: 'The sentence: subject and predicate',
        nivel: 'secundaria',
        grado: 'Grades 7 and 8',
        paginas: [
          { t: 'What is a sentence?', d: '🧩', p: ['A {sentence} is a group of words that expresses a complete thought. It starts with a capital letter and ends with a punctuation mark.', 'Almost every sentence has two parts: the subject and the predicate.'], ej: 'My sister / studies medicine in Boston.' },
          { t: 'The subject', d: '👤', p: ['The {subject} is who or what the sentence is about. To find it, ask the verb “who?” or “what?”.', 'In commands, the subject is hidden: it is “you”.'], ej: 'Who studies? → My sister\n“Close the door.” → hidden subject: you' },
          { t: 'The predicate', d: '🎬', p: ['The {predicate} tells what the subject does or is. It always includes the verb.', 'Two complete sentences can be joined with a comma and a word like and, but or so: this is a compound sentence.'], ej: 'The children / play soccer in the park.\nI was tired, but I finished my homework.' }
        ],
        quiz: [
          ['In “The dog barks loudly”, what is the subject?', ['barks loudly', 'The dog', 'loudly'], 1],
          ['What does the predicate always include?', ['A noun', 'The verb', 'An adjective'], 1],
          ['In “Close the door”, the subject is…', ['Hidden (you)', 'the door', 'Close'], 0],
          ['Which is a compound sentence?', ['The cat sleeps.', 'I was hungry, so I ate a sandwich.', 'Running fast.'], 1]
        ]
      }
    ]
  }
];

window.ESTUDIO_EN.push(
  {
    id: 'naturales',
    nombre: 'Science',
    emoji: '🔬',
    color: 14,
    desc: 'Living things, the human body, matter, space and the cell.',
    unidades: [
      {
        id: 'seres-vivos',
        titulo: 'Living and nonliving things',
        nivel: 'primaria',
        grado: 'Grades 1 and 2',
        paginas: [
          { t: 'What is alive?', d: '🌱🐞🪨', p: ['Around us there are living things, like plants, animals and people, and nonliving things, like rocks, water or a chair.', 'Living things go through a {life cycle}: they are born, grow, reproduce and die.'], ej: 'Living: a dog, a mango tree, you. Nonliving: a rock, the air, a toy.' },
          { t: 'What living things do', d: '🍃💧', p: ['All living things need food, breathe, grow, reproduce and respond to what happens around them.', 'A plant, for example, turns its leaves toward the sunlight.'], ej: 'A sunflower follows the sun · a cat moves away from water · you feel cold and put on a jacket.' },
          { t: 'Animals and plants', d: '🐄🌳', p: ['Animals move from place to place and eat other living things.', 'Plants stay in one place and make their own food using sunlight.', 'Animals can be {herbivores|herbivore} (they eat plants), carnivores (they eat meat) or omnivores (they eat both).'], ej: 'Cow: herbivore · lion: carnivore · pig: omnivore' }
        ],
        quiz: [
          ['Which one is a living thing?', ['A rock', 'A tree', 'A table'], 1],
          ['What do ALL living things do?', ['Fly', 'Are born, grow and reproduce', 'Talk'], 1],
          ['An animal that eats plants is a…', ['Carnivore', 'Herbivore', 'Omnivore'], 1],
          ['How do plants get their food?', ['By hunting', 'They make it using sunlight', 'They don’t eat'], 1]
        ]
      },
      {
        id: 'plantas',
        titulo: 'Plants',
        nivel: 'primaria',
        grado: 'Grades 2 and 3',
        paginas: [
          { t: 'The parts of a plant', d: '🌷', p: ['The root holds the plant in the soil and takes in water and minerals.', 'The stem holds the plant up and carries water upward. The leaves make the food. The flowers make seeds, which are sometimes inside a fruit.'], ej: 'root → stem → leaves → flower → fruit with seeds' },
          { t: 'Photosynthesis', d: '☀️🍃', p: ['Plants make their food in their leaves through {photosynthesis}: they use sunlight, water and a gas from the air called carbon dioxide.', 'Leaves are green because of chlorophyll, which traps light. In the end, plants give off oxygen, the oxygen we breathe!'], ej: 'light + water + carbon dioxide → food + oxygen' },
          { t: 'From seed to plant', d: '🌰➡️🌱➡️🌳', p: ['When a seed gets water, air and the right temperature, it germinates: a root comes out and then a little stem.', 'Many plants need help from bees, butterflies or the wind to carry pollen from flower to flower.'], ej: '{Pollination} by bees helps us have fruits like mangoes and avocados.' }
        ],
        quiz: [
          ['Which part takes in water from the soil?', ['The leaves', 'The root', 'The flower'], 1],
          ['Which gas do plants give off in photosynthesis?', ['Oxygen', 'Smoke', 'Steam'], 0],
          ['Why are leaves green?', ['Because of chlorophyll', 'Because of water', 'Because of the soil'], 0],
          ['Who helps carry pollen?', ['Rocks', 'Bees and the wind', 'Roots'], 1]
        ]
      },
      {
        id: 'cuerpo-humano',
        titulo: 'The human body and its systems',
        nivel: 'primaria',
        grado: 'Grades 3 and 4',
        paginas: [
          { t: 'A team that works together', d: '🧍', p: ['Our body is made of organs that work as a team. A group of organs that does one job is called a {system}.', 'The skeletal system (bones) and the muscular system (muscles) hold us up and let us move.'], ej: 'We have about 206 bones and more than 600 muscles.' },
          { t: 'Eating and breathing', d: '🍎🫁', p: ['The digestive system turns food into nutrients: mouth, esophagus, stomach and intestines.', 'The respiratory system takes oxygen from the air: nose, windpipe and lungs.'], ej: 'When you breathe in, your lungs fill with air like two balloons.' },
          { t: 'Heart and brain', d: '❤️🧠', p: ['The circulatory system carries blood all over the body: the heart is the pump and the veins and arteries are the roads.', 'The nervous system, led by the brain, controls everything we do, feel and think.'], ej: 'Your heart beats about 100,000 times a day.' }
        ],
        quiz: [
          ['Which organ pumps blood?', ['The lungs', 'The heart', 'The stomach'], 1],
          ['Which system do the lungs belong to?', ['Digestive', 'Respiratory', 'Skeletal'], 1],
          ['What controls the whole body?', ['The brain', 'The liver', 'The bones'], 0],
          ['What does the digestive system do?', ['Moves the bones', 'Turns food into nutrients', 'Carries air'], 1]
        ]
      },
      {
        id: 'materia',
        titulo: 'Matter and its states',
        nivel: 'primaria',
        grado: 'Grades 4 and 5',
        paginas: [
          { t: 'What is matter?', d: '🧊💧☁️', p: ['{Matter} is anything that takes up space and has mass: water, air, your body, a rock.', 'Matter comes in three main states: solid, liquid and gas.'], ej: 'Ice (solid) · water (liquid) · steam (gas)' },
          { t: 'What each state is like', d: '🔍', p: ['Solids have a fixed shape and volume. Liquids have a fixed volume but take the shape of their container. Gases have no fixed shape or volume: they spread out to fill the space.'], ej: 'Juice takes the shape of the glass; the smell of coffee fills the whole kitchen.' },
          { t: 'Changes of state', d: '🌡️', p: ['Heat or cold can make matter change state.', 'Melting: solid to liquid. Evaporation: liquid to gas. Condensation: gas to liquid. Freezing: liquid to solid.'], ej: 'Ice cream in the sun melts · little drops on a cold glass (condensation)' }
        ],
        quiz: [
          ['What state is steam in?', ['Solid', 'Liquid', 'Gas'], 2],
          ['What is changing from solid to liquid called?', ['Melting', 'Condensation', 'Evaporation'], 0],
          ['Which state has a fixed volume but takes the shape of its container?', ['Solid', 'Liquid', 'Gas'], 1],
          ['The little drops on a glass with ice form by…', ['Melting', 'Condensation', 'Freezing'], 1]
        ]
      },
      {
        id: 'sistema-solar',
        titulo: 'The solar system',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'Our star: the Sun', d: '☀️', p: ['The Sun is a {star}: a huge ball of very hot gases that gives off light and heat.', 'Around it travel eight planets, their moons, asteroids and comets. All of that makes up the solar system.'], ej: 'Sunlight takes about 8 minutes to reach Earth.' },
          { t: 'The eight planets', d: '🪐', p: ['In order from the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.', 'The first four are rocky. The other four are giants made of gas or ice. Jupiter is the biggest and Saturn has the most famous rings.'], ej: 'Trick: “My Very Educated Mother Just Served Us Nachos” (Me-Ve-Ea-Ma-Ju-Sa-Ur-Ne)' },
          { t: 'How Earth moves', d: '🌍🔄', p: ['{Rotation}: Earth spins around itself in about 24 hours, and that makes day and night.', 'Revolution: Earth travels all the way around the Sun in about 365 days, that is, one year.'], ej: 'Pluto is no longer called a planet: since 2006 it is a dwarf planet.' }
        ],
        quiz: [
          ['What is the Sun?', ['A planet', 'A star', 'A moon'], 1],
          ['Which is the biggest planet?', ['Saturn', 'Jupiter', 'Earth'], 1],
          ['Which movement makes day and night?', ['Rotation', 'Revolution', 'Neither'], 0],
          ['How many planets are in the solar system?', ['Eight', 'Nine', 'Seven'], 0]
        ]
      },
      {
        id: 'celula',
        titulo: 'The cell',
        nivel: 'secundaria',
        grado: 'Grades 7 and 8',
        paginas: [
          { t: 'The unit of life', d: '🔬', p: ['The {cell} is the smallest part of a living thing that is alive on its own. All living things are made of cells.', 'Some living things have just one cell (unicellular, like bacteria) and others have millions (multicellular, like us).'], ej: 'The human body has about 30 trillion cells.' },
          { t: 'The parts of the cell', d: '🥚', p: ['The cell membrane surrounds it and controls what goes in and out. The cytoplasm is the liquid where the organelles are. The nucleus keeps the DNA, the cell’s instructions.', 'Mitochondria make the energy the cell needs.'], ej: 'membrane · cytoplasm · nucleus · mitochondria' },
          { t: 'Animal and plant cells', d: '🐾🌿', p: ['Plant cells have two things animal cells don’t: a stiff cell wall that gives them shape, and chloroplasts, where photosynthesis happens.', 'Prokaryotic cells, like bacteria, have no nucleus; eukaryotic cells, like ours, do.'], ej: 'Only in plants: cell wall and chloroplasts · In both: membrane, cytoplasm and nucleus' }
        ],
        quiz: [
          ['Where is the cell’s DNA?', ['In the membrane', 'In the nucleus', 'In the cell wall'], 1],
          ['What do plant cells have that animal cells don’t?', ['A nucleus', 'Chloroplasts and a cell wall', 'Cytoplasm'], 1],
          ['A living thing with just one cell is…', ['Multicellular', 'Unicellular', 'A plant'], 1],
          ['Which organelle makes energy?', ['The mitochondrion', 'The chloroplast', 'The membrane'], 0]
        ]
      }
    ]
  },
  {
    id: 'mundo',
    nombre: 'World History and Geography',
    corto: 'World History',
    emoji: '🌍',
    color: 5,
    desc: 'Community, continents, civilizations and the history of the Americas and the world.',
    unidades: [
      {
        id: 'comunidad',
        titulo: 'My family and my community',
        nivel: 'primaria',
        grado: 'Grades 1 and 2',
        paginas: [
          { t: 'The family', d: '👨‍👩‍👧‍👦', p: ['The {family} is the first group we belong to. It takes care of us, teaches us and loves us.', 'Families come in many shapes: big, small, with grandparents, aunts, uncles or cousins. They are all important.'], ej: 'In a family we share chores: setting the table, tidying up, helping the little ones.' },
          { t: 'The community', d: '🏘️', p: ['A {community} is the group of people who live in the same place, like your neighborhood, your town or your city.', 'It has places that serve everyone: the school, the health center, the park, places of worship and the neighborhood stores.'], ej: 'Firefighters, teachers, doctors and farmers work for the community.' },
          { t: 'Rights and responsibilities', d: '🤝', p: ['All children have rights: to education, health, play and to live with a family.', 'We also have responsibilities: to respect others, take care of shared spaces and follow the rules so we can live in harmony.'], ej: 'Right: going to school · Responsibility: arriving on time and respecting classmates' }
        ],
        quiz: [
          ['What is the first group we belong to?', ['School', 'Family', 'A team'], 1],
          ['What is a community?', ['People who live in the same place', 'A single building', 'A faraway country'], 0],
          ['Which one is a children’s right?', ['Working all day', 'Education', 'Driving a car'], 1],
          ['Which one is a responsibility?', ['Respecting others', 'Littering in the park', 'Shouting in class'], 0]
        ]
      },
      {
        id: 'continentes',
        titulo: 'Continents and oceans',
        nivel: 'primaria',
        grado: 'Grades 3 and 4',
        paginas: [
          { t: 'The blue planet', d: '🌍', p: ['Almost three quarters of Earth are covered by water. That is why it looks blue from space.', 'The large areas of land are called {continents|continent}.'], ej: 'Water: about 3/4 · Land: about 1/4' },
          { t: 'The continents', d: '🗺️', p: ['There are usually seven continents: North America, South America, Europe, Asia, Africa, Oceania (or Australia) and Antarctica.', 'Asia is the biggest and has the most people.'], ej: 'Some countries count six, because they join North and South America into one continent: America.' },
          { t: 'The oceans', d: '🌊', p: ['There are five oceans: Pacific, Atlantic, Indian, Arctic and Southern (or Antarctic).', 'The Pacific is the biggest and deepest. The Atlantic separates the Americas from Europe and Africa.'], ej: 'To find our way on a map we use the cardinal directions: north, south, east and west.' }
        ],
        quiz: [
          ['Which is the biggest continent?', ['Africa', 'Asia', 'North America'], 1],
          ['Which is the biggest ocean?', ['Atlantic', 'Indian', 'Pacific'], 2],
          ['Which continent are Mexico, Canada and the United States on?', ['Europe', 'North America', 'Africa'], 1],
          ['What covers most of Earth?', ['Water', 'Deserts', 'Forests'], 0]
        ]
      },
      {
        id: 'civilizaciones-antiguas',
        titulo: 'The first civilizations',
        nivel: 'primaria',
        grado: 'Grades 4 and 5',
        paginas: [
          { t: 'Next to the rivers', d: '🌾🏞️', p: ['Thousands of years ago, many people stopped being nomads and settled next to rivers, where they could farm. That is how the first cities and the first {civilizations|civilization} began.', 'One of the oldest was Mesopotamia, between the Tigris and Euphrates rivers, in what is now Iraq.'], ej: 'Mesopotamia means “land between rivers”.' },
          { t: 'Mesopotamia: writing', d: '🏺✍️', p: ['In Mesopotamia, the Sumerians invented one of the first kinds of writing, about 5,000 years ago. They pressed marks into clay tablets with a wedge-shaped tool: that is why it is called cuneiform writing.', 'They also used the wheel and created written laws, like the Code of Hammurabi.'], ej: 'The invention of writing marks the beginning of history.' },
          { t: 'Egypt: the gift of the Nile', d: '🐫🔺', p: ['In northern Africa, along the Nile River, the Egyptian civilization grew. Every year the river flooded and left the land rich for farming.', 'Their kings, the pharaohs, built huge pyramids as tombs. They wrote with pictures called {hieroglyphs|hieroglyph} and preserved bodies as mummies.'], ej: 'The pyramids of Giza are more than 4,500 years old.' }
        ],
        quiz: [
          ['Between which rivers was Mesopotamia?', ['Tigris and Euphrates', 'Nile and Amazon', 'Danube and Rhine'], 0],
          ['What is the writing of Mesopotamia called?', ['Hieroglyphic', 'Cuneiform', 'Latin'], 1],
          ['Which river was key for Egypt?', ['The Nile', 'The Tigris', 'The Mississippi'], 0],
          ['What were the kings of Egypt called?', ['Emperors', 'Pharaohs', 'Chiefs'], 1]
        ]
      },
      {
        id: 'grecia-roma',
        titulo: 'Greece and Rome',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'Ancient Greece', d: '🏛️', p: ['The ancient Greeks lived in independent cities called city-states. In Athens, {democracy} was born: citizens voted to make decisions.', 'It is worth knowing that in that democracy, women and enslaved people could not vote.'], ej: 'Democracy comes from Greek: “demos” (people) and “kratos” (power).' },
          { t: 'Ideas that reach us today', d: '🏅🤔', p: ['The Greeks created the Olympic Games, to honor their gods, and thinkers like Socrates, Plato and Aristotle asked questions about life that we still study.', 'Many science words come from Greek: geography, biology, telephone.'], ej: 'The first recorded Olympic Games were held in 776 BC.' },
          { t: 'The Roman Empire', d: '🦅🛣️', p: ['Rome began as a small city in Italy and came to rule a huge {empire} around the Mediterranean Sea.', 'The Romans built roads, bridges and aqueducts. Their language, Latin, gave rise to Spanish, Portuguese, French and Italian, and gave English thousands of words.', 'The Western Roman Empire fell in the year 476.'], ej: 'Latin words: “aqua” → aquarium · “schola” → school · “familia” → family' }
        ],
        quiz: [
          ['In which Greek city was democracy born?', ['Sparta', 'Athens', 'Rome'], 1],
          ['What did the Greeks create?', ['The Olympic Games', 'The printing press', 'The telephone'], 0],
          ['Which language did Spanish come from?', ['Greek', 'Latin', 'Arabic'], 1],
          ['What did the Romans build to carry water?', ['Pyramids', 'Aqueducts', 'Castles'], 1]
        ]
      },
      {
        id: 'pueblos-america',
        titulo: 'The Maya, the Aztecs and the Inca',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'The Maya', d: '🌽🔺', p: ['The Maya lived in southern Mexico and Central America. They were great astronomers and mathematicians: they made very accurate calendars and used the number zero.', 'They built cities with pyramids, like Chichén Itzá and Tikal, and had their own writing.'], ej: 'The Maya zero was drawn like a shell. 🐚' },
          { t: 'The Aztecs', d: '🦅🌵', p: ['The Aztecs, or Mexica, built their capital, Tenochtitlan, on a lake. Today Mexico City stands in that same place.', 'To farm on the water they created chinampas: man-made islands of soil and plants.'], ej: 'Words from Nahuatl, their language: chocolate, tomato, avocado, chili.' },
          { t: 'The Inca', d: '🏔️🦙', p: ['The Inca built a great empire in the Andes mountains, in South America. Their capital was Cusco, in what is now Peru.', 'They built thousands of miles of roads and cities in the mountains, like Machu Picchu. To keep count they used knotted cords called quipus.'], ej: 'Machu Picchu is more than 2,400 meters (7,900 feet) high.' }
        ],
        quiz: [
          ['Which people used the number zero?', ['The Maya', 'The Romans', 'The Egyptians'], 0],
          ['Which city stands today where Tenochtitlan was?', ['Lima', 'Mexico City', 'Bogotá'], 1],
          ['In which mountains did the Inca live?', ['The Andes', 'The Alps', 'The Himalayas'], 0],
          ['What were quipus?', ['Knotted cords for counting', 'Stone houses', 'Boats'], 0]
        ]
      },
      {
        id: 'encuentro-1492',
        titulo: '1492: two worlds meet',
        nivel: 'primaria',
        grado: 'Grade 6',
        paginas: [
          { t: 'Columbus’s voyage', d: '⛵⛵⛵', p: ['Christopher Columbus wanted to reach Asia by sailing west. With the support of the Catholic Monarchs of Spain, he set out with three ships: the Niña, the Pinta and the Santa María.', 'On October 12, 1492, he reached an island in the Bahamas that its people called Guanahaní.'], ej: 'Columbus died believing he had reached Asia.' },
          { t: 'The exchange', d: '🌽🔁🐎', p: ['From then on there was a great exchange between the Americas and Europe.', 'From the Americas came corn, potatoes, tomatoes, cacao and tobacco. From Europe came horses, cows, wheat and sugarcane.'], ej: 'Before 1492 there were no tomatoes in Italy, and no potatoes in Ireland!' },
          { t: 'The conquest and its consequences', d: '⚔️', p: ['Then came the {conquest}: Europeans took the lands of the Indigenous peoples by force.', 'A great many Indigenous people died from war, forced labor and new diseases. Millions of Africans were also brought to the Americas in slavery.', 'From that painful and complex history came the mix of cultures of Latin America.'], ej: 'That is why Latin American culture has Indigenous, European and African roots.' }
        ],
        quiz: [
          ['When did Columbus reach the Americas?', ['October 12, 1492', 'July 4, 1776', 'February 27, 1844'], 0],
          ['What were the three ships called?', ['Niña, Pinta and Santa María', 'Sun, Moon and Star', 'Isabel, Fernando and Juana'], 0],
          ['Which food went from the Americas to Europe?', ['Wheat', 'Corn', 'Sugarcane'], 1],
          ['Where did Columbus want to go?', ['Africa', 'Asia', 'The North Pole'], 1]
        ]
      },
      {
        id: 'independencias',
        titulo: 'Independence in the Americas',
        nivel: 'secundaria',
        grado: 'Grades 7 and 8',
        paginas: [
          { t: 'New ideas', d: '💡📜', p: ['In the 18th century, the ideas of the Enlightenment spread: freedom, equality before the law and the idea that people should choose their rulers.', 'These ideas inspired the independence of the United States in 1776 and the French Revolution in 1789.'], ej: 'The {Enlightenment} believed in using reason to improve society.' },
          { t: 'Haiti, the first in Latin America', d: '✊', p: ['In 1804 Haiti became independent from France after a revolution of enslaved people. It was the first independent nation in Latin America and the first republic founded by formerly enslaved people.'], ej: 'Toussaint Louverture and Jean-Jacques Dessalines were leaders of that revolution.' },
          { t: 'Spanish America breaks free', d: '🗺️', p: ['Between 1810 and 1825, almost all of Spanish America became independent from Spain.', 'Simón Bolívar led the independence of Venezuela, Colombia, Ecuador, Peru and Bolivia. José de San Martín fought in Argentina, Chile and Peru. In Mexico, the priest Miguel Hidalgo gave the Cry of Dolores in 1810.', 'Today each country celebrates its own independence day.'], ej: 'Brazil became independent from Portugal in 1822 in a different way: as an empire.' }
        ],
        quiz: [
          ['Which was the first country in Latin America to become independent?', ['Mexico', 'Haiti', 'Argentina'], 1],
          ['Who led the independence of several South American countries?', ['Simón Bolívar', 'Christopher Columbus', 'Napoleon'], 0],
          ['In what year did the United States declare independence?', ['1492', '1776', '1900'], 1],
          ['Which movement spread ideas of freedom and equality?', ['The Enlightenment', 'The Stone Age', 'The Roman Renaissance'], 0]
        ]
      },
      {
        id: 'guerras-mundiales',
        titulo: 'The world wars and the UN',
        nivel: 'secundaria',
        grado: 'Grades 9 and 10',
        paginas: [
          { t: 'World War I', d: '🪖', p: ['Between 1914 and 1918, the great powers of Europe and their allies fought each other. It was so big that it was called the Great War.', 'It was fought in trenches, and for the first time airplanes, tanks and poison gas were used. Millions of people died.'], ej: 'It began after the assassination of Archduke Franz Ferdinand of Austria in 1914.' },
          { t: 'World War II', d: '🌍💥', p: ['From 1939 to 1945 came the most destructive war in history. Nazi Germany, Italy and Japan fought against the Allies: the United Kingdom, the Soviet Union, the United States and other countries.', 'During the war the Holocaust took place: the murder of six million Jews and of other groups persecuted by the Nazi regime.'], ej: 'It ended in 1945, after atomic bombs were used for the first time, on Hiroshima and Nagasaki.' },
          { t: 'The UN is born', d: '🕊️🇺🇳', p: ['To prevent another war like that, the United Nations (UN) was created in 1945, where countries talk to keep the peace.', 'In 1948 the UN adopted the Universal Declaration of {Human Rights|human rights}: rights that every person has, just for being a person.'], ej: 'Today almost every country in the world, about 193, is a member of the UN.' }
        ],
        quiz: [
          ['When was World War I?', ['1914–1918', '1939–1945', '1810–1825'], 0],
          ['Which organization was created in 1945 to keep the peace?', ['The UN', 'FIFA', 'NASA'], 0],
          ['What was adopted in 1948?', ['The Universal Declaration of Human Rights', 'The Olympic Games', 'Haiti’s independence'], 0],
          ['When did World War II end?', ['1918', '1945', '1989'], 1]
        ]
      }
    ]
  }
);

window.ESTUDIO_EN.push(
  {
    id: 'mi-pais-do',
    pais: 'DO',
    paisNombre: 'Dominican Republic',
    bandera: '🇩🇴',
    nombre: 'My Country: Dominican Republic',
    corto: 'My Country',
    emoji: '🇩🇴',
    color: 11,
    desc: 'Geography, national symbols, the Taíno, Independence, culture and the Restoration.',
    unidades: [
      {
        id: 'republica-dominicana',
        titulo: 'My country: the Dominican Republic',
        nivel: 'primaria',
        grado: 'Grades 2 to 4',
        paginas: [
          { t: 'Our island', d: '🏝️', p: ['The Dominican Republic is in the Caribbean Sea and covers the eastern part of the island of Hispaniola. The western part is Haiti.', 'Its capital is Santo Domingo, the oldest city founded by Europeans in the Americas that is still lived in.'], ej: 'To the north: the Atlantic Ocean · To the south: the Caribbean Sea' },
          { t: 'Provinces and regions', d: '🗺️', p: ['The country is divided into 31 provinces and the National District.', 'They are grouped into three big regions: the North or Cibao, the South and the East. In the Cibao is Pico Duarte, the highest mountain in the Caribbean.'], ej: 'Cibao: Santiago, La Vega · South: Barahona, Azua · East: La Romana, La Altagracia' },
          { t: 'The national symbols', d: '🇩🇴', p: ['The national {symbols|symbol} are the Flag, the Coat of Arms and the National Anthem.', 'The flag has a white cross and four blue and red squares, with the coat of arms in the center. The anthem has lyrics by Emilio Prud’Homme and music by José Reyes.'], ej: 'National motto: “Dios, Patria, Libertad” (God, Homeland, Liberty)' }
        ],
        quiz: [
          ['What is the capital of the Dominican Republic?', ['Santiago', 'Santo Domingo', 'La Vega'], 1],
          ['Which country shares the island with the Dominican Republic?', ['Cuba', 'Haiti', 'Puerto Rico'], 1],
          ['How many provinces does the country have, besides the National District?', ['31', '25', '40'], 0],
          ['What is the national motto?', ['God, Homeland, Liberty', 'Peace and Work', 'Unity and Strength'], 0]
        ]
      },
      {
        id: 'tainos',
        titulo: 'The Taíno people',
        nivel: 'primaria',
        grado: 'Grades 3 and 4',
        paginas: [
          { t: 'The first inhabitants', d: '🛶', p: ['Long before Europeans arrived, the island was home to the Taíno people, who came by canoe from South America.', 'They called the island Quisqueya, Haití or Bohío.'], ej: 'The Taíno arrived sailing from island to island across the Caribbean.' },
          { t: 'The chiefdoms', d: '👑', p: ['The island was divided into five territories called chiefdoms (cacicazgos), each one ruled by a chief, or cacique.', 'Marién (Guacanagarix), Maguá (Guarionex), Maguana (Caonabo), Jaragua (Bohechío and later Anacaona) and Higüey (Cayacoa).'], ej: 'Anacaona was a female chief famous for her intelligence and her poems, called areítos.' },
          { t: 'Their way of life', d: '🌽🏠', p: ['They lived in houses called bohíos, and the chief lived in a bigger one, the caney. They grew cassava, corn and sweet potato in fields called conucos.', 'From cassava they made casabe bread, which Dominicans still eat. They also gave us words like {hammock}, hurricane, barbecue and canoe.'], ej: 'Taíno words we use today: hammock · hurricane · barbecue · canoe · tobacco' }
        ],
        quiz: [
          ['Where did the Taíno come from?', ['Europe', 'South America', 'Africa'], 1],
          ['Into how many chiefdoms was the island divided?', ['Three', 'Five', 'Ten'], 1],
          ['What food did they make from cassava?', ['Wheat bread', 'Casabe', 'Rice'], 1],
          ['Which word comes from the Taíno language?', ['Hammock', 'Television', 'School'], 0]
        ]
      },
      {
        id: 'independencia',
        titulo: 'Dominican Independence',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'Before Independence', d: '📜', p: ['From 1822, the eastern part of the island was governed by Haiti. Many Dominicans wanted a nation of their own, with their own language and customs.'], ej: 'That period lasted 22 years: from 1822 to 1844.' },
          { t: 'La Trinitaria', d: '🤝', p: ['On July 16, 1838, Juan Pablo Duarte and other young people founded a secret society called La Trinitaria.', 'Its goal was to create a free and independent republic called the Dominican Republic.'], ej: 'Trinitarian motto: “Dios, Patria y Libertad” (God, Homeland and Liberty)' },
          { t: 'February 27, 1844', d: '🇩🇴🎉', p: ['On the night of February 27, 1844, at the Puerta de la Misericordia, Ramón Matías Mella fired the famous trabucazo (a blunderbuss shot). Then, at the Puerta del Conde, {independence} was declared and the flag was raised.', 'Duarte, Sánchez and Mella are the Founding Fathers of the nation.'], ej: 'Every February 27 Dominicans celebrate National Independence Day.' }
        ],
        quiz: [
          ['On what day was Independence declared?', ['February 27, 1844', 'August 16, 1863', 'October 12, 1492'], 0],
          ['Who founded La Trinitaria?', ['Juan Pablo Duarte', 'Christopher Columbus', 'Gregorio Luperón'], 0],
          ['Who are the Founding Fathers?', ['Duarte, Sánchez and Mella', 'Columbus, Ovando and Bobadilla', 'Luperón, Santana and Báez'], 0],
          ['Who fired the trabucazo?', ['Mella', 'Duarte', 'Sánchez'], 0]
        ]
      },
      {
        id: 'cultura-dominicana',
        titulo: 'Our culture',
        nivel: 'primaria',
        grado: 'Grades 5 and 6',
        paginas: [
          { t: 'A mix of roots', d: '🎨', p: ['Dominican culture is a mix of Taíno, Spanish and African roots. You can see it in the music, the food, the words and the festivals.'], ej: 'Taíno: casabe and hammocks · Spanish: the language · African: drums and rhythms' },
          { t: 'Merengue and bachata', d: '🪗🎸', p: ['{Merengue} is the national dance. It is played with an accordion, a güira and a tambora drum.', 'Bachata was born in the neighborhoods and countryside, and today it is danced all over the world.', 'UNESCO declared both part of the Intangible Cultural Heritage of Humanity: merengue in 2016 and bachata in 2019.'], ej: 'Typical instruments: accordion 🪗 · güira · tambora 🥁' },
          { t: 'Flavors and festivals', d: '🍛⚾🎭', p: ['The typical lunch is called “la bandera” (the flag): rice, beans and meat. People also eat sancocho stew, mangú and casabe.', 'In February there is Carnival, with characters like the diablo cojuelo (the limping devil). And baseball is the favorite sport: many Dominicans have shone in the Major Leagues.'], ej: '“La bandera”: rice 🍚 + beans 🫘 + meat 🍗' }
        ],
        quiz: [
          ['What is the Dominican national dance?', ['Salsa', 'Merengue', 'Tango'], 1],
          ['What is in “la bandera”?', ['Rice, beans and meat', 'Bread and cheese', 'Fish and chips'], 0],
          ['Which character appears at Carnival?', ['The diablo cojuelo', 'Santa Claus', 'The Easter Bunny'], 0],
          ['Which instruments are used in merengue?', ['Violin and piano', 'Accordion, güira and tambora', 'Bagpipes and flute'], 1]
        ]
      },
      {
        id: 'restauracion',
        titulo: 'The War of Restoration',
        nivel: 'secundaria',
        grado: 'Grades 7 and 8',
        paginas: [
          { t: 'The annexation to Spain', d: '⚓', p: ['In 1861, President Pedro Santana handed the country over to Spain. This is called {annexation}: the Dominican Republic stopped being independent.', 'Many Dominicans felt betrayed and began to organize.'], ej: '1861: the Republic becomes a Spanish colony again.' },
          { t: 'The Cry of Capotillo', d: '🔥', p: ['On August 16, 1863, a group of patriots raised the Dominican flag on the hill of Capotillo, near Dajabón. That was the start of the War of Restoration.', 'Dominicans used guerrilla warfare: quick attacks that took advantage of how well they knew the land.'], ej: 'Every August 16 Dominicans celebrate Restoration Day.' },
          { t: 'The Republic is restored', d: '🏅', p: ['After two years of fighting and many losses from war and disease, the Spanish troops left in 1865.', 'Among the heroes of the Restoration are Gregorio Luperón, Santiago Rodríguez, Gaspar Polanco and José María Cabral.'], ej: '“Restore” means to get back: Dominicans got back their independence.' }
        ],
        quiz: [
          ['What was the annexation of 1861?', ['Joining the country to Spain', 'Haiti’s independence', 'An election'], 0],
          ['On what day did the War of Restoration begin?', ['February 27, 1844', 'August 16, 1863', 'March 19, 1844'], 1],
          ['In what year did the Spanish troops leave?', ['1865', '1844', '1900'], 0],
          ['Who is a hero of the Restoration?', ['Gregorio Luperón', 'Pedro Santana', 'Christopher Columbus'], 0]
        ]
      }
    ]
  },
  {
    id: 'spanish',
    nombre: 'Spanish',
    emoji: '💃',
    color: 10,
    desc: 'Greetings, numbers, colors, ser and estar, and the basic tenses.',
    unidades: [
      {
        id: 'saludos',
        titulo: 'Saludos: greetings',
        nivel: 'primaria',
        grado: 'Beginner level',
        paginas: [
          { t: '¡Hola!', d: '👋', p: ['In Spanish we greet people with “¡Hola!” (hello).', 'Depending on the time of day we say: “Buenos días” (good morning), “Buenas tardes” (good afternoon) and “Buenas noches” (good evening and good night).'], ej: '¡Hola, maestra! ¡Buenos días!' },
          { t: 'Introducing yourself', d: '🙋', p: ['To say your name: “Me llamo…” (my name is…) or “Soy…” (I am…).', 'To ask someone’s name: “¿Cómo te llamas?” (what is your name?). Notice the upside-down question mark at the beginning!'], ej: '— ¿Cómo te llamas?   — Me llamo Ana. ¡Mucho gusto! (Nice to meet you!)' },
          { t: 'Saying goodbye and being polite', d: '😊', p: ['To say goodbye: “Adiós” or “Hasta luego” (see you later).', 'Magic words: “por favor” (please), “gracias” (thank you) and “de nada” (you’re welcome).'], ej: '¡Gracias! — De nada. ¡Adiós!' }
        ],
        quiz: [
          ['How do you say “good morning” in Spanish?', ['Buenas noches', 'Buenos días', 'Adiós'], 1],
          ['What does “¿Cómo te llamas?” mean?', ['How old are you?', 'What is your name?', 'Where do you live?'], 1],
          ['How do you say “thank you”?', ['Por favor', 'Gracias', 'Perdón'], 1],
          ['What does “de nada” mean?', ['You’re welcome', 'Good night', 'Nothing to eat'], 0]
        ]
      },
      {
        id: 'numeros-colores',
        titulo: 'Números y colores',
        nivel: 'primaria',
        grado: 'Beginner level',
        paginas: [
          { t: 'Números 1–10', d: '🔢', p: ['uno (1), dos (2), tres (3), cuatro (4), cinco (5), seis (6), siete (7), ocho (8), nueve (9), diez (10).', 'To ask how many: “¿Cuántos?”'], ej: '¿Cuántas manzanas? — Tres manzanas. 🍎🍎🍎' },
          { t: 'Números 11–100', d: '💯', p: ['once (11), doce (12), trece (13)… veinte (20), treinta (30), cuarenta (40), cincuenta (50)… cien (100).', 'From 16 to 29 the numbers join into one word: dieciséis, veintiuno. From 31 on, we use “y” (and).'], ej: '21 = veintiuno · 45 = cuarenta y cinco · 99 = noventa y nueve' },
          { t: 'Colores', d: '🎨', p: ['rojo (red), azul (blue), amarillo (yellow), verde (green), anaranjado (orange), morado (purple), rosado (pink), negro (black), blanco (white), marrón (brown).', 'Careful! In Spanish the color goes AFTER the thing, and it can change its ending: -o for masculine words, -a for feminine ones.'], ej: 'un carro rojo (a red car) · una casa roja (a red house)' }
        ],
        quiz: [
          ['How do you say 8 in Spanish?', ['Ocho', 'Seis', 'Ochenta'], 0],
          ['What number is “quince”?', ['50', '15', '5'], 1],
          ['What color is “amarillo”?', ['Yellow', 'Green', 'Blue'], 0],
          ['How do you say “a black dog”?', ['un negro perro', 'un perro negro', 'perro un negro'], 1]
        ]
      },
      {
        id: 'ser-estar',
        titulo: 'Ser y estar: two ways to say “to be”',
        nivel: 'primaria',
        grado: 'Basic level',
        paginas: [
          { t: 'Two verbs for “to be”', d: '🪞', p: ['Spanish has two verbs that mean “to be”: ser and estar.', 'Ser: yo soy · tú eres · él/ella es · nosotros somos · ellos son. Estar: yo estoy · tú estás · él/ella está · nosotros estamos · ellos están.'], ej: 'Soy estudiante (I am a student) · Estoy feliz (I am happy)' },
          { t: 'When to use ser', d: '🧑', p: ['Use ser for what someone or something is: who they are, what they are like, where they are from and what they do.'], ej: 'Ella es alta (she is tall) · Somos de Santo Domingo (we are from Santo Domingo)' },
          { t: 'When to use estar', d: '😊📍', p: ['Use estar for how someone feels right now and for where something is.', 'A trick: “how you feel and where you are, always use estar”.'], ej: '¿Cómo estás? — Estoy bien. · El libro está en la mesa (the book is on the table).' }
        ],
        quiz: [
          ['Complete: “Ella ___ mi hermana” (she is my sister)', ['está', 'es', 'son'], 1],
          ['Complete: “Yo ___ cansado” (I am tired)', ['soy', 'estoy', 'eres'], 1],
          ['Which verb do you use for location?', ['Ser', 'Estar', 'Both'], 1],
          ['What does “somos” mean?', ['We are', 'They are', 'I am'], 0]
        ]
      },
      {
        id: 'presente',
        titulo: 'El presente: what I do',
        nivel: 'primaria',
        grado: 'Intermediate level',
        paginas: [
          { t: 'Three kinds of verbs', d: '🔤', p: ['In the dictionary, Spanish verbs end in -ar, -er or -ir: hablar (to speak), comer (to eat), vivir (to live).', 'To use them, we take off the ending and add a new one depending on who does the action.'], ej: 'habl-ar → habl-o (I speak) · com-er → com-o (I eat)' },
          { t: 'Verbs ending in -ar', d: '🗣️', p: ['yo hablo · tú hablas · él/ella habla · nosotros hablamos · ellos hablan.', 'In Spanish you can usually leave out the subject, because the ending already tells you who it is.'], ej: 'Hablo inglés y español. (I speak English and Spanish.)' },
          { t: 'Verbs ending in -er and -ir', d: '🍽️🏡', p: ['-er: como · comes · come · comemos · comen.', '-ir: vivo · vives · vive · vivimos · viven.'], ej: 'Nosotros comemos arroz. · Ellos viven en Miami.' }
        ],
        quiz: [
          ['Complete: “Yo ___ español” (I speak Spanish)', ['hablo', 'habla', 'hablas'], 0],
          ['What does “comemos” mean?', ['We eat', 'They eat', 'I eat'], 0],
          ['Complete: “Ellos ___ en Texas” (they live in Texas)', ['vive', 'viven', 'vivo'], 1],
          ['Which ending does “vivir” have?', ['-ar', '-er', '-ir'], 2]
        ]
      },
      {
        id: 'genero',
        titulo: 'El, la, los, las: nouns and gender',
        nivel: 'secundaria',
        grado: 'Intermediate level',
        paginas: [
          { t: 'Masculine and feminine', d: '👦👧', p: ['In Spanish every noun is masculine or feminine, even things.', 'Many masculine nouns end in -o and many feminine nouns end in -a.'], ej: 'el libro (the book) · la mesa (the table) · el perro · la perra' },
          { t: 'Four ways to say “the”', d: '🔢', p: ['el (masculine, one) · la (feminine, one) · los (masculine, many) · las (feminine, many).', '“A” is un (masculine) or una (feminine).'], ej: 'el gato → los gatos · la flor → las flores · un amigo · una amiga' },
          { t: 'Making plurals', d: '➕', p: ['If a word ends in a vowel, add -s. If it ends in a consonant, add -es.', 'Adjectives change too: they match the noun in gender and number.'], ej: 'casa → casas · ciudad → ciudades · los perros blancos · las casas blancas' }
        ],
        quiz: [
          ['Which article goes with “mesa”?', ['el', 'la', 'los'], 1],
          ['What is the plural of “flor”?', ['flors', 'flores', 'floras'], 1],
          ['How do you say “the cats”?', ['las gatos', 'los gatos', 'el gatos'], 1],
          ['Which one is correct?', ['la casa blanco', 'la casa blanca', 'el casa blanca'], 1]
        ]
      },
      {
        id: 'pasado',
        titulo: 'El pasado: what happened',
        nivel: 'secundaria',
        grado: 'Intermediate level',
        paginas: [
          { t: 'Talking about the past', d: '⏪', p: ['To talk about finished actions we use the preterite: ayer (yesterday), la semana pasada (last week), en 2020.', '-ar verbs: hablé · hablaste · habló · hablamos · hablaron.'], ej: 'Ayer hablé con mi abuela. (Yesterday I talked with my grandma.)' },
          { t: '-er and -ir verbs', d: '🍽️', p: ['-er and -ir verbs share the same endings in the preterite.', 'comí · comiste · comió · comimos · comieron   ·   viví · viviste · vivió · vivimos · vivieron'], ej: 'Comimos pescado en la playa. (We ate fish at the beach.)' },
          { t: 'Irregular verbs', d: '🧩', p: ['Some very common verbs are irregular and must be learned by heart.', 'ir (to go) → fui · fuiste · fue · fuimos · fueron   ·   tener (to have) → tuve · tuviste · tuvo'], ej: 'Ayer fuimos al parque. (Yesterday we went to the park.)' }
        ],
        quiz: [
          ['Complete: “Ayer yo ___ con Ana” (I talked)', ['hablo', 'hablé', 'hablaré'], 1],
          ['What does “comimos” mean?', ['We ate', 'We eat', 'We will eat'], 0],
          ['What is “I went” in Spanish?', ['Voy', 'Fui', 'Iré'], 1],
          ['Which word tells you the action is in the past?', ['Mañana', 'Ayer', 'Ahora'], 1]
        ]
      }
    ]
  }
);
