import type { CaseV2 } from "../../lib/contracts/index";

export const reviewedSeeds: readonly CaseV2[] = [
  {
    "id": "the-undersea-production-line",
    "title": "The Undersea Production Line",
    "briefing": "An official cartoon channel spent three Mondays building characters and scenery out of folded paper. Match the projects to their original release order.",
    "question": "Which order runs from oldest to newest?",
    "mechanic": "time-warp",
    "interests": [
      "entertainment",
      "internet-culture"
    ],
    "difficulty": "detective",
    "answer": "02 → 03 → 01",
    "distractors": [
      "03 → 02 → 01",
      "01 → 02 → 03",
      "02 → 01 → 03"
    ],
    "hints": [
      "There are two October uploads and one November upload.",
      "The week before Halloween begins after October 19."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_2d6503cb55ba1de35a6a0192db36",
        "platform": "youtube",
        "creator": "spongebobofficial",
        "views": 3729881,
        "publishedAt": "2026-11-02T12:59:46.000Z",
        "url": "https://www.youtube.com/watch?v=5Q_RQ9CPt5A",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/5Q_RQ9CPt5A?start=14",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/5Q_RQ9CPt5A/12_14.81.12d1f58885229b797b8c26b7e544f915.2540810_2570053.webp",
        "cueSeconds": 14,
        "clue": "An orange paper shell has a hollow center. The upload was the first Monday of November.",
        "relevance": "The pineapple house build was uploaded November 2, 2026.",
        "primaryContext": "The official SpongeBob channel builds the character’s pineapple house with modular paper folding.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "An orange paper shell has a hollow center.",
            "timestampSeconds": 14.81
          }
        ],
        "connectionToAnswer": "The pineapple house build was uploaded November 2, 2026.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_1d518fa4dd85cbfba290c094c132",
        "platform": "youtube",
        "creator": "spongebobofficial",
        "views": 355195,
        "publishedAt": "2026-10-19T11:59:51.000Z",
        "url": "https://www.youtube.com/watch?v=mGh5NTvLmR0",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/mGh5NTvLmR0?start=18",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/mGh5NTvLmR0/12_18.44.535a3197fdeaedb7f00def49c6a33249.2569466_2585387.webp",
        "cueSeconds": 18,
        "clue": "Hands hold a round yellow paper assembly. This is the October upload from before the final full week of the month.",
        "relevance": "The baby SpongeBob build was uploaded October 19, 2026.",
        "primaryContext": "The official channel builds a baby SpongeBob figure out of folded yellow modules.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Hands hold a round yellow paper assembly.",
            "timestampSeconds": 18.44
          }
        ],
        "connectionToAnswer": "The baby SpongeBob build was uploaded October 19, 2026.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_5450a2ca832f8ff09f5cfdcdd76b",
        "platform": "youtube",
        "creator": "spongebobofficial",
        "views": 184909,
        "publishedAt": "2026-10-26T11:59:56.000Z",
        "url": "https://www.youtube.com/watch?v=a9GFc-UlRcc",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/a9GFc-UlRcc?start=19",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/a9GFc-UlRcc/12_19.06.d3ccd6ff7640d317f8dcf8d51b0e5bf9.853958_878309.webp",
        "cueSeconds": 19,
        "clue": "Hands turn a hollow pink paper body toward the lens. This upload landed the Monday immediately before Halloween.",
        "relevance": "The baby Patrick build was uploaded October 26, 2026.",
        "primaryContext": "The official channel shows how a baby Patrick figure is assembled from folded paper.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Hands turn a hollow pink paper body toward the lens.",
            "timestampSeconds": 19.06
          }
        ],
        "connectionToAnswer": "The baby Patrick build was uploaded October 26, 2026.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "Oriane logs baby SpongeBob on October 19, baby Patrick on October 26, and the pineapple house on November 2, all in 2026.",
      "byEvidenceId": {
        "cnt_2d6503cb55ba1de35a6a0192db36": "The pineapple house build was uploaded November 2, 2026.",
        "cnt_1d518fa4dd85cbfba290c094c132": "The baby SpongeBob build was uploaded October 19, 2026.",
        "cnt_5450a2ca832f8ff09f5cfdcdd76b": "The baby Patrick build was uploaded October 26, 2026."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=5Q_RQ9CPt5A",
    "answerOrder": [
      "cnt_1d518fa4dd85cbfba290c094c132",
      "cnt_5450a2ca832f8ff09f5cfdcdd76b",
      "cnt_2d6503cb55ba1de35a6a0192db36"
    ]
  },
  {
    "id": "the-crust-conspiracy",
    "title": "The Crust Conspiracy",
    "briefing": "A Halloween kitchen, a reviewer, and a dough lesson agree on one pizza tradition even when the toppings disagree.",
    "question": "Which style has inspired all three videos?",
    "mechanic": "connect-the-dots",
    "interests": [
      "food",
      "travel"
    ],
    "difficulty": "detective",
    "answer": "Neapolitan",
    "distractors": [
      "Detroit-style",
      "Chicago deep-dish",
      "Roman pizza al taglio"
    ],
    "hints": [
      "Look at what is happening at the rim of the dough.",
      "The classic version takes its name from Naples."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_47f642dc5e8cd4cd2dd7f01daae1",
        "platform": "youtube",
        "creator": "ashkan_ws",
        "views": 1571216,
        "publishedAt": "2026-10-21T11:30:39.000Z",
        "url": "https://www.youtube.com/watch?v=LFfXnGKwU5E",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/LFfXnGKwU5E?start=65",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/LFfXnGKwU5E/70_65.00.2ed1884e1ce62be9843147131bef01ea.697072_811871.webp",
        "cueSeconds": 65,
        "clue": "Watch the open-mouthed oven rather than the spooky topping.",
        "relevance": "The cook’s caption identifies the black dough as Neapolitan.",
        "primaryContext": "A cook makes a Halloween-themed pizza with black dough and a burrata eyeball.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Watch the open-mouthed oven rather than the spooky topping.",
            "timestampSeconds": 65
          }
        ],
        "connectionToAnswer": "The cook’s caption identifies the black dough as Neapolitan.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_a77dc6567784b0f4de2009dfaa86",
        "platform": "youtube",
        "creator": "hammyeats",
        "views": 2749,
        "publishedAt": "2026-11-03T07:00:26.000Z",
        "url": "https://www.youtube.com/watch?v=h1WBHO5XjkE",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/h1WBHO5XjkE?start=63",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/h1WBHO5XjkE/14_63.68.ce57b0f547b400cc047b62125dc31ead.1777990_1826923.webp",
        "cueSeconds": 63,
        "clue": "Bursts of color sit inside a broad, uneven baked rim.",
        "relevance": "The reviewer explicitly calls the pizza modern Neapolitan and points out large air pockets.",
        "primaryContext": "A food reviewer tastes a spicy ’nduja pizza from Pizza Shed.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Bursts of color sit inside a broad, uneven baked rim.",
            "timestampSeconds": 63.68
          }
        ],
        "connectionToAnswer": "The reviewer explicitly calls the pizza modern Neapolitan and points out large air pockets.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_2538fe8c1cb26558a683262bce6f",
        "platform": "youtube",
        "creator": "thepizzauniversity",
        "views": 2230,
        "publishedAt": "2026-12-02T19:07:26.000Z",
        "url": "https://www.youtube.com/watch?v=iveYGgJ5KZ8",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/iveYGgJ5KZ8?start=11",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/iveYGgJ5KZ8/3_11.60.webp",
        "cueSeconds": 11,
        "clue": "The cook works the dough by hand instead of flattening it with a rolling pin.",
        "relevance": "The caption ties pressing from the center outward to the airy cornicione that defines a Neapolitan pizza.",
        "primaryContext": "A hands-on lesson demonstrates the way to stretch dough for a puffy crust.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The cook works the dough by hand instead of flattening it with a rolling pin.",
            "timestampSeconds": 11.6
          }
        ],
        "connectionToAnswer": "The caption ties pressing from the center outward to the airy cornicione that defines a Neapolitan pizza.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The Halloween creator describes the black dough as Neapolitan; the Pizza Shed reviewer calls the pie modern Neapolitan; the Pizza University lesson ties its airy cornicione to the same style.",
      "byEvidenceId": {
        "cnt_47f642dc5e8cd4cd2dd7f01daae1": "The cook’s caption identifies the black dough as Neapolitan.",
        "cnt_a77dc6567784b0f4de2009dfaa86": "The reviewer explicitly calls the pizza modern Neapolitan and points out large air pockets.",
        "cnt_2538fe8c1cb26558a683262bce6f": "The caption ties pressing from the center outward to the airy cornicione that defines a Neapolitan pizza."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=LFfXnGKwU5E"
  },
  {
    "id": "the-invisible-frame",
    "title": "The Invisible Frame",
    "briefing": "A car chase, a forest adventure and a tiny kitchen seem to live on different shelves. Look at how their worlds move.",
    "question": "Which filmmaking technique connects the three?",
    "mechanic": "connect-the-dots",
    "interests": [
      "entertainment",
      "internet-culture"
    ],
    "difficulty": "detective",
    "answer": "Stop motion",
    "distractors": [
      "Motion capture",
      "Time-lapse of live action",
      "Projection mapping"
    ],
    "hints": [
      "Nothing in these scenes needs to move while the camera is taking a picture.",
      "With each exposure, someone can make a tiny change to a model."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_0f95514076b8d95dcce029be4c50",
        "platform": "youtube",
        "creator": "dcofficial",
        "views": 37919140,
        "publishedAt": "2026-11-11T17:28:18.000Z",
        "url": "https://www.youtube.com/watch?v=sip_5opxZz4",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/sip_5opxZz4?start=83",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/sip_5opxZz4/83_83.88.d8da4c41ed01de6b56e798f566242964.1504656_1528133.webp",
        "cueSeconds": 83,
        "clue": "Small rigid figures fill the vehicle cab; their toy hands and fixed joints are visible.",
        "relevance": "The DC caption calls the chase LEGO stop motion.",
        "primaryContext": "DC tells a Batman Returns chase with LEGO figures and sets.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Small rigid figures fill the vehicle cab; their toy hands and fixed joints are visible.",
            "timestampSeconds": 83.88
          }
        ],
        "connectionToAnswer": "The DC caption calls the chase LEGO stop motion.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_5546e2d6eeb2d6bbd2f005a91269",
        "platform": "youtube",
        "creator": "thecriticaldrinker",
        "views": 1362716,
        "publishedAt": "2026-11-18T17:00:12.000Z",
        "url": "https://www.youtube.com/watch?v=ZoubzylKPoE",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/ZoubzylKPoE?start=477",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/ZoubzylKPoE/257_477.62.07698e5ff5322b56e36bcf8cee8e7df7.910290_951021.webp",
        "cueSeconds": 477,
        "clue": "A studio worker handles a tiny piece at a workbench.",
        "relevance": "Wildwood’s physical production materials are part of the review’s discussion of stop-motion filmmaking.",
        "primaryContext": "A film critic discusses the making of Wildwood, intercut with clips and production footage.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A studio worker handles a tiny piece at a workbench.",
            "timestampSeconds": 477.62
          }
        ],
        "connectionToAnswer": "Wildwood’s physical production materials are part of the review’s discussion of stop-motion filmmaking.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_78747d5af24646eee3c0c9af7553",
        "platform": "youtube",
        "creator": "tomosteen",
        "views": 541681,
        "publishedAt": "2026-12-05T11:17:46.000Z",
        "url": "https://www.youtube.com/watch?v=EC1xXS-RqIA",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/EC1xXS-RqIA?start=250",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/EC1xXS-RqIA/65_250.40.webp",
        "cueSeconds": 250,
        "clue": "The food, grill and countertop are assembled from short plastic pieces.",
        "relevance": "The creator describes stringing together photos to animate the LEGO kitchen.",
        "primaryContext": "A toy factory builds a pizza out of LEGO bricks.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The food, grill and countertop are assembled from short plastic pieces.",
            "timestampSeconds": 250.4
          }
        ],
        "connectionToAnswer": "The creator describes stringing together photos to animate the LEGO kitchen.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The DC and tomosteen captions explicitly describe stop motion, and the Wildwood review discusses the stop-motion production and shows work with physical material at the studio.",
      "byEvidenceId": {
        "cnt_0f95514076b8d95dcce029be4c50": "The DC caption calls the chase LEGO stop motion.",
        "cnt_5546e2d6eeb2d6bbd2f005a91269": "Wildwood’s physical production materials are part of the review’s discussion of stop-motion filmmaking.",
        "cnt_78747d5af24646eee3c0c9af7553": "The creator describes stringing together photos to animate the LEGO kitchen."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=sip_5opxZz4"
  },
  {
    "id": "rails-at-an-angle",
    "title": "Rails at an Angle",
    "briefing": "Pause three city itineraries at the right instant. These travel clips have more in common than their uphill views.",
    "question": "What type of transport is visible in all three selected frames?",
    "mechanic": "eagle-eye",
    "interests": [
      "travel",
      "technology"
    ],
    "difficulty": "curious",
    "answer": "Funicular",
    "distractors": [
      "Aerial gondola",
      "Monorail",
      "Ferry"
    ],
    "hints": [
      "Focus on what is underneath the vehicle.",
      "The short line climbs a steep hillside on rails."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_dc33649913a13416a3419efb3e94",
        "platform": "youtube",
        "creator": "malinasvibe",
        "views": 28299,
        "publishedAt": "2026-11-13T12:00:03.000Z",
        "url": "https://www.youtube.com/watch?v=gOgSL-GCU9E",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/gOgSL-GCU9E?start=1",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/gOgSL-GCU9E/1_1.20.c74cbdfee8155ac386b303faa859168e.2735106_2879843.webp",
        "cueSeconds": 1,
        "clue": "Look straight down the green corridor: a small car sits in the narrow line below.",
        "relevance": "The selected moment is a view down Prague’s Petřín funicular line.",
        "primaryContext": "A creator presents a day in Prague, beginning with views from the hillside.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Look straight down the green corridor: a small car sits in the narrow line below.",
            "timestampSeconds": 1.2
          }
        ],
        "connectionToAnswer": "The selected moment is a view down Prague’s Petřín funicular line.",
        "role": "incidental",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_10415b5db39b5894917851caba53",
        "platform": "youtube",
        "creator": "viagenscine",
        "views": 12038,
        "publishedAt": "2026-11-01T22:30:11.000Z",
        "url": "https://www.youtube.com/watch?v=1d1TL0VQZsk",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/1d1TL0VQZsk?start=12",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/1d1TL0VQZsk/8_12.43.3f82b04a4d9bcaa47300ec8573421271.3571838_3819517.webp",
        "cueSeconds": 12,
        "clue": "A red vehicle is set between two green banks, with track visible downhill.",
        "relevance": "Santos’s steep Monte Serrat funicular is an itinerary stop.",
        "primaryContext": "A Santos local gives a budget itinerary with stops beyond the beach.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A red vehicle is set between two green banks, with track visible downhill.",
            "timestampSeconds": 12.43
          }
        ],
        "connectionToAnswer": "Santos’s steep Monte Serrat funicular is an itinerary stop.",
        "role": "incidental",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_08411a01d48b88b5add1b364eb97",
        "platform": "youtube",
        "creator": "radissonhotelgroup",
        "views": 11883,
        "publishedAt": "2026-11-06T10:11:25.000Z",
        "url": "https://www.youtube.com/watch?v=EVjTLsBDLUw",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/EVjTLsBDLUw?start=3",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/EVjTLsBDLUw/5_3.83.a933f99192e70f38dda1c0851a5584f6.2419356_2477297.webp",
        "cueSeconds": 3,
        "clue": "A red car crosses between buildings on a tilted track.",
        "relevance": "The Lyon itinerary includes riding the funicular, seen here mid-ascent.",
        "primaryContext": "A hotel brand runs through stops in a short Lyon itinerary.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A red car crosses between buildings on a tilted track.",
            "timestampSeconds": 3.83
          }
        ],
        "connectionToAnswer": "The Lyon itinerary includes riding the funicular, seen here mid-ascent.",
        "role": "incidental",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The clips show the Petřín line in Prague, the Monte Serrat line in Santos, and a red hillside car in Lyon. The challenge is about specific visible ground-running rail cars, not a claim that the whole trips are about trains.",
      "byEvidenceId": {
        "cnt_dc33649913a13416a3419efb3e94": "The selected moment is a view down Prague’s Petřín funicular line.",
        "cnt_10415b5db39b5894917851caba53": "Santos’s steep Monte Serrat funicular is an itinerary stop.",
        "cnt_08411a01d48b88b5add1b364eb97": "The Lyon itinerary includes riding the funicular, seen here mid-ascent."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=gOgSL-GCU9E"
  },
  {
    "id": "same-desk-different-box",
    "title": "Same Desk, Different Box",
    "briefing": "Three makers show compact keyboards. Two videos actually feature the same model, despite the change of color.",
    "question": "Which exhibit is the odd model out?",
    "mechanic": "odd-one-out",
    "interests": [
      "technology",
      "internet-culture"
    ],
    "difficulty": "detective",
    "answer": "Exhibit 02",
    "distractors": [
      "Exhibit 01",
      "Exhibit 03",
      "None of them"
    ],
    "hints": [
      "Don’t rely on the color of the case.",
      "Look at the controls and display on the right-hand end."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_0ac82c171103251ce12c377a70f5",
        "platform": "youtube",
        "creator": "aulagamingstore",
        "views": 148963,
        "publishedAt": "2026-11-03T09:05:33.000Z",
        "url": "https://www.youtube.com/watch?v=LX1LEos1Jfg",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/LX1LEos1Jfg?start=2",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/LX1LEos1Jfg/3_2.85.85609d484ca76ee663afbaf70b95a3fe.2060090_2077341.webp",
        "cueSeconds": 2,
        "clue": "The close-up shows a distinct rotary control next to the keys.",
        "relevance": "The pre-order video identifies the model as AULA NEOS75.",
        "primaryContext": "AULA advertises the NEOS75 keyboard in a pre-order trailer.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The close-up shows a distinct rotary control next to the keys.",
            "timestampSeconds": 2.85
          }
        ],
        "connectionToAnswer": "The pre-order video identifies the model as AULA NEOS75.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_02da04e7d35109633cdaafb95537",
        "platform": "youtube",
        "creator": "thehanoichamomile",
        "views": 35996,
        "publishedAt": "2026-11-16T13:00:24.000Z",
        "url": "https://www.youtube.com/watch?v=Usw4SO3xG7U",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/Usw4SO3xG7U?start=17",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/Usw4SO3xG7U/12_17.02.784ef1574448677ce79744d5f3335e78.2468452_2480731.webp",
        "cueSeconds": 17,
        "clue": "The pale key deck has no matching large round control and inset display panel.",
        "relevance": "The model identified in the unboxing is the Lofree Flow Lite 2, unlike the other two.",
        "primaryContext": "A creator unboxes and tests a Lofree Flow Lite 2.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The pale key deck has no matching large round control and inset display panel.",
            "timestampSeconds": 17.02
          }
        ],
        "connectionToAnswer": "The model identified in the unboxing is the Lofree Flow Lite 2, unlike the other two.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_d55a04242f58635e6bddbdb8977f",
        "platform": "youtube",
        "creator": "aulagamingstore",
        "views": 55278,
        "publishedAt": "2026-11-04T08:38:12.000Z",
        "url": "https://www.youtube.com/watch?v=X9sB1tLwm74",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/X9sB1tLwm74?start=24",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/X9sB1tLwm74/13_24.87.87a3be039dd94671645ae579d0483356.2100816_2137817.webp",
        "cueSeconds": 24,
        "clue": "The close-up shows a dark side panel with a dial above it.",
        "relevance": "The manufacturer’s color showcase identifies this as AULA NEOS75, just like the pre-order clip.",
        "primaryContext": "AULA shows both colors of the NEOS75 and its right-side controls.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The close-up shows a dark side panel with a dial above it.",
            "timestampSeconds": 24.87
          }
        ],
        "connectionToAnswer": "The manufacturer’s color showcase identifies this as AULA NEOS75, just like the pre-order clip.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The first and third uploads are AULA NEOS75 videos. The second is a Lofree Flow Lite 2 unboxing and typing test.",
      "byEvidenceId": {
        "cnt_0ac82c171103251ce12c377a70f5": "The pre-order video identifies the model as AULA NEOS75.",
        "cnt_02da04e7d35109633cdaafb95537": "The model identified in the unboxing is the Lofree Flow Lite 2, unlike the other two.",
        "cnt_d55a04242f58635e6bddbdb8977f": "The manufacturer’s color showcase identifies this as AULA NEOS75, just like the pre-order clip."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=LX1LEos1Jfg"
  },
  {
    "id": "the-halloween-patch",
    "title": "The Halloween Patch",
    "briefing": "Two synth breakdowns and a horror cover chase a wavering melody. The videos don't all use the same hardware.",
    "question": "Which instrument’s sound are two clips trying to reproduce and one performing?",
    "mechanic": "connect-the-dots",
    "interests": [
      "music",
      "technology",
      "entertainment"
    ],
    "difficulty": "detective",
    "answer": "Theremin",
    "distractors": [
      "Harpsichord",
      "Vocoder",
      "Marimba"
    ],
    "hints": [
      "You’re looking for the floating sound, not the bass line.",
      "On a traditional one, hand position changes pitch without touching a string or key."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_a8ce0d80a9bd90ec943cefc41c10",
        "platform": "youtube",
        "creator": "behringer",
        "views": 37165,
        "publishedAt": "2026-10-23T00:00:00.000Z",
        "url": "https://www.youtube.com/watch?v=AJBm5ZCays0",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/AJBm5ZCays0?start=94",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/AJBm5ZCays0/27_94.40.3b4c0cf170b86ded35c0027c047c826a.3765502_3824575.webp",
        "cueSeconds": 94,
        "clue": "The overhead shot has an electronic control panel. This is a recreation, not necessarily the original instrument.",
        "relevance": "The creator names the theremin among the sounds being reconstructed on a Poly D.",
        "primaryContext": "A synth-maker rebuilds individual sounds from Thriller, including its eerie melodic patch.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The overhead shot has an electronic control panel. This is a recreation, not necessarily the original instrument.",
            "timestampSeconds": 94.4
          }
        ],
        "connectionToAnswer": "The creator names the theremin among the sounds being reconstructed on a Poly D.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_80c5c9dd9c401732f8e8af44998a",
        "platform": "youtube",
        "creator": "behringer",
        "views": 9178,
        "publishedAt": "2026-10-31T12:43:32.000Z",
        "url": "https://www.youtube.com/watch?v=nnMd9zVymyU",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/nnMd9zVymyU?start=47",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/nnMd9zVymyU/12_47.60.84d6fd15683670f2fd4b7913623cc896.2612166_2671429.webp",
        "cueSeconds": 47,
        "clue": "One hand adjusts the controls as the other works the keyboard.",
        "relevance": "The speaker explicitly asks if the D-mini can reproduce the theremin riff.",
        "primaryContext": "A short Behringer demo uses the D-mini to build the Thriller sound.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "One hand adjusts the controls as the other works the keyboard.",
            "timestampSeconds": 47.6
          }
        ],
        "connectionToAnswer": "The speaker explicitly asks if the D-mini can reproduce the theremin riff.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_ff7a00762dea3a353c7b9d12c8d4",
        "platform": "youtube",
        "creator": "gearanxiety",
        "views": 2305,
        "publishedAt": "2026-10-30T06:00:06.000Z",
        "url": "https://www.youtube.com/watch?v=c2GUptujv34",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/c2GUptujv34?start=8",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/c2GUptujv34/5_8.13.6a4dd102bb22f32a2b167e4f5e588363.758100_784629.webp",
        "cueSeconds": 8,
        "clue": "A musician holds one hand up in the space above the unit.",
        "relevance": "The creator names the device and the performance shows why hand position matters.",
        "primaryContext": "A performer covers the A Nightmare on Elm Street theme on a Stylophone Theremin.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A musician holds one hand up in the space above the unit.",
            "timestampSeconds": 8.13
          }
        ],
        "connectionToAnswer": "The creator names the device and the performance shows why hand position matters.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "Behringer’s Thriller episode and its D-mini follow-up recreate a theremin patch with synthesizers. The Elm Street cover identifies its instrument as a Stylophone Theremin.",
      "byEvidenceId": {
        "cnt_a8ce0d80a9bd90ec943cefc41c10": "The creator names the theremin among the sounds being reconstructed on a Poly D.",
        "cnt_80c5c9dd9c401732f8e8af44998a": "The speaker explicitly asks if the D-mini can reproduce the theremin riff.",
        "cnt_ff7a00762dea3a353c7b9d12c8d4": "The creator names the device and the performance shows why hand position matters."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=AJBm5ZCays0"
  },
  {
    "id": "the-workbench-is-the-set",
    "title": "The Workbench Is the Set",
    "briefing": "A jump, a creature and a desert vehicle all required someone to build an object that could actually sit in front of a camera.",
    "question": "What approach ties the evidence together?",
    "mechanic": "connect-the-dots",
    "interests": [
      "entertainment",
      "technology"
    ],
    "difficulty": "curious",
    "answer": "Practical effects",
    "distractors": [
      "Digital matte painting",
      "Motion capture",
      "Computer-generated crowd simulation"
    ],
    "hints": [
      "Pay attention to the scale of the things on set.",
      "Look for physical builds, whether tiny or big enough to wear."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_7dca9c3f6e5e1bc64b9199aedf96",
        "platform": "youtube",
        "creator": "miniaturesfx",
        "views": 5754569,
        "publishedAt": "2026-11-05T12:00:39.000Z",
        "url": "https://www.youtube.com/watch?v=ooFjjr5YFB8",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/ooFjjr5YFB8?start=21",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/ooFjjr5YFB8/21_21.44.c35dbe24130541c5d8b1b1fc2c70b915.142200_220425.webp",
        "cueSeconds": 21,
        "clue": "People stand next to bridge sections small enough to sit on supports.",
        "relevance": "The recreated bridge jump uses physical miniature vehicles and scenery.",
        "primaryContext": "A behind-the-scenes miniature remake of the bridge jump in Taxi.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "People stand next to bridge sections small enough to sit on supports.",
            "timestampSeconds": 21.44
          }
        ],
        "connectionToAnswer": "The recreated bridge jump uses physical miniature vehicles and scenery.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_d87d356ce5f0fdd034859e3a2e94",
        "platform": "youtube",
        "creator": "screenbrief",
        "views": 168432,
        "publishedAt": "2026-11-06T17:27:01.000Z",
        "url": "https://www.youtube.com/watch?v=c1S6Ws6AfB4",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/c1S6Ws6AfB4?start=12",
        "thumbnailUrl": null,
        "cueSeconds": 12,
        "clue": "The creature fills the hallway, from the high shoulders to its oversized hands.",
        "relevance": "The uploader identifies this as a wearable suit built by the practical effects team.",
        "primaryContext": "A movie-news short shows Clayface’s final monster suit.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The creature fills the hallway, from the high shoulders to its oversized hands.",
            "timestampSeconds": 12.03
          }
        ],
        "connectionToAnswer": "The uploader identifies this as a wearable suit built by the practical effects team.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_b06a367fb4499a7bdd82aa013d98",
        "platform": "youtube",
        "creator": "corridorcrew",
        "views": 562372,
        "publishedAt": "2026-12-05T17:00:14.000Z",
        "url": "https://www.youtube.com/watch?v=Y0pVMTPkMng",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/Y0pVMTPkMng?start=592",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/Y0pVMTPkMng/172_592.29.webp",
        "cueSeconds": 592,
        "clue": "An angular desert vehicle is seen against bright sky and a real-looking landscape.",
        "relevance": "The show discusses model making with the credited fabricator and uses vehicle shots as examples.",
        "primaryContext": "Corridor Crew interviews ILM fabricator and model maker Lorne Peterson and examines effects shots.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "An angular desert vehicle is seen against bright sky and a real-looking landscape.",
            "timestampSeconds": 592.29
          }
        ],
        "connectionToAnswer": "The show discusses model making with the credited fabricator and uses vehicle shots as examples.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "MiniaturesFX demonstrates a miniature jump rig, Screen Brief shows the wearable Clayface suit, and Corridor Crew interviews ILM model maker Lorne Peterson about physical film models.",
      "byEvidenceId": {
        "cnt_7dca9c3f6e5e1bc64b9199aedf96": "The recreated bridge jump uses physical miniature vehicles and scenery.",
        "cnt_d87d356ce5f0fdd034859e3a2e94": "The uploader identifies this as a wearable suit built by the practical effects team.",
        "cnt_b06a367fb4499a7bdd82aa013d98": "The show discusses model making with the credited fabricator and uses vehicle shots as examples."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=ooFjjr5YFB8"
  },
  {
    "id": "one-bench-three-bakes",
    "title": "One Bench, Three Bakes",
    "briefing": "The same pastry creator puts three projects on the same workbench. Decode the release calendar rather than the order in which you’d bake them.",
    "question": "Which sequence goes from the oldest upload to the newest?",
    "mechanic": "time-warp",
    "interests": [
      "food",
      "internet-culture"
    ],
    "difficulty": "detective",
    "answer": "03 → 01 → 02",
    "distractors": [
      "01 → 03 → 02",
      "03 → 02 → 01",
      "02 → 01 → 03"
    ],
    "hints": [
      "Watch for the end of October and the beginning of November.",
      "The upload before autumn’s last ten October days comes first."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_2724a87f6f546c91a07411cd57fd",
        "platform": "youtube",
        "creator": "larchitectepatissier",
        "views": 139424,
        "publishedAt": "2026-10-26T16:28:17.000Z",
        "url": "https://www.youtube.com/watch?v=VxEzAVmNCsU",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/VxEzAVmNCsU?start=49",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/VxEzAVmNCsU/51_49.63.553143c54363e8b8b0c109f47fa93243.0_55423.webp",
        "cueSeconds": 49,
        "clue": "Golden pastry rolls sit in a row. This landed late in October.",
        "relevance": "Oriane records the pain au chocolat upload on October 26.",
        "primaryContext": "A pastry creator demonstrates hand-laminated pains au chocolat.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Golden pastry rolls sit in a row.",
            "timestampSeconds": 49.63
          }
        ],
        "connectionToAnswer": "Oriane records the pain au chocolat upload on October 26.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_a84ba7dedbd7971cdb2496c37451",
        "platform": "youtube",
        "creator": "larchitectepatissier",
        "views": 167237,
        "publishedAt": "2026-11-09T17:20:55.000Z",
        "url": "https://www.youtube.com/watch?v=u2jm3aCJx1w",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/u2jm3aCJx1w?start=38",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/u2jm3aCJx1w/56_38.00.0a3f1a0dacac2110102c6850ddfd6466.3354822_3396595.webp",
        "cueSeconds": 38,
        "clue": "A knife or straightedge crosses a dark sheet of dough. This landed in the first ten days of November.",
        "relevance": "Oriane records the chocolate flan upload on November 9.",
        "primaryContext": "The same pastry creator makes a chocolate flan concept.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A knife or straightedge crosses a dark sheet of dough.",
            "timestampSeconds": 38
          }
        ],
        "connectionToAnswer": "Oriane records the chocolate flan upload on November 9.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_3dde78f43fc7f5ed7d2e02b96fac",
        "platform": "youtube",
        "creator": "larchitectepatissier",
        "views": 224446,
        "publishedAt": "2026-10-05T00:00:00.000Z",
        "url": "https://www.youtube.com/watch?v=Y25JjvF7WF4",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/Y25JjvF7WF4?start=47",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/Y25JjvF7WF4/46_47.40.457babbfbaee559f75a659cad74d50d8.2674752_2730391.webp",
        "cueSeconds": 47,
        "clue": "A piping bag puts a light filling into a shell. This landed in the first ten days of October.",
        "relevance": "Oriane records the fig and raspberry upload on October 5.",
        "primaryContext": "The same creator assembles a fig and raspberry pastry.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A piping bag puts a light filling into a shell.",
            "timestampSeconds": 47.4
          }
        ],
        "connectionToAnswer": "Oriane records the fig and raspberry upload on October 5.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The creator posted the fig and raspberry pastry on October 5, the pain au chocolat on October 26, and the chocolate flan on November 9, 2026, according to Oriane.",
      "byEvidenceId": {
        "cnt_2724a87f6f546c91a07411cd57fd": "Oriane records the pain au chocolat upload on October 26.",
        "cnt_a84ba7dedbd7971cdb2496c37451": "Oriane records the chocolate flan upload on November 9.",
        "cnt_3dde78f43fc7f5ed7d2e02b96fac": "Oriane records the fig and raspberry upload on October 5."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=VxEzAVmNCsU",
    "answerOrder": [
      "cnt_3dde78f43fc7f5ed7d2e02b96fac",
      "cnt_2724a87f6f546c91a07411cd57fd",
      "cnt_a84ba7dedbd7971cdb2496c37451"
    ]
  },
  {
    "id": "the-third-board",
    "title": "The Third Board",
    "briefing": "Three skatepark cameras follow riders, but not all of those riders were there in person.",
    "question": "Which exhibit was recorded inside a video game rather than at a real skatepark?",
    "mechanic": "odd-one-out",
    "interests": [
      "sports",
      "internet-culture",
      "entertainment"
    ],
    "difficulty": "curious",
    "answer": "Exhibit 03",
    "distractors": [
      "Exhibit 01",
      "Exhibit 02",
      "All three"
    ],
    "hints": [
      "Look beyond what each rider can do.",
      "One camera keeps a fixed third-person view and has a graphic tracking the run."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_b870b664074286584c9497a82124",
        "platform": "youtube",
        "creator": "jessefunstuff",
        "views": 2091214,
        "publishedAt": "2026-10-17T00:00:00.000Z",
        "url": "https://www.youtube.com/watch?v=dFEYF5OGkGA",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/dFEYF5OGkGA?start=43",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/dFEYF5OGkGA/52_43.02.fd69f521efb6ded2c5e5a219776eacb9.3995644_4050967.webp",
        "cueSeconds": 43,
        "clue": "From above, a hand touches the straps and top of a young rider’s helmet.",
        "relevance": "A handheld camera follows a real child and parent at the skatepark.",
        "primaryContext": "A father documents a real skatepark session with his toddler.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "From above, a hand touches the straps and top of a young rider’s helmet.",
            "timestampSeconds": 43.02
          }
        ],
        "connectionToAnswer": "A handheld camera follows a real child and parent at the skatepark.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_43f2c0a602f07f04ac7678c4be51",
        "platform": "youtube",
        "creator": "antwuandixonofficial",
        "views": 95770,
        "publishedAt": "2026-11-03T08:04:02.000Z",
        "url": "https://www.youtube.com/watch?v=x2dVOkLvGI0",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/x2dVOkLvGI0?start=17",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/x2dVOkLvGI0/23_17.40.5eea0715c89c54bd7ec05f24cefc1231.337444_398273.webp",
        "cueSeconds": 17,
        "clue": "The low camera catches a real shoe and skateboard above the surface of the park.",
        "relevance": "The creator documents a physical skateboard and a live skate session.",
        "primaryContext": "Antwuan Dixon breaks down his current board setup and skates in live footage.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The low camera catches a real shoe and skateboard above the surface of the park.",
            "timestampSeconds": 17.4
          }
        ],
        "connectionToAnswer": "The creator documents a physical skateboard and a live skate session.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_e43410e443a368b5231ba7927c58",
        "platform": "youtube",
        "creator": "jimmycruck",
        "views": 139645,
        "publishedAt": "2026-10-13T00:00:00.000Z",
        "url": "https://www.youtube.com/watch?v=bcl8TXxr4wQ",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/bcl8TXxr4wQ?start=97",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/bcl8TXxr4wQ/44_97.42.bee1efd8de6787e5841c27e480645a4a.3516090_3593515.webp",
        "cueSeconds": 97,
        "clue": "The camera trails the skater with a small indicator fixed in the lower corner.",
        "relevance": "The scene is gameplay footage; the presenter introduces the ReSkate mod.",
        "primaryContext": "A gaming creator plays modded skatepark maps.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The camera trails the skater with a small indicator fixed in the lower corner.",
            "timestampSeconds": 97.42
          }
        ],
        "connectionToAnswer": "The scene is gameplay footage; the presenter introduces the ReSkate mod.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The first two are live footage of a family skate session and Antwuan Dixon showing his setup. The third is Jimmy Cruck playing ReSkate, a mod for Skate.",
      "byEvidenceId": {
        "cnt_b870b664074286584c9497a82124": "A handheld camera follows a real child and parent at the skatepark.",
        "cnt_43f2c0a602f07f04ac7678c4be51": "The creator documents a physical skateboard and a live skate session.",
        "cnt_e43410e443a368b5231ba7927c58": "The scene is gameplay footage; the presenter introduces the ReSkate mod."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=dFEYF5OGkGA"
  },
  {
    "id": "three-times-around",
    "title": "Three Times Around",
    "briefing": "An adult learner, a holiday rehearsal and a Grand Prix preview open three different doors into the same sport.",
    "question": "Which upload order runs from oldest to newest?",
    "mechanic": "time-warp",
    "interests": [
      "sports",
      "entertainment"
    ],
    "difficulty": "curious",
    "answer": "02 → 01 → 03",
    "distractors": [
      "01 → 02 → 03",
      "03 → 01 → 02",
      "02 → 03 → 01"
    ],
    "hints": [
      "These are publication windows, not necessarily when the skating happened.",
      "The Christmas rehearsal video was posted before December."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_3f9cf9da17251b237202757f4f22",
        "platform": "youtube",
        "creator": "natalliahabibthemixmatchfamily",
        "views": 37520,
        "publishedAt": "2026-11-14T13:26:43.000Z",
        "url": "https://www.youtube.com/watch?v=Im4iGQAexos",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/Im4iGQAexos?start=18",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/Im4iGQAexos/6_18.22.14ce138308bd216397960c9881011e73.262548_315227.webp",
        "cueSeconds": 18,
        "clue": "A small group travels together across the rink. This arrived in the middle of the month after Halloween.",
        "relevance": "The rehearsal was uploaded November 14, 2026.",
        "primaryContext": "A family channel films a group preparing for a Christmas ice skating performance.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A small group travels together across the rink.",
            "timestampSeconds": 18.22
          }
        ],
        "connectionToAnswer": "The rehearsal was uploaded November 14, 2026.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_e9c0a5f663905627ab615d3a5e36",
        "platform": "youtube",
        "creator": "whaletran",
        "views": 43268,
        "publishedAt": "2026-10-04T15:00:18.000Z",
        "url": "https://www.youtube.com/watch?v=miorUvOi_98",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/miorUvOi_98?start=45",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/miorUvOi_98/23_45.40.34326990f66a2053a7b512100c04a681.1911230_1995333.webp",
        "cueSeconds": 45,
        "clue": "A solo skater holds both arms out while practicing. This arrived earlier in the same month as Halloween.",
        "relevance": "The learner’s update was uploaded October 4, 2026.",
        "primaryContext": "An adult learner shares a progress update from the ice rink.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A solo skater holds both arms out while practicing.",
            "timestampSeconds": 45.4
          }
        ],
        "connectionToAnswer": "The learner’s update was uploaded October 4, 2026.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_077065aa70fe6ec3d96e61cd470c",
        "platform": "youtube",
        "creator": "nbcsports",
        "views": 13314,
        "publishedAt": "2026-12-09T18:06:19.000Z",
        "url": "https://www.youtube.com/watch?v=X5kX9lDk2sA",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/X5kX9lDk2sA?start=53",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/X5kX9lDk2sA/18_53.82.webp",
        "cueSeconds": 53,
        "clue": "A lone competitor crosses the ice in front of a crowded stand. This arrived in the first ten days of the last month of the year.",
        "relevance": "NBC’s preview was uploaded December 9, 2026.",
        "primaryContext": "NBC Sports previews the December Grand Prix Final with competition footage.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A lone competitor crosses the ice in front of a crowded stand.",
            "timestampSeconds": 53.82
          }
        ],
        "connectionToAnswer": "NBC’s preview was uploaded December 9, 2026.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "Oriane records the adult learner’s update on October 4, the holiday rehearsal on November 14, and the Grand Prix preview on December 9, 2026.",
      "byEvidenceId": {
        "cnt_3f9cf9da17251b237202757f4f22": "The rehearsal was uploaded November 14, 2026.",
        "cnt_e9c0a5f663905627ab615d3a5e36": "The learner’s update was uploaded October 4, 2026.",
        "cnt_077065aa70fe6ec3d96e61cd470c": "NBC’s preview was uploaded December 9, 2026."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=Im4iGQAexos",
    "answerOrder": [
      "cnt_e9c0a5f663905627ab615d3a5e36",
      "cnt_3f9cf9da17251b237202757f4f22",
      "cnt_077065aa70fe6ec3d96e61cd470c"
    ]
  },
  {
    "id": "the-towel-and-the-tide",
    "title": "The Towel and the Tide",
    "briefing": "Two uploads follow the care of a rescued animal. Another observes a wild animal solving a problem without people on the scene.",
    "question": "Which exhibit is the wild hunt rather than the rescue story?",
    "mechanic": "odd-one-out",
    "interests": [
      "wildlife",
      "entertainment"
    ],
    "difficulty": "curious",
    "answer": "Exhibit 02",
    "distractors": [
      "Exhibit 01",
      "Exhibit 03",
      "None of them"
    ],
    "hints": [
      "Look for human hands and care equipment.",
      "Two animals are shown on towels; one is among rocks."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_d8f69fb6f6dc7f024496b380e81e",
        "platform": "youtube",
        "creator": "ottershome",
        "views": 194747,
        "publishedAt": "2026-10-28T10:00:23.000Z",
        "url": "https://www.youtube.com/watch?v=AoxBG_QxUTY",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/AoxBG_QxUTY?start=60",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/AoxBG_QxUTY/39_60.83.0d9b747405b1dab0c5c6b77af554b8ea.1421664_1483209.webp",
        "cueSeconds": 60,
        "clue": "A gloved hand supports a small animal’s head as a feeding bottle is brought to its mouth.",
        "relevance": "This is the first rescue report; the creators explain how the animal was found.",
        "primaryContext": "OttersHome reports the rescue and initial care of a wild otter pup.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A gloved hand supports a small animal’s head as a feeding bottle is brought to its mouth.",
            "timestampSeconds": 60.83
          }
        ],
        "connectionToAnswer": "This is the first rescue report; the creators explain how the animal was found.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_4bf358912864f9cb92be01f7e407",
        "platform": "youtube",
        "creator": "bbcearth",
        "views": 573244,
        "publishedAt": "2026-10-23T05:00:08.000Z",
        "url": "https://www.youtube.com/watch?v=jk4S1R8zp1M",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/jk4S1R8zp1M?start=75",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/jk4S1R8zp1M/35_75.68.e3be070e56f92216f880d3a3e28fa755.391906_483357.webp",
        "cueSeconds": 75,
        "clue": "An animal with curling arms moves among wet-looking rocks.",
        "relevance": "BBC Earth describes the sequence as an octopus venturing onto land to find food.",
        "primaryContext": "BBC Earth observes an octopus leaving the water to hunt.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "An animal with curling arms moves among wet-looking rocks.",
            "timestampSeconds": 75.68
          }
        ],
        "connectionToAnswer": "BBC Earth describes the sequence as an octopus venturing onto land to find food.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_ac0c0457be8c62d133dd45a17d97",
        "platform": "youtube",
        "creator": "ottershome",
        "views": 1517283,
        "publishedAt": "2026-11-11T10:00:06.000Z",
        "url": "https://www.youtube.com/watch?v=OPGEsSXgQuA",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/OPGEsSXgQuA?start=151",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/OPGEsSXgQuA/58_151.82.3a8c6a6aa1f1838dd500c2cb316ace12.3391172_3428211.webp",
        "cueSeconds": 151,
        "clue": "A small brown animal rests on a white towel.",
        "relevance": "The follow-up’s on-screen introduction links this clip to the rescue and temporary care.",
        "primaryContext": "OttersHome follows up on temporary care for a rescued Korean otter.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A small brown animal rests on a white towel.",
            "timestampSeconds": 151.82
          }
        ],
        "connectionToAnswer": "The follow-up’s on-screen introduction links this clip to the rescue and temporary care.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "OttersHome’s uploads show the rescue and temporary care of a young otter. BBC Earth’s sequence shows an octopus hunting among rocks, away from its pool.",
      "byEvidenceId": {
        "cnt_d8f69fb6f6dc7f024496b380e81e": "This is the first rescue report; the creators explain how the animal was found.",
        "cnt_4bf358912864f9cb92be01f7e407": "BBC Earth describes the sequence as an octopus venturing onto land to find food.",
        "cnt_ac0c0457be8c62d133dd45a17d97": "The follow-up’s on-screen introduction links this clip to the rescue and temporary care."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=AoxBG_QxUTY"
  },
  {
    "id": "runway-without-a-room",
    "title": "Runway Without a Room",
    "briefing": "Three shows dress for an entrance. Only one of them can swap its entire palace without moving a single stage prop.",
    "question": "Which exhibit shows an in-game fashion walk rather than models at a physical show?",
    "mechanic": "odd-one-out",
    "interests": [
      "fashion",
      "entertainment",
      "internet-culture"
    ],
    "difficulty": "curious",
    "answer": "Exhibit 01",
    "distractors": [
      "Exhibit 02",
      "Exhibit 03",
      "All three"
    ],
    "hints": [
      "Compare the edges and lighting on the clothes.",
      "One red carpet has the flat colors and geometry of a game environment."
    ],
    "releaseDate": "2026-12-12",
    "theme": {
      "palette": {
        "light": "#c5b696",
        "dark": "#333137"
      },
      "poster": null
    },
    "evidence": [
      {
        "orianeId": "cnt_4555ea2e7c42e2b6d379a617ec9b",
        "platform": "youtube",
        "creator": "robloxkr",
        "views": 2955,
        "publishedAt": "2026-11-16T08:35:30.000Z",
        "url": "https://www.youtube.com/watch?v=V1-rs0zbQt4",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/V1-rs0zbQt4?start=81",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/V1-rs0zbQt4/58_81.80.b7d46110ef39e322f7151bf295a7b4b0.2453236_2542939.webp",
        "cueSeconds": 81,
        "clue": "The red gown and palace appear in a stylized environment with crisp, uniform edges.",
        "relevance": "The caption invites viewers to play the mini-game for themselves.",
        "primaryContext": "A promotion for a mini-game in the world of The Remarried Empress shows an avatar runway.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "The red gown and palace appear in a stylized environment with crisp, uniform edges.",
            "timestampSeconds": 81.8
          }
        ],
        "connectionToAnswer": "The caption invites viewers to play the mini-game for themselves.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_170979a8389e7e9a8e8823c3429b",
        "platform": "youtube",
        "creator": "jmoconfidential",
        "views": 4521,
        "publishedAt": "2026-11-05T10:40:06.000Z",
        "url": "https://www.youtube.com/watch?v=nAkLSZRxqgg",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/nAkLSZRxqgg?start=39",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/nAkLSZRxqgg/8_39.40.06ffc5df65266900980892605afd22d4.3648994_3735173.webp",
        "cueSeconds": 39,
        "clue": "Onlookers sit behind the live model, with foliage and stage lights above them.",
        "relevance": "The reporter and caption identify the occasion as the real Sydney runway show.",
        "primaryContext": "A reporter attends CHANEL’s physical Cruise show in Sydney.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "Onlookers sit behind the live model, with foliage and stage lights above them.",
            "timestampSeconds": 39.4
          }
        ],
        "connectionToAnswer": "The reporter and caption identify the occasion as the real Sydney runway show.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      },
      {
        "orianeId": "cnt_9dd5c4c49ed61e8014e0c5ec5f58",
        "platform": "youtube",
        "creator": "miamitvhd",
        "views": 2868,
        "publishedAt": "2026-11-28T18:45:18.000Z",
        "url": "https://www.youtube.com/watch?v=cjD-udxJVtA",
        "playbackUrl": "https://www.youtube-nocookie.com/embed/cjD-udxJVtA?start=26",
        "thumbnailUrl": "https://social-catalog-static.oriane.xyz/oriane-frames/youtube/cjD-udxJVtA/18_26.00.webp",
        "cueSeconds": 26,
        "clue": "A model crosses a lit floor; spectators line the darkened sides.",
        "relevance": "Miami TV describes this as footage from its physical Halloween Runway Night.",
        "primaryContext": "Miami TV films models at a Halloween runway event.",
        "evidence": [
          {
            "kind": "visual",
            "excerpt": "A model crosses a lit floor; spectators line the darkened sides.",
            "timestampSeconds": 26
          }
        ],
        "connectionToAnswer": "Miami TV describes this as footage from its physical Halloween Runway Night.",
        "role": "primary",
        "leakRisk": "high",
        "revealStage": {
          "creator": "reveal",
          "url": "reveal",
          "playbackUrl": "reveal",
          "publishedAt": "reveal",
          "primaryContext": "reveal",
          "evidence": "reveal",
          "relevance": "reveal",
          "connectionToAnswer": "reveal"
        }
      }
    ],
    "explanations": {
      "summary": "The palace runway is part of a mini-game in the PRISM Runway Show promotion. The Sydney and Miami clips show physical runway events.",
      "byEvidenceId": {
        "cnt_4555ea2e7c42e2b6d379a617ec9b": "The caption invites viewers to play the mini-game for themselves.",
        "cnt_170979a8389e7e9a8e8823c3429b": "The reporter and caption identify the occasion as the real Sydney runway show.",
        "cnt_9dd5c4c49ed61e8014e0c5ec5f58": "Miami TV describes this as footage from its physical Halloween Runway Night."
      }
    },
    "verificationUrl": "https://www.youtube.com/watch?v=V1-rs0zbQt4"
  }
];
