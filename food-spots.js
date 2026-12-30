const foodSpots = [
  {
    "id": "cubaton",
    "name": "Cubatón Sandwich Shop",
    "street": "413 15th St",
    "lat": 25.787707,
    "lon": -80.132358,
    "category": "latin",
    "price": "$$",
    "note": {
      "en": "Cuban sandwiches, cafecito and guava with cheese. A casual breakfast or lunch stop.",
      "pl": "Kanapki kubańskie, cafecito i gujawa z serem. Swobodna propozycja na śniadanie lub lunch."
    },
    "source": "guide",
    "number": 1
  },
  {
    "id": "sandwicherie",
    "name": "La Sandwicherie",
    "street": "229 14th St",
    "lat": 25.785534,
    "lon": -80.131414,
    "category": "quick",
    "price": "$$",
    "note": {
      "en": "French baguette sandwiches; the house vinaigrette gets repeated mentions.",
      "pl": "Kanapki na bagietkach; wiele pochwał dla sosu winegret."
    },
    "source": "reddit",
    "number": 2
  },
  {
    "id": "puerto",
    "name": "Puerto Sagua",
    "street": "700 Collins Ave",
    "lat": 25.777129,
    "lon": -80.13276,
    "category": "latin",
    "price": "$$",
    "note": {
      "en": "Old-school Cuban diner: ropa vieja, vaca frita and oxtail.",
      "pl": "Kubańska klasyka: ropa vieja, vaca frita i ogon wołowy."
    },
    "source": "reddit",
    "number": 3
  },
  {
    "id": "mango",
    "name": "Under the Mango Tree",
    "street": "737 5th St",
    "lat": 25.774824,
    "lon": -80.135263,
    "category": "quick",
    "price": "$$",
    "note": {
      "en": "Açaí bowls, smoothies and coffee.",
      "pl": "Miski açaí, smoothie i kawa."
    },
    "source": "reddit",
    "number": 4
  },
  {
    "id": "kalamata",
    "name": "Kalamata",
    "street": "423 Washington Ave",
    "lat": 25.77411,
    "lon": -80.133912,
    "category": "med",
    "price": "$$",
    "note": {
      "en": "Turkish and Greek-style meze, kebabs and grilled seafood.",
      "pl": "Tureckie i greckie meze, kebaby i grillowane owoce morza."
    },
    "source": "reddit",
    "number": 5
  },
  {
    "id": "turkuaz",
    "name": "Turkuaz",
    "street": "855 Washington Ave",
    "lat": 25.779291,
    "lon": -80.132867,
    "category": "med",
    "price": "$$",
    "note": {
      "en": "Turkish breakfast and börek; feedback in the thread was mixed.",
      "pl": "Tureckie śniadanie i börek; w wątku opinie były mieszane."
    },
    "source": "reddit",
    "number": 6
  },
  {
    "id": "chalan",
    "name": "Chalan on the Beach",
    "street": "1580 Washington Ave",
    "lat": 25.78899,
    "lon": -80.132051,
    "category": "latin",
    "price": "$$",
    "note": {
      "en": "Peruvian ceviche and seafood; mixed opinions on value.",
      "pl": "Peruwiańskie ceviche i owoce morza; mieszane opinie o cenach."
    },
    "source": "reddit",
    "number": 7
  },
  {
    "id": "joes",
    "name": "Joe’s Stone Crab",
    "street": "11 Washington Ave",
    "lat": 25.768864,
    "lon": -80.135159,
    "category": "sea",
    "price": "$$$",
    "note": {
      "en": "Iconic seasonal stone crab; Take Away is the more casual option.",
      "pl": "Słynne sezonowe kraby; Take Away to luźniejsza opcja."
    },
    "source": "reddit",
    "number": 8
  },
  {
    "id": "macchialina",
    "name": "Macchialina",
    "street": "810 Alton Rd",
    "lat": 25.778487,
    "lon": -80.141026,
    "category": "italian",
    "price": "$$$",
    "note": {
      "en": "House-made pasta; book ahead for dinner.",
      "pl": "Domowe makarony; warto zarezerwować stolik na kolację."
    },
    "source": "reddit",
    "number": 9
  },
  {
    "id": "emilia",
    "name": "Via Emilia 9",
    "street": "1120 15th St",
    "lat": 25.7872,
    "lon": -80.140342,
    "category": "italian",
    "price": "$$",
    "note": {
      "en": "Handmade pasta from Emilia-Romagna.",
      "pl": "Ręcznie robiony makaron z Emilii-Romanii."
    },
    "source": "reddit",
    "number": 10
  },
  {
    "id": "bigpink",
    "name": "Big Pink",
    "street": "157 Collins Ave",
    "lat": 25.770823,
    "lon": -80.13356,
    "category": "other",
    "price": "$$",
    "note": {
      "en": "American diner-style comfort food and large portions.",
      "pl": "Amerykańska kuchnia typu diner i duże porcje."
    },
    "source": "reddit",
    "number": 11
  },
  {
    "id": "tonis",
    "name": "Toni’s Sushi Bar",
    "street": "1208 Washington Ave",
    "lat": 25.783101,
    "lon": -80.132492,
    "category": "other",
    "price": "$$",
    "note": {
      "en": "Longtime Japanese sushi restaurant.",
      "pl": "Japońska restauracja sushi z długą historią."
    },
    "source": "reddit",
    "number": 12
  },
  {
    "id": "drexel",
    "name": "The Drexel",
    "street": "1436 Drexel Ave",
    "lat": 25.786752,
    "lon": -80.133124,
    "category": "med",
    "price": "$$$",
    "note": {
      "en": "Wood-fired Mediterranean cooking, pizza and roast chicken.",
      "pl": "Kuchnia śródziemnomorska z pieca, pizza i pieczony kurczak."
    },
    "source": "reddit",
    "number": 13
  },
  {
    "id": "tropezon",
    "name": "Tropezón",
    "street": "512 Española Way",
    "lat": 25.786803,
    "lon": -80.133195,
    "category": "med",
    "price": "$$$",
    "note": {
      "en": "Spanish-influenced tapas on Española Way.",
      "pl": "Tapas w stylu hiszpańskim przy Española Way."
    },
    "source": "reddit",
    "number": 14
  },
  {
    "id": "yue",
    "name": "Yue Chinese",
    "street": "447 Española Way",
    "lat": 25.787066,
    "lon": -80.132859,
    "category": "other",
    "price": "$$$",
    "note": {
      "en": "Chinese restaurant; a family-owned spot mentioned in the thread.",
      "pl": "Chińska restauracja polecana w wątku jako rodzinna."
    },
    "source": "reddit",
    "number": 15
  },
  {
    "id": "leggenda",
    "name": "La Leggenda Pizzeria",
    "street": "224 Española Way",
    "lat": 25.786861,
    "lon": -80.131256,
    "category": "italian",
    "price": "$$",
    "note": {
      "en": "Neapolitan pizza.",
      "pl": "Pizza neapolitańska."
    },
    "source": "reddit",
    "number": 16
  },
  {
    "id": "bettant",
    "name": "Bettant Bakery & Café",
    "street": "1043 Washington Ave",
    "lat": 25.78145,
    "lon": -80.132452,
    "category": "quick",
    "price": "$",
    "note": {
      "en": "French-style bakery, pastries and coffee.",
      "pl": "Francuska piekarnia, ciastka i kawa."
    },
    "source": "reddit",
    "number": 17
  },
  {
    "id": "bella",
    "name": "Bella Cuba Restaurant",
    "street": "1659 Washington Ave",
    "lat": 25.791061,
    "lon": -80.131651,
    "category": "latin",
    "price": "$$",
    "note": {
      "en": "Cuban classics and a convenient Lincoln Road-area location.",
      "pl": "Kubańska klasyka w okolicy Lincoln Road."
    },
    "source": "reddit",
    "number": 18
  },
  {
    "id": "rosetta",
    "name": "Rosetta Bakery",
    "street": "1666 Collins Ave",
    "lat": 25.7914,
    "lon": -80.13004,
    "category": "quick",
    "price": "$$",
    "note": {
      "en": "Italian bakery, pastries and espresso.",
      "pl": "Włoska piekarnia, ciastka i espresso."
    },
    "source": "reddit",
    "number": 19
  },
  {
    "id": "bombay",
    "name": "Bombay Bistro",
    "street": "234 12th St",
    "lat": 25.782917,
    "lon": -80.132092,
    "category": "other",
    "price": "$$",
    "note": {
      "en": "Indian food; black dal singled out by a commenter.",
      "pl": "Kuchnia indyjska; polecany czarny dal."
    },
    "source": "reddit",
    "number": 20
  },
  {
    "id": "pilar",
    "name": "Pilar Latin Food",
    "street": "828 Washington Ave",
    "lat": 25.778961,
    "lon": -80.133445,
    "category": "latin",
    "price": "$$",
    "note": {
      "en": "Central American plates and breakfast.",
      "pl": "Dania i śniadania kuchni Ameryki Środkowej."
    },
    "source": "reddit",
    "number": 21
  },
  {
    "id": "gaby",
    "name": "Call Me Gaby",
    "street": "22 Washington Ave",
    "lat": 25.768955,
    "lon": -80.135535,
    "category": "italian",
    "price": "$$",
    "note": {
      "en": "Italian pizza and pasta near South Pointe.",
      "pl": "Włoska pizza i makaron przy South Pointe."
    },
    "source": "reddit",
    "number": 22
  },
  {
    "id": "safron",
    "name": "Safron Grill",
    "street": "1049 Washington Ave",
    "lat": 25.78145,
    "lon": -80.13253,
    "category": "med",
    "price": "$$",
    "note": {
      "en": "Turkish/Mediterranean kebabs, wraps and dips.",
      "pl": "Tureckie i śródziemnomorskie kebaby, wrapy i pasty."
    },
    "source": "reddit",
    "number": 23
  },
  {
    "id": "albasha",
    "name": "Al Basha Grill",
    "street": "1533 Washington Ave",
    "lat": 25.788283,
    "lon": -80.131617,
    "category": "med",
    "price": "$",
    "note": {
      "en": "Halal Mediterranean/Middle Eastern grill.",
      "pl": "Bliskowschodni i śródziemnomorski grill halal."
    },
    "source": "reddit",
    "number": 24
  },
  {
    "id": "parrilla",
    "name": "La Parrilla Liberty",
    "street": "1255 Washington Ave",
    "lat": 25.783982,
    "lon": -80.131913,
    "category": "latin",
    "price": "$$",
    "note": {
      "en": "Argentinian grilled meat and empanadas.",
      "pl": "Argentyńskie mięso z grilla i empanadas."
    },
    "source": "reddit",
    "number": 25
  },
  {
    "id": "nicks",
    "name": "Nick’s Pizza South Beach",
    "street": "100 Collins Ave",
    "lat": 25.77004,
    "lon": -80.134311,
    "category": "italian",
    "price": "$",
    "note": {
      "en": "Casual pizza by the slice in South of Fifth.",
      "pl": "Pizza na kawałki w South of Fifth."
    },
    "source": "reddit",
    "number": 26
  },
  {
    "id": "rustica",
    "name": "Pizza Rustica",
    "street": "863 Washington Ave",
    "lat": 25.779412,
    "lon": -80.132732,
    "category": "italian",
    "price": "$$",
    "note": {
      "en": "Quick pizza slices.",
      "pl": "Szybka pizza na kawałki."
    },
    "source": "reddit",
    "number": 27
  },
  {
    "id": "diner",
    "name": "11th Street Diner",
    "street": "1065 Washington Ave",
    "lat": 25.781829,
    "lon": -80.132299,
    "category": "other",
    "price": "$$",
    "note": {
      "en": "Classic American diner; breakfast all day.",
      "pl": "Klasyczny amerykański diner; śniadanie przez cały dzień."
    },
    "source": "reddit",
    "number": 28
  },
  {
    "id": "smith",
    "name": "Smith & Wollensky",
    "street": "1 Washington Ave",
    "lat": 25.765741,
    "lon": -80.132984,
    "category": "sea",
    "price": "$$$$",
    "note": {
      "en": "Steak and waterfront views; upscale, not a budget pick.",
      "pl": "Steki i widoki nad wodą; droższa opcja."
    },
    "source": "reddit",
    "number": 29
  },
  {
    "id": "stubborn",
    "name": "Stubborn Seed",
    "street": "101 Washington Ave",
    "lat": 25.770334,
    "lon": -80.134837,
    "category": "sea",
    "price": "$$$$",
    "note": {
      "en": "Special-occasion tasting menu; reservations advisable.",
      "pl": "Menu degustacyjne na wyjątkową okazję; zalecana rezerwacja."
    },
    "source": "reddit",
    "number": 30
  }
];
