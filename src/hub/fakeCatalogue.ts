/** Design preview only: an invented future catalogue of about 200 games in about 40 categories. */
export interface FakeCategory {
  name: string
  games: [string, number][]
}

export interface FakeFamily {
  name: string
  accent: string
  categories: FakeCategory[]
}

const g = (list: string): [string, number][] =>
  list.split(';').map((entry) => {
    const [name, n] = entry.split('=')
    return [name.trim(), Number(n)]
  })

export const fakeFamilies: FakeFamily[] = [
  {
    name: 'Geography',
    accent: '#4cc3d9',
    categories: [
      {
        name: 'Countries',
        games: g('Countries of the world=197;Africa=54;Asia=48;Europe=44;The Americas=35;Oceania=14'),
      },
      {
        name: 'Capitals',
        games: g(
          'World capitals=197;European capitals=44;African capitals=54;Asian capitals=48;Capitals by flag=60;Former capitals=24',
        ),
      },
      {
        name: 'Flags',
        games: g(
          'World flags=197;Flags of Europe=44;US state flags=50;Flags by colour=30;Flags of Africa=54;Flags of Asia=48;Pride flags=20',
        ),
      },
      {
        name: 'States and provinces',
        games: g(
          'US states=50;Canadian provinces=13;Mexican states=32;Australian states=8;UK counties=93;German states=16;Indian states=36;Brazilian states=27;Japanese prefectures=47;Chinese provinces=34',
        ),
      },
      {
        name: 'Water',
        games: g('Seas of the world=78;Rivers of the world=40;Great lakes=30;Straits=24;Waterfalls=20'),
      },
      {
        name: 'Landforms',
        games: g('Mountain ranges=60;Highest peaks=30;Deserts=25;Volcanoes=30;Islands=56;Peninsulas=20;Canyons=15'),
      },
      {
        name: 'Cities',
        games: g('Largest cities=50;US cities=60;European cities=50;Skylines=24;Asian cities=50;Cities by nickname=30'),
      },
      {
        name: 'Countries by',
        games: g('Currency=143;Language=91;Population=50;Driving side=76;Area=50;Calling code=60;Internet domain=197'),
      },
    ],
  },
  {
    name: 'History',
    accent: '#e6a45e',
    categories: [
      {
        name: 'Leaders',
        games: g(
          'US presidents=46;UK prime ministers=58;Roman emperors=40;Popes since 1800=17;Russian tsars=18;Prime ministers of Canada=24;Chinese leaders=12',
        ),
      },
      {
        name: 'Wars and battles',
        games: g('World War II battles=30;Civil War battles=25;Wars by year=40;Ancient battles=20'),
      },
      { name: 'Empires', games: g('Empires at their peak=20;Ancient civilizations=18;Chinese dynasties=13') },
      { name: 'Royalty', games: g('English monarchs=40;French kings=33;Egyptian pharaohs=30') },
      { name: 'Explorers', games: g('Explorers and voyages=24;Who reached it first=20') },
      { name: 'Inventions', games: g('Inventions by year=50;Inventors=40') },
      {
        name: 'Monuments',
        games: g('Wonders of the world=14;World Heritage sites=60;Castles=30;Cathedrals=25;Bridges=30'),
      },
    ],
  },
  {
    name: 'Science',
    accent: '#a08cff',
    categories: [
      { name: 'Chemistry', games: g('Periodic table=118;Element symbols=118;Noble gases=7;Common compounds=30') },
      {
        name: 'Space',
        games: g(
          'Planets and moons=33;Constellations=88;Brightest stars=40;Space missions=30;Galaxies=20;Astronauts=24;Dwarf planets=9',
        ),
      },
      { name: 'Earth', games: g('Rocks and minerals=33;Clouds=10;Layers of the Earth=8;Weather symbols=20') },
      {
        name: 'Life',
        games: g(
          'Parts of a cell=12;Dinosaurs=38;Animal classes=12;Tree leaves=30;Birds of North America=50;Dog breeds=60;Cat breeds=40;Sharks=20;Butterflies=30',
        ),
      },
      { name: 'Physics', games: g('SI units=22;Physicists=30;Particles=17') },
      { name: 'Maths', games: g('Shapes=24;Famous constants=15;Mathematicians=30;Roman numerals=20') },
    ],
  },
  {
    name: 'Human body',
    accent: '#ff7d8a',
    categories: [
      { name: 'Skeleton', games: g('Bones=40;Skull bones=22;Bones of the hand=27') },
      { name: 'Muscles', games: g('Muscles=40;Muscles of the face=20') },
      { name: 'Organs', games: g('Organs=15;Parts of the brain=14;Teeth=8;Chambers of the heart=10') },
      { name: 'Senses', games: g('Parts of the eye=14;Parts of the ear=12') },
    ],
  },
  {
    name: 'Pop culture',
    accent: '#f58ae0',
    categories: [
      { name: 'Pokémon', games: g('Kanto=151;Johto=100;Hoenn=135;Sinnoh=107;Unova=156') },
      {
        name: 'Movies',
        games: g(
          'Best Picture winners=96;Pixar films=28;Marvel films=34;Bond films=25;Star Wars characters=40;Studio Ghibli films=24',
        ),
      },
      {
        name: 'Music',
        games: g('Beatles albums=13;Grammy album winners=60;Orchestra instruments=30;Composers=40;Number ones=50'),
      },
      { name: 'TV', games: g('Simpsons characters=50;Sitcoms by catchphrase=30') },
      { name: 'Video games', games: g('Nintendo consoles=20;Mario Kart tracks=96;Game studios=30;Zelda games=20') },
      {
        name: 'Sports',
        games: g(
          'NFL teams=32;NBA teams=30;Premier League clubs=20;Olympic host cities=33;F1 circuits=24;World Cup winners=8;MLB teams=30;NHL teams=32;Tennis Grand Slam winners=40',
        ),
      },
      {
        name: 'Books',
        games: g(
          'Shakespeare plays=37;Harry Potter spells=50;Booker winners=55;Agatha Christie novels=66;Dickens novels=15',
        ),
      },
      { name: 'Art', games: g('Famous paintings=40;Painters=50;Art movements=24') },
    ],
  },
  {
    name: 'Language',
    accent: '#8fd17a',
    categories: [
      {
        name: 'Alphabets',
        games: g('Greek alphabet=24;NATO alphabet=26;Morse code=36;Hiragana=46;Katakana=46;Cyrillic=33'),
      },
      { name: 'Words', games: g('Collective nouns=40;Latin phrases=30') },
      { name: 'Languages', games: g('Languages by script=30;Hello around the world=40') },
    ],
  },
  {
    name: 'Food and drink',
    accent: '#f2cf5b',
    categories: [
      { name: 'Food', games: g('Cheeses=40;Pasta shapes=30;Spices=30;Fruits=50;Breads=25;Sushi=20') },
      { name: 'Drink', games: g('Cocktails=30;Wine grapes=25;Coffee drinks=20') },
    ],
  },
  {
    name: 'Getting around',
    accent: '#7fa8ff',
    categories: [
      { name: 'Cars', games: g('Car logos=50;Supercars=24') },
      { name: 'Flight', games: g('Airlines=40;Airports by code=50;Aircraft=24;Airline logos=40') },
      { name: 'Rail', games: g('Subway maps=20;London Tube stations=270') },
    ],
  },
]
