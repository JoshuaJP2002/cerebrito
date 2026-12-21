/* =========================================================
   Cerebrito — Stories in English
   Same stories as historias.js (same ids, pictures and covers), told in English.
   Only downloaded when the page is in English (cuentos.js loads it).
   Format: {word} or {form|lemma} marks a "new word" that opens in the English dictionary.
   Each story: titulo, autor, resumen, paginas (one text per page, same order as Spanish),
   moraleja, preguntas: [question, [options], index of the right answer].
   ========================================================= */
window.HISTORIAS_EN = {
  'liebre-tortuga': {
    titulo: 'The Hare and the Tortoise',
    autor: 'Aesop’s fable',
    resumen: 'A very fast hare makes fun of a slow tortoise… until they have a race.',
    paginas: [
      'In a green meadow lived a hare who ran faster than the wind. He loved to show off: “Nobody in the forest is as fast as me!”',
      'One day he saw a tortoise walking by, slowly, step by step. The hare laughed so hard that his ears wiggled.',
      '“I challenge you to a race,” said the tortoise calmly. The animals could not believe it. A tortoise against a hare?',
      'The owl marked the start and the finish line. One, two, three! The hare shot off and in a moment left the tortoise far behind.',
      '“I have plenty of time,” thought the hare, and he lay down in the shade of a tree. Without noticing, he fell asleep.',
      'Meanwhile, the tortoise kept walking without stopping. Step by step, with {patience}, she passed the sleeping hare.',
      'When the hare woke up, he ran as fast as he could… but it was too late. The tortoise had already crossed the finish line! All the animals cheered.'
    ],
    moraleja: '{Perseverance} is worth more than speed. We should never make fun of anyone.',
    preguntas: [
      ['Why did the hare lose?', ['Because he fell asleep', 'Because he fell down', 'Because he got lost'], 0],
      ['How did the tortoise walk?', ['Jumping', 'Step by step, without stopping', 'Very fast'], 1],
      ['Who marked the start?', ['The fox', 'The tortoise', 'The owl'], 2]
    ]
  },
  'leon-raton': {
    titulo: 'The Lion and the Mouse',
    autor: 'Aesop’s fable',
    resumen: 'A little mouse promises to help the king of the jungle. Can someone so small help someone so big?',
    paginas: [
      'A big lion was taking a nap in the sun. A little mouse passing by climbed up his back by accident and woke him up.',
      'Swish! The lion caught the mouse with his huge paw. “How dare you wake me up?” he roared.',
      '“Please, let me go,” said the mouse, trembling. “Someday I will be able to help you.”',
      'The lion laughed. How could something so tiny ever help him? But he thought it was funny, so he let the mouse go.',
      'Days later, the lion fell into a hunters’ net. He roared and roared, but the more he moved, the more tangled he got.',
      'The mouse heard the roars and ran to help. With his small, strong teeth he began to {gnaw} the ropes, one by one.',
      'The lion was free! “Thank you, friend,” he said. “Now I know that nobody is too small to help.”'
    ],
    moraleja: 'Be {kind} to everyone: even the smallest one can be a great friend.',
    preguntas: [
      ['What woke the lion up?', ['A loud noise', 'A little mouse', 'The rain'], 1],
      ['How did the mouse help the lion?', ['He called other lions', 'He chewed the ropes of the net', 'He brought him food'], 1],
      ['What did the lion learn?', ['That mice are bad', 'That nobody is too small to help', 'That he should sleep more'], 1]
    ]
  },
  'cigarra-hormiga': {
    titulo: 'The Grasshopper and the Ant',
    autor: 'Aesop’s fable',
    resumen: 'All summer long the grasshopper sings while the ant works. What will happen when winter comes?',
    paginas: [
      'It was summer. A grasshopper spent her days singing on a leaf: “What lovely warm weather! Time to sing and rest!”',
      'An ant walked by carrying grains of wheat, one after another, to her home under the ground.',
      '“Why do you work so much?” teased the grasshopper. “Come and sing with me!” “I am saving food for the winter,” answered the ant.',
      'Summer ended and fall arrived. The leaves fell and a cold wind began to blow.',
      'When winter came, snow covered everything. The grasshopper had nothing to eat and she was very cold.',
      'She knocked on the ant’s door. “I’m hungry,” she said in a tiny voice. “Can you help me?”',
      'The ant gave her a plate of food and a warm corner. “When summer comes, I’ll teach you how to save,” she said. And the grasshopper promised to {save} and to work.'
    ],
    moraleja: 'There is a time to play and a time to work. Planning ahead helps us on hard days.',
    preguntas: [
      ['What did the grasshopper do in summer?', ['She worked', 'She sang and rested', 'She slept under the ground'], 1],
      ['What did the ant save?', ['Toys', 'Grains of wheat', 'Dry leaves'], 1],
      ['What did the ant do when the grasshopper came?', ['She helped her', 'She closed the door', 'She went to sleep'], 0]
    ]
  },
  'tres-cerditos': {
    titulo: 'The Three Little Pigs',
    autor: 'Folk tale',
    resumen: 'Three brothers build their houses: one of straw, one of wood and one of bricks. Then the wolf arrives…',
    paginas: [
      'Once upon a time there were three little pig brothers who each decided to build a house of their own.',
      'The youngest was in a hurry to play, so he built his house out of straw in no time.',
      'The middle one built his house out of wood. It took a little longer, but he also finished quickly so he could go and play.',
      'The oldest worked for days, laying {brick} after brick. His brothers laughed: “You’re so slow!”',
      'One day the wolf came. He huffed and puffed at the straw house, and the wind blew it away! The little pig ran to his brother’s house.',
      'The wolf huffed and puffed at the wooden house, and it fell down too! The two little pigs ran to the brick house.',
      'The wolf blew so hard that his face turned red… but the brick house did not move one bit.',
      'Tired and out of breath, the wolf ran off into the forest and never came back. The three brothers celebrated together.',
      'From that day on, the three little pigs lived in {strong} brick houses, and they learned that good work is worth it.'
    ],
    moraleja: 'What is done with {effort} and care lasts much longer.',
    preguntas: [
      ['What did the youngest pig build his house with?', ['Bricks', 'Straw', 'Wood'], 1],
      ['Which house could the wolf not knock down?', ['The brick house', 'The wooden house', 'The straw house'], 0],
      ['What did the pigs learn?', ['That playing is the only thing that matters', 'That good work is worth it', 'That the wolf was their friend'], 1]
    ]
  },
  'caperucita': {
    titulo: 'Little Red Riding Hood',
    autor: 'Tale by Perrault and the Brothers Grimm',
    resumen: 'A girl takes a basket to her grandmother through the forest, but she must not talk to strangers.',
    paginas: [
      'There was a girl who always wore a red cape with a hood. That is why everyone called her Little Red Riding Hood.',
      'One day her mother said: “Take this basket of bread and fruit to Grandma, who is sick. Stay on the path and don’t talk to strangers.”',
      'Little Red Riding Hood went into the forest. There were flowers of every color and butterflies everywhere. How beautiful it was!',
      'Suddenly a very polite wolf appeared. “Where are you going, little girl?” he asked in a sweet voice. And she forgot the advice and told him everything.',
      'The wolf, who was very {clever}, took a shortcut and got to Grandma’s house first. He locked her in the closet and put on her nightcap.',
      '“Grandma, what big eyes you have!” “All the better to see you with.” “And what big teeth you have!” “All the better to eat you with!”',
      'Just then a woodcutter who was passing by came in. When the wolf saw him, he jumped out of the window and ran away forever.',
      'They took Grandma out of the closet, safe and sound. The three of them ate bread and fruit, and Little Red Riding Hood promised to always listen to her mother’s advice.'
    ],
    moraleja: 'We should be {careful}: don’t talk to strangers, and listen to the advice of the people who take care of us.',
    preguntas: [
      ['What was in Little Red Riding Hood’s basket?', ['Toys', 'Bread and fruit', 'Flowers'], 1],
      ['What advice did she forget?', ['Don’t talk to strangers', 'Take an umbrella', 'Come back early'], 0],
      ['Who helped at the end?', ['A woodcutter', 'A police officer', 'A bear'], 0]
    ]
  },
  'patito-feo': {
    titulo: 'The Ugly Duckling',
    autor: 'Tale by Hans Christian Andersen',
    resumen: 'A duckling who looks different from his brothers and sisters searches for his place in the world. In the end he discovers who he really is.',
    paginas: [
      'On a farm, a mother duck was looking after her eggs. One by one, the ducklings hatched: small and yellow.',
      'But the last egg was bigger. Out came a gray duckling, big and clumsy. “He’s so ugly!” said the others.',
      'The other animals made fun of him. The hens pecked him and the ducks would not play with him. The duckling felt very sad.',
      'One morning he decided to leave the farm. He walked through fields and marshes looking for a place where he would be loved.',
      'Winter came, long and cold. The duckling took shelter among the reeds by the lake, alone and hungry, waiting for spring.',
      'When spring finally came, he saw some white, graceful birds swimming on the lake. “How beautiful they are!” he thought.',
      'He came closer, afraid, and looked at his reflection in the water. He couldn’t believe it! He was no longer a gray duckling: he was an {elegant} swan.',
      'The other swans welcomed him warmly. At last he had found his family, and he was happy being who he was.'
    ],
    moraleja: 'Don’t judge anyone by how they look. Everyone grows in their own time, and we all deserve {respect}.',
    preguntas: [
      ['Why did they make fun of the duckling?', ['Because he was different', 'Because he sang badly', 'Because he was small'], 0],
      ['Where did he spend the winter?', ['On the farm', 'Among the reeds by the lake', 'In a house'], 1],
      ['What did the duckling turn into?', ['A yellow duck', 'A hen', 'A swan'], 2]
    ]
  },
  'musicos-bremen': {
    titulo: 'The Town Musicians of Bremen',
    autor: 'Tale by the Brothers Grimm',
    resumen: 'Four animals that nobody wants anymore get together to form a band. And they go on a great adventure!',
    paginas: [
      'A donkey had worked all his life carrying sacks. Now he was old and his owner didn’t want him. “I’ll go to the city of Bremen and become a musician,” he decided.',
      'On the way he met a tired dog. “My owner says I’m no good for hunting anymore,” he said. “Come with me! You can play the drum,” said the donkey.',
      'Further on they met a cat who was sad because she didn’t catch mice anymore. “Join the band! You sing so beautifully at night.”',
      'Then they saw a rooster crowing with all his might. “What a powerful voice! Come with us.” And so they became four {companions|companion}.',
      'When night fell, they saw a little house with a light on in the forest. Through the window they saw some robbers eating a huge feast.',
      'They had an idea: the dog climbed onto the donkey, the cat onto the dog and the rooster on top of them all. And they all sang at the same time!',
      'Braying, barking, meowing and cock-a-doodle-dooing sounded so loud that the robbers thought it was a monster and ran away in fright.',
      'The four friends stayed to live in the little house. They never made it to Bremen, but every night they gave a concert together and were very happy.'
    ],
    moraleja: 'We all have something valuable to offer. Together, as a {team}, we can do amazing things.',
    preguntas: [
      ['Which city did they want to go to?', ['Bremen', 'Madrid', 'Paris'], 0],
      ['How did they scare the robbers?', ['With fire', 'By all singing together very loudly', 'By calling the police'], 1],
      ['Who was the first to decide to be a musician?', ['The rooster', 'The donkey', 'The cat'], 1]
    ]
  },
  'traje-emperador': {
    titulo: 'The Emperor’s New Clothes',
    autor: 'Tale by Hans Christian Andersen',
    resumen: 'Two swindlers promise a cloth that only clever people can see. Nobody dares to tell the truth… except a child.',
    paginas: [
      'Long ago there lived an emperor who cared more about his clothes than about his kingdom. He had a different outfit for every hour of the day.',
      'One day two men arrived who said they were weavers. “We weave the finest cloth in the world,” they announced. “It has something special: foolish people cannot see it.”',
      'The emperor, delighted, gave them gold and silk. The weavers sat in front of an empty loom and pretended to work day and night. They were {swindlers|swindler}.',
      'The emperor sent his minister to check the cloth. The minister saw nothing, but he thought: “If I say I can’t see it, they’ll think I’m foolish.” So he praised it a lot.',
      'When the outfit was “ready,” the emperor couldn’t see anything either. But out of {pride}, he said it was the most beautiful one he had ever seen.',
      'A great parade was held through the city. All the people shouted: “What a magnificent outfit!” Nobody wanted to look foolish.',
      'Then a child in the crowd said out loud: “But the emperor isn’t wearing anything at all!”',
      'People began to whisper and then to laugh. The emperor realized the child was right, and he learned a lesson he never forgot.'
    ],
    moraleja: 'Telling the truth takes courage. We should be {honest}, even when others are not.',
    preguntas: [
      ['What did the weavers say about their cloth?', ['That foolish people couldn’t see it', 'That it glowed at night', 'That it was the cheapest'], 0],
      ['Why did nobody tell the truth?', ['Because they didn’t want to look foolish', 'Because they were sleepy', 'Because they weren’t looking'], 0],
      ['Who told the truth?', ['The minister', 'A child', 'The emperor'], 1]
    ]
  },
  'cerebrito-palabra-perdida': {
    titulo: 'Cerebrito and the Lost Word',
    autor: 'An original Cerebrito story',
    resumen: 'A word escapes from the dictionary and Cerebrito goes looking for it all over the city.',
    paginas: [
      'Every morning, Cerebrito opened his big dictionary and said hello to the words. “Good morning, butterfly! Good morning, rainbow!”',
      'But that morning something was wrong: on the page for the letter J there was a hole. The word “joy” had escaped!',
      'Cerebrito took his magnifying glass and went to look for it. “Without joy, people won’t be able to say how they feel,” he thought, worried.',
      'At school he found a sad girl. “I want to tell my grandma how I feel today, but I can’t find the word,” she told him.',
      'Cerebrito followed the clues: laughter in the park, a red balloon, a dog wagging its tail. The word had to be close!',
      'At last he found it at a birthday party, dancing among the children. “Joy! Why did you leave?” “I wanted to see where I really live,” it answered.',
      'Cerebrito smiled. “You live in books, but you also live in people. Come back with me, so everyone can find you when they look for you.”',
      'That afternoon, the girl called her grandma: “Grandma, today I feel so much joy!” And in the dictionary, the word shone brighter than ever.'
    ],
    moraleja: 'Words help us {express} what we feel. The more words we know, the better we understand each other!',
    preguntas: [
      ['Which word escaped from the dictionary?', ['Sadness', 'Joy', 'Butterfly'], 1],
      ['Where did Cerebrito find it?', ['At a birthday party', 'In the sea', 'In the library'], 0],
      ['Why did the girl need the word?', ['For a test', 'To tell her grandma how she felt', 'To sing'], 1]
    ]
  },
  'cocuyo-valiente': {
    titulo: 'The Firefly Who Was Afraid of the Night',
    autor: 'An original Cerebrito story',
    resumen: 'A little Dominican firefly is afraid of the dark… but he discovers that he carries a light inside.',
    paginas: [
      'In a garden in Santo Domingo, under a flamboyant tree full of red flowers, lived Lucecito, a very small firefly.',
      'When the sun went down, all the fireflies came out to fly. But Lucecito hid under a leaf. He was afraid of the night!',
      '“Why don’t you come out?” asked an owl. “Because the night is very dark and I can’t see anything,” answered Lucecito, trembling.',
      'The owl smiled. “Look at your little tummy. Fireflies carry a light inside. You just have to be {brave} and turn it on.”',
      'Lucecito took a deep breath, closed his eyes and thought of something nice: the smell of mangoes, his mom’s laugh… and his tummy began to glow!',
      'He flew slowly and discovered that the night wasn’t so dark after all. There were stars, the moon and hundreds of fireflies dancing like Christmas lights.',
      'Since that night, Lucecito flies happily over the flamboyant tree. And when he sees another firefly who is scared, he says: “You carry a light inside too.”'
    ],
    moraleja: 'Everyone is afraid sometimes. Being brave means trying even when we are afraid.',
    preguntas: [
      ['What was Lucecito afraid of?', ['Water', 'The night', 'Birds'], 1],
      ['Who helped him?', ['An owl', 'A turtle', 'His brother'], 0],
      ['What tree did he live in?', ['A mango tree', 'A flamboyant tree', 'A palm tree'], 1]
    ]
  },
  'tortuga-samana': {
    titulo: 'Marina and the Turtles of Samaná',
    autor: 'An original Cerebrito story',
    resumen: 'On vacation at the beach, Marina discovers a sea turtle nest and decides to protect it.',
    paginas: [
      'During summer vacation, Marina traveled with her family to Samaná. The sea was so blue it looked painted with poster paint.',
      'Early one morning she was walking along the shore when she saw some strange tracks in the sand: two long lines coming out of the sea.',
      'Following the tracks, she found Don Ramón, a {biologist} who looked after the beach. “These are the tracks of a sea turtle,” he explained. “She came at night to lay her eggs.”',
      'Don Ramón showed her the nest: more than a hundred eggs hidden under the sand. “Sea turtles are in danger of {extinction},” he said. “Trash, lights and people stepping on nests hurt them a lot.”',
      'Marina decided to help. She made signs with drawings that said “Careful, turtle nest!” and, with her brother’s help, put them around the nest.',
      'She also got other kids on the beach together to pick up plastic. In just one afternoon they filled twelve trash bags.',
      'Weeks later, Don Ramón called her: “They’re hatching!” That night, with their flashlights off, they watched dozens of baby turtles race toward the sea.',
      'Marina watched them until the last one disappeared into the waves. “Someday they’ll come back to this beach to lay their eggs,” said Don Ramón. “And it will be thanks to you.”'
    ],
    moraleja: 'Taking care of {nature} is everyone’s job. Even small actions can save lives.',
    preguntas: [
      ['What did Marina find in the sand?', ['A giant shell', 'The tracks of a sea turtle', 'A treasure'], 1],
      ['Why did they watch the turtles hatch with their flashlights off?', ['So the light wouldn’t scare or confuse them', 'Because they had no batteries', 'To sleep better'], 0],
      ['What did the kids do to help?', ['Pick up plastic and put up signs', 'Take the eggs home', 'Swim with the turtles'], 0]
    ]
  },
  'pastorcito-mentiroso': {
    titulo: 'The Boy Who Cried Wolf',
    autor: 'Aesop’s fable',
    resumen: 'A bored shepherd boy shouts that the wolf is coming just for fun. What will happen the day it is true?',
    paginas: [
      'High up on a mountain, a shepherd boy looked after his village’s sheep. The days were long and quiet… too quiet.',
      'One day, very bored, he had an idea: “Help! The wolf is coming!” he shouted as loud as he could.',
      'The village people dropped what they were doing and ran up with sticks and brooms. But there was no wolf at the top. The boy laughed and laughed.',
      'The next week he played the same {prank}. Again everyone ran up, and again he laughed at them. The neighbors went back down very angry.',
      'One afternoon, a real wolf came out of the forest. “Help! The wolf is coming! This time it’s true!” shouted the frightened boy.',
      'But in the village nobody moved. “It’s another one of his lies,” they said. “We don’t believe him anymore.”',
      'The wolf scared the sheep and took one away. From that day on, the boy always told the truth so that people would {trust} him again.'
    ],
    moraleja: 'People who lie lose the {trust} of others, even when they later tell the truth.',
    preguntas: [
      ['What did the boy shout for fun?', ['The wolf is coming!', 'A sheep escaped!', 'It’s raining!'], 0],
      ['Why didn’t anyone come the last time?', ['Because they were asleep', 'Because they didn’t believe him anymore', 'Because they didn’t hear him'], 1],
      ['What did the boy learn?', ['To run faster', 'To always tell the truth', 'To take care of wolves'], 1]
    ]
  },
  'zorra-uvas': {
    titulo: 'The Fox and the Grapes',
    autor: 'Aesop’s fable',
    resumen: 'A hungry fox finds some delicious grapes… but they are very, very high up.',
    paginas: [
      'It was a very hot day. A fox was walking through the field with her tummy rumbling: grrr, grrr! She was very hungry.',
      'Suddenly she saw a vine with bunches of purple grapes, plump and shiny. “What luck!” she said, licking her lips.',
      'But the grapes hung very high. The fox jumped… and didn’t reach them. She jumped even higher… and still nothing.',
      'She jumped and jumped until she was out of breath. She tried standing on a rock, stretching on tiptoe… but nothing worked.',
      'In the end she sat down, tired and {frustrated}. She looked at the grapes one last time and stuck her nose in the air.',
      '“Bah, they’re surely green and sour. I don’t like green grapes,” she said, and walked away as if she didn’t care.',
      'A little bird who had seen everything giggled quietly. He knew the grapes were ripe and very sweet.'
    ],
    moraleja: 'Sometimes we say we didn’t want something just because we couldn’t get it. It’s better to {accept} that something was hard for us.',
    preguntas: [
      ['Why couldn’t the fox reach the grapes?', ['Because they were very high', 'Because they belonged to another animal', 'Because she was asleep'], 0],
      ['What did the fox say at the end?', ['That the grapes were green and sour', 'That she would come back tomorrow', 'That she would ask for help'], 0],
      ['What were the grapes really like?', ['Rotten', 'Ripe and sweet', 'Painted'], 1]
    ]
  },
  'gallinita-roja': {
    titulo: 'The Little Red Hen',
    autor: 'Folk tale',
    resumen: 'The little hen finds some grains of wheat and asks for help to plant them. Who will help her?',
    paginas: [
      'A little red hen lived on a farm with a cat, a dog and a duck. One day, pecking at the ground, she found some grains of wheat.',
      '“Who will help me plant this wheat?” she asked. “Not I,” said the cat. “Not I,” said the dog. “Not I,” said the duck.',
      '“Then I’ll plant it myself,” said the little hen. And so she did. She watered it every day until it grew tall and golden.',
      '“Who will help me {harvest} the wheat?” “Not I, not I, not I,” answered the three, lying in the sun. And the little hen harvested it by herself.',
      '“Who will help me take the wheat to the mill to make flour?” “Not I, not I, not I.” And the little hen went to the mill alone.',
      'With the flour she kneaded some bread and baked it. The smell of warm bread filled the whole farm.',
      '“Who will help me eat this bread?” “Me! Me! Me!” shouted the cat, the dog and the duck, running toward her.',
      '“Whoever didn’t help make it won’t eat it,” said the little hen. And she ate it with her chicks. From that day on, the three friends learned to {cooperate}.'
    ],
    moraleja: 'Those who work hard enjoy the results. Helping others is also helping yourself!',
    preguntas: [
      ['What did the little hen find?', ['Grains of wheat', 'A golden egg', 'A flower'], 0],
      ['Who helped her plant it?', ['The cat', 'Nobody', 'The duck'], 1],
      ['What did she make with the flour?', ['A cake', 'Bread', 'Cookies'], 1]
    ]
  },
  'ricitos-oro': {
    titulo: 'Goldilocks and the Three Bears',
    autor: 'Folk tale',
    resumen: 'A curious girl goes into a little house in the forest. She tries the soup, the chairs and the beds… but it’s the home of three bears!',
    paginas: [
      'In a little house in the forest lived three bears: Papa Bear, who was big; Mama Bear, who was medium-sized; and Baby Bear, who was tiny.',
      'One morning they made soup, but it was too hot. “Let’s go for a walk while it cools down,” said Mama Bear.',
      'Meanwhile, a girl with curly golden hair, whom everyone called Goldilocks, found the little house. The door was open and, very {curious}, she went in.',
      'She tried the big bowl of soup: too hot! The medium one: too cold! The small one: just right! And she ate it all up.',
      'Then she sat on the chairs. The big one was too hard, the medium one too soft and the small one just right… until, crack!, it broke.',
      'She went upstairs to the beds. The big one was too high, the medium one too low, and in the tiny one she got comfortable and fell asleep.',
      'The bears came back. “Someone has been eating my soup!” said Papa Bear. “Someone ate all of mine!” cried Baby Bear. And they went up the stairs.',
      '“Someone is in my bed!” shouted Baby Bear. Goldilocks woke up, saw the three bears and jumped out of the window, running all the way home.',
      'The next day she came back with her mother to say sorry and to bring Baby Bear a new chair. Since then, she always knocks before going in.'
    ],
    moraleja: 'We should {respect} other people’s things and ask for permission before using them.',
    preguntas: [
      ['Which soup did Goldilocks eat?', ['The big one', 'The medium one', 'The small one'], 2],
      ['What happened to the small chair?', ['It broke', 'It got lost', 'They painted it'], 0],
      ['What did Goldilocks do the next day?', ['She ate soup again', 'She said sorry and brought a new chair', 'She moved to the forest'], 1]
    ]
  },
  'ratita-presumida': {
    titulo: 'The Vain Little Mouse',
    autor: 'Folk tale',
    resumen: 'A little mouse finds a coin, puts on a lovely ribbon and many want to marry her. Whom will she choose?',
    paginas: [
      'A very tidy little mouse was sweeping her doorstep when she found a shiny coin. “What should I buy?” she wondered.',
      'She didn’t want candy because it hurt her teeth. In the end she bought a red ribbon, tied it on her tail and sat on the balcony. She was very {vain}!',
      'A rooster came by: “Little mouse, little mouse, how pretty you are. Will you marry me?” “And what will you do at night?” “Cock-a-doodle-doo!” “Oh no, you’ll wake me up!”',
      'A dog came by: “Will you marry me?” “And what will you do at night?” “Woof, woof!” “Oh no, you’ll scare me!”',
      'A pig came by: “Will you marry me?” “And what will you do at night?” “Oink, oink!” “Oh no, you won’t let me sleep!”',
      'Then an elegant cat came by and spoke softly: “Will you marry me?” “And what will you do at night?” “Meow, meow…” he said in a sweet voice. “Yes, you!”',
      'But that cat only wanted to eat her. He invited her to dinner and, when she wasn’t looking, he opened his mouth to catch her!',
      'Luckily, the little mouse next door, who had always loved her, came running, pulled the tablecloth and got her out of there just in time.',
      'The little mouse learned that what matters is not a pretty voice or fancy clothes, but having a good heart. And she became the little mouse’s best friend.'
    ],
    moraleja: 'Don’t be fooled by appearances: what matters is what’s in someone’s heart.',
    preguntas: [
      ['What did the little mouse buy with the coin?', ['Candy', 'A red ribbon', 'A hat'], 1],
      ['Why did she choose the cat?', ['Because he was rich', 'Because he had a sweet voice', 'Because he cooked well'], 1],
      ['Who saved her?', ['The dog', 'The little mouse next door', 'The rooster'], 1]
    ]
  },
  'gato-botas': {
    titulo: 'Puss in Boots',
    autor: 'Tale by Charles Perrault',
    resumen: 'A young man inherits only a cat… but this is no ordinary cat: with a pair of boots and a lot of cleverness, he will change his luck.',
    paginas: [
      'A miller left his three sons everything he had: to the oldest, the mill; to the middle one, a donkey; and to the youngest, only a cat.',
      '“What will I do with a cat?” the young man complained. “Don’t worry, master,” answered the cat. “Give me a pair of boots and a sack, and you’ll see.”',
      'With his new boots, the cat caught a rabbit and took it to the king. “It’s a gift from my lord, the Marquis of Carabas,” he said with a bow. He had made up the name.',
      'One day he learned that the king and the princess would ride by the river. “Get into the water,” he told his master. Then he shouted: “Help! Someone stole the Marquis’s clothes!”',
      'The king had fine clothes brought for the young man, who looked like a real prince. The princess invited him into the carriage.',
      'The cat ran to the castle of an ogre who could turn into any animal. “I bet you can’t turn into something as small as a mouse,” the cat dared him.',
      'The proud ogre turned into a mouse… and the cat, swish!, chased him out of the castle forever. He used his {wit} instead of strength.',
      '“Welcome to the castle of the Marquis of Carabas,” said the cat when the carriage arrived. The young man and the princess became great friends, and the cat lived like a lord.'
    ],
    moraleja: '{Wit} and confidence can open many doors. But remember: it’s best to achieve things honestly.',
    preguntas: [
      ['What did the youngest son inherit?', ['A mill', 'A donkey', 'A cat'], 2],
      ['What did the cat ask his master for?', ['Food and milk', 'A pair of boots and a sack', 'A castle'], 1],
      ['How did the cat defeat the ogre?', ['With a sword', 'By daring him to turn into a mouse', 'By calling the king'], 1]
    ]
  },
  'habichuelas-magicas': {
    titulo: 'Jack and the Magic Beans',
    autor: 'Folk tale',
    resumen: 'Jack trades his cow for some beans that grow all the way up to the clouds. Up there lives a giant…',
    paginas: [
      'Jack lived with his mother in a very poor little house. All they had was a cow, and one day his mother asked him to take it to the market and sell it.',
      'On the way, an old man offered him five beans in exchange for the cow. “They’re magic,” he promised. And Jack said yes.',
      '“You traded the cow for a handful of beans?” shouted his mother, and she threw them out of the window. That night Jack went to bed sad.',
      'The next morning, surprise! A giant plant had grown overnight and reached above the clouds. Jack, very {brave}, began to climb.',
      'At the top he found an enormous castle. Inside lived a grumpy giant who had a hen that laid golden eggs and a harp that sang by itself.',
      '“Fee, fi, fo, fum!” thundered the giant, sniffing the air. Jack hid in a cupboard until the giant fell asleep, snoring like thunder.',
      'The harp told him that the giant had taken it from the people of the valley, just like the hen. Jack took them both to give them back, and climbed down the plant as fast as he could.',
      'The giant woke up and followed him. When Jack got to the bottom, he chopped the plant down with an axe, and the giant stayed up there, never able to come down again.',
      'Jack returned the harp to the musicians of the valley, and with the golden eggs he helped his mother and his neighbors. They were never hungry again.'
    ],
    moraleja: 'Courage and {generosity} can change the lives of many people, not just our own.',
    preguntas: [
      ['What did Jack trade the cow for?', ['A horse', 'Five magic beans', 'Money'], 1],
      ['What did the giant’s hen lay?', ['Golden eggs', 'Colored eggs', 'Giant eggs'], 0],
      ['How did Jack get away from the giant?', ['He locked him up', 'He chopped the plant down', 'He hid forever'], 1]
    ]
  },
  'flautista-hamelin': {
    titulo: 'The Pied Piper of Hamelin',
    autor: 'Legend told by the Brothers Grimm',
    resumen: 'A town overrun by rats hires a mysterious musician. But when it’s time to pay, the mayor doesn’t keep his word.',
    paginas: [
      'Many centuries ago, the town of Hamelin suffered a terrible {plague}: thousands of rats ran through the streets, the kitchens and even the beds.',
      'The mayor didn’t know what to do. They tried cats, traps and poisons, but the rats kept multiplying.',
      'One day a man dressed in bright colors arrived with a pipe. “I can rid you of the rats,” he said, “for one thousand gold coins.” “It’s a deal!” answered the mayor.',
      'The piper began to play a strange tune. One by one, the rats came out of their hiding places and followed him, as if hypnotized, to the river, where the current carried them away.',
      'But when the piper asked for his payment, the mayor laughed. “A thousand coins for playing a pipe? I’ll give you fifty.” The piper looked at him in silence and left.',
      'The next day he came back and played again, but a different tune. This time it was the town’s children who followed him, dancing, to a faraway meadow in the mountains.',
      'The desperate parents blamed the mayor. Ashamed, the mayor climbed the mountain with the thousand coins and apologized in front of everyone.',
      'The piper accepted the payment and played one last tune: the children came home happy. Since then, no one in Hamelin forgets that you must keep your word.'
    ],
    moraleja: 'We must keep our {promises|promise}. Breaking a deal has consequences for everyone.',
    preguntas: [
      ['What problem did Hamelin have?', ['A drought', 'A plague of rats', 'A dragon'], 1],
      ['What did the mayor do wrong?', ['He didn’t pay what he had promised', 'He lost the pipe', 'He threw out the cats'], 0],
      ['How was everything solved in the end?', ['The mayor paid and apologized', 'More rats came', 'The piper kept the children'], 0]
    ]
  },
  'robot-chistes': {
    titulo: 'The Robot Who Didn’t Get Jokes',
    autor: 'An original Cerebrito story',
    resumen: 'Byte is a robot who knows everything… except why people laugh. A girl who loves coding decides to teach him.',
    paginas: [
      'At a school in Santiago there was a robot named Byte. He knew every capital city in the world, solved super long divisions and spoke five languages.',
      'But there was one thing Byte didn’t understand: jokes. When the children laughed, he said: “Error 404: funny not found.”',
      'Valeria, a girl who loved to code, decided to help him. “A joke is like an {algorithm},” she explained. “It has steps, but the last step surprises you.”',
      'She taught him one: “What did the ocean say to the beach?” “Processing…” “Nothing, it just waved!” Byte froze. “But oceans do not have hands,” he answered, confused.',
      'Valeria explained that “wave” has two meanings: the waves of the ocean and waving hello with your hand. Byte’s lights blinked. “One word with two meanings! How {clever}!”',
      'From that day on, Byte studied words with several meanings in the dictionary: bat, bark, bank, letter… He made a list with thousands of them.',
      'At the end-of-year show, Byte went up on stage: “Why was the math book sad? Because it had too many problems!” The whole room burst out laughing.',
      'Byte looked at Valeria and wrote on his screen: “I learned that laughing together is also a way of understanding each other.” And for the first time, his laugh sounded like a song: beep, beep, ha, ha!'
    ],
    moraleja: 'Learning new things is hard, but with {patience} and a good friend you can understand anything.',
    preguntas: [
      ['What didn’t Byte understand?', ['Math', 'Jokes', 'Languages'], 1],
      ['Why was the ocean joke funny?', ['Because “wave” has two meanings', 'Because oceans can talk', 'Because it was very long'], 0],
      ['Who helped Byte?', ['The principal', 'Valeria, a girl who loves to code', 'Another robot'], 1]
    ]
  },
  'coco-loro': {
    titulo: 'Coco, the Parrot Who Spoke Two Languages',
    autor: 'An original Cerebrito story',
    resumen: 'Coco, a Dominican parrot, learns English and helps a lost family of tourists in the Colonial Zone.',
    paginas: [
      'Coco was a green parrot who lived in a patio in the Colonial Zone of Santo Domingo. He repeated everything he heard, in Spanish: “¡Buenos días! ¡Qué calor! ¡A comer!”',
      'Every afternoon, the lady of the house watched English lessons on TV. And Coco, paying close attention, learned too: “Hello! Good morning! Thank you!”',
      'One day, a family of tourists stopped in front of the patio. They were holding their map upside down and looked very lost. “Where is the cathedral?” they asked.',
      'The neighbors wanted to help, but they didn’t understand English. “¿Catedral? ¿Qué dicen?” they asked each other, scratching their heads.',
      '“Cathedral! ¡Catedral!” shouted Coco from his branch. “Straight! ¡Derecho! Left! ¡Izquierda!” The tourists couldn’t believe a parrot was giving them directions.',
      'Following his directions, they reached the Cathedral of Santo Domingo, the oldest in the Americas. Later they came back with a gift for Coco: a ripe mango and a photo together.',
      'Since then, Coco is the most famous parrot in the neighborhood. And every time someone says that learning another language is hard, he shouts: “Practice! ¡Práctica! Practice!”'
    ],
    moraleja: 'Learning another {language} helps us meet and help more people.',
    preguntas: [
      ['Where did Coco live?', ['In the Colonial Zone', 'In Punta Cana', 'In a zoo'], 0],
      ['How did Coco learn English?', ['At school', 'By listening to the lessons on TV', 'With a book'], 1],
      ['Where did the tourists want to go?', ['To the beach', 'To the cathedral', 'To the airport'], 1]
    ]
  }
};
