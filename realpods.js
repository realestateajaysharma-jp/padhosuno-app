/* REAL podcast episodes — taken live from official RSS feeds (BBC/NPR/TED/Monegraph/Blubrry enclosures). App RSS se fresh episodes pull karke inko replace karta hai. */
const REAL_FALLBACK=[
 {
  "id": "real1",
  "title": "BBC Hindi — विवेचना",
  "host": "विवेचना",
  "cat": "News",
  "lang": "hi",
  "desc": "विवेचना: व्यक्तियों, विषयों या घटनाओं की गहरी पड़ताल करने वाला कार्यक्रम. रेहान फ़ज़ल इसे हर शुक्रवार को प्रस्तुत करते हैं",
  "icon": "🇮🇳",
  "feed": "https://podcasts.files.bbci.co.uk/p0552909.rss",
  "episodes": [
   {
    "title": "पानीपत की पहली लड़ाई, जिसने रखी भारत में मुग़ल शासन की नींव",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0nf1lsx.mp3",
    "dur": "796",
    "id": "real1_e1",
    "showId": "real1"
   },
   {
    "title": "जब 400 से अधिक डाकुओं ने जयप्रकाश नारायण के सामने डाले हथियार",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0ncql1l.mp3",
    "dur": "884",
    "id": "real1_e2",
    "showId": "real1"
   },
   {
    "title": "सऊदी अरब के शाह फ़ैसल को उनके भतीजे ने मारी थी गोली",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0nbqn26.mp3",
    "dur": "886",
    "id": "real1_e3",
    "showId": "real1"
   }
  ],
  "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0nf1lsx.mp3",
  "colors": [
   "#7C2D12",
   "#DC2626"
  ]
 },
 {
  "id": "real2",
  "title": "BBC Global News Podcast",
  "host": "Global News Podcast",
  "cat": "News",
  "lang": "en",
  "desc": "The Global News Podcast brings you the breaking news you need to hear, as it happens. Listen for the latest headlines and current affairs from around the wor",
  "icon": "🌍",
  "feed": "https://podcasts.files.bbci.co.uk/p02nq0gn.rss",
  "episodes": [
   {
    "title": "G20 wraps but AI and Ukraine divisions remain",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0pth15r.mp3",
    "dur": "1779",
    "id": "real2_e1",
    "showId": "real2"
   },
   {
    "title": "Russia and Ukraine begin largest prisoner exchange",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0ptdd5f.mp3",
    "dur": "1866",
    "id": "real2_e2",
    "showId": "real2"
   },
   {
    "title": "G20 summit overshadowed by Putin video call",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0pt94hq.mp3",
    "dur": "1581",
    "id": "real2_e3",
    "showId": "real2"
   }
  ],
  "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0pth15r.mp3",
  "colors": [
   "#1E3A8A",
   "#2563EB"
  ]
 },
 {
  "id": "real3",
  "title": "BBC 6 Minute English",
  "host": "6 Minute English",
  "cat": "English",
  "lang": "en",
  "desc": "Learn and practise useful English with clips from programmes around the BBC. Each week, we talk about an interesting topic and learn helpful words and",
  "icon": "🎓",
  "feed": "https://podcasts.files.bbci.co.uk/p02pc9tn.rss",
  "episodes": [
   {
    "title": "The future of Vietnam’s coffee",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0psghlz.mp3",
    "dur": "400",
    "id": "real3_e1",
    "showId": "real3"
   },
   {
    "title": "Is ignoring someone ever OK?",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0pr6j7k.mp3",
    "dur": "373",
    "id": "real3_e2",
    "showId": "real3"
   },
   {
    "title": "Is Gen Z getting less intelligent?",
    "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0ppzxv4.mp3",
    "dur": "402",
    "id": "real3_e3",
    "showId": "real3"
   }
  ],
  "audio": "https://open.live.bbc.co.uk/mediaselector/6/redir/version/2.0/mediaset/audio-nondrm-download-rss-low/proto/http/vpid/p0psghlz.mp3",
  "colors": [
   "#92400E",
   "#F59E0B"
  ]
 },
 {
  "id": "real4",
  "title": "NPR News Now",
  "host": "NPR News Now",
  "cat": "News",
  "lang": "en",
  "desc": "The latest news in five minutes. Updated hourly. Support public media by joining NPR+ at p",
  "icon": "📰",
  "feed": "https://feeds.npr.org/500005/podcast.xml",
  "episodes": [
   {
    "title": "1am ET, December 16 | The latest headlines from NPR",
    "audio": "https://prfx.byspotify.com/e/play.podtrac.com/npr-500005/npr.simplecastaudio.com/368f8510-314e-46f1-8d26-5b87ed6ab6eb/episodes/7c40447a-b581-47d1-bfb0-50c2a7038dbc/audio/128/default.mp3?awCollectionId=368f8510-314e-46f1-8d26-5b87ed6ab6eb&awEpisodeId=7c40447a-b581-47d1-bfb0-50c2a7038dbc&feed=O9WlY7a5&t=podcast&e=nx-s1-20261216-0100-long&p=500005&d=280&size=4586728",
    "dur": "280",
    "id": "real4_e1",
    "showId": "real4"
   },
   {
    "title": "12am ET, December 16 | The latest headlines from NPR",
    "audio": "https://prfx.byspotify.com/e/play.podtrac.com/npr-500005/npr.simplecastaudio.com/368f8510-314e-46f1-8d26-5b87ed6ab6eb/episodes/8d00b98c-e32a-4f50-82c0-6b51f8cfdd1c/audio/128/default.mp3?awCollectionId=368f8510-314e-46f1-8d26-5b87ed6ab6eb&awEpisodeId=8d00b98c-e32a-4f50-82c0-6b51f8cfdd1c&feed=O9WlY7a5&t=podcast&e=nx-s1-20261216-0000-long&p=500005&d=280&size=4586728",
    "dur": "280",
    "id": "real4_e2",
    "showId": "real4"
   },
   {
    "title": "11pm ET, December 15 | The latest headlines from NPR",
    "audio": "https://prfx.byspotify.com/e/play.podtrac.com/npr-500005/npr.simplecastaudio.com/368f8510-314e-46f1-8d26-5b87ed6ab6eb/episodes/760ea50d-affd-43a1-91d7-87860720b1aa/audio/128/default.mp3?awCollectionId=368f8510-314e-46f1-8d26-5b87ed6ab6eb&awEpisodeId=760ea50d-affd-43a1-91d7-87860720b1aa&feed=O9WlY7a5&t=podcast&e=nx-s1-20261215-2300-long&p=500005&d=280&size=4586728",
    "dur": "280",
    "id": "real4_e3",
    "showId": "real4"
   }
  ],
  "audio": "https://prfx.byspotify.com/e/play.podtrac.com/npr-500005/npr.simplecastaudio.com/368f8510-314e-46f1-8d26-5b87ed6ab6eb/episodes/7c40447a-b581-47d1-bfb0-50c2a7038dbc/audio/128/default.mp3?awCollectionId=368f8510-314e-46f1-8d26-5b87ed6ab6eb&awEpisodeId=7c40447a-b581-47d1-bfb0-50c2a7038dbc&feed=O9WlY7a5&t=podcast&e=nx-s1-20261216-0100-long&p=500005&d=280&size=4586728",
  "colors": [
   "#111827",
   "#475569"
  ]
 },
 {
  "id": "real5",
  "title": "TED Talks Daily",
  "host": "TED Talks Daily",
  "cat": "Ideas",
  "lang": "en",
  "desc": "Want TED Talks on the go? Everyday, this feed brings you our latest talks in audio format. Hear thought-provoking ideas on every subject imaginable – from Artif",
  "icon": "💡",
  "feed": "https://feeds.acast.com/public/shows/67587e77c705e441797aff96",
  "episodes": [
   {
    "title": "The 4-billion-year history of sound on Earth | David George Haskell and Matthew Mikkelsen",
    "audio": "https://sphinx.acast.com/p/open/s/67587e77c705e441797aff96/e/6b1c2595cfc38d60f4abd0ef/media.mp3",
    "dur": "48:25",
    "id": "real5_e1",
    "showId": "real5"
   },
   {
    "title": "What we can learn from parents with disabilities | Marjorie Aunos",
    "audio": "https://sphinx.acast.com/p/open/s/67587e77c705e441797aff96/e/6b1c2318cfc38d60f4abd0ee/media.mp3",
    "dur": "17:44",
    "id": "real5_e2",
    "showId": "real5"
   },
   {
    "title": "Sunday Pick: How to host a great dinner party (w/ Phoebe Lapine) | from How to Be a Better Human",
    "audio": "https://sphinx.acast.com/p/open/s/67587e77c705e441797aff96/e/6b187ed833a25be5382e3484/media.mp3",
    "dur": "43:04",
    "id": "real5_e3",
    "showId": "real5"
   }
  ],
  "audio": "https://sphinx.acast.com/p/open/s/67587e77c705e441797aff96/e/6b1c2595cfc38d60f4abd0ef/media.mp3",
  "colors": [
   "#991B1B",
   "#EA580C"
  ]
 },
 {
  "id": "real6",
  "title": "Lex Fridman Podcast",
  "host": "Lex Fridman Podcast",
  "cat": "Science",
  "lang": "en",
  "desc": "Conversations that explore technology, history, philosophy, physics, mathematics, biology, chemistry, engineering, AI, robotics, programming, music, film, art,",
  "icon": "🤖",
  "feed": "https://lexfridman.com/feed/podcast/",
  "episodes": [
   {
    "title": "#506 – Threat of Superintelligent AI and the Future of Human Civilization",
    "audio": "https://media.blubrry.com/takeituneasy/ins.blubrry.com/takeituneasy/lex_ai_daniel_kokotajlo.mp3",
    "dur": "3:48:01",
    "id": "real6_e1",
    "showId": "real6"
   },
   {
    "title": "#505 – GTA 6, Crime, Jewel Heists, Prison, Corrupt Cops, Mafia, Miami & Money",
    "audio": "https://media.blubrry.com/takeituneasy/ins.blubrry.com/takeituneasy/lex_ai_larry_lawton.mp3",
    "dur": "3:26:58",
    "id": "real6_e2",
    "showId": "real6"
   },
   {
    "title": "#504 – Russia-Ukraine War: Putin, Zelenskyy, Drones and the Future of Warfare",
    "audio": "https://media.blubrry.com/takeituneasy/ins.blubrry.com/takeituneasy/lex_ai_preston_stewart_michael_kofman.mp3",
    "dur": "3:01:15",
    "id": "real6_e3",
    "showId": "real6"
   }
  ],
  "audio": "https://media.blubrry.com/takeituneasy/ins.blubrry.com/takeituneasy/lex_ai_daniel_kokotajlo.mp3",
  "colors": [
   "#111827",
   "#7C3AED"
  ]
 },
 {
  "id": "real7",
  "title": "Huberman Lab",
  "host": "Huberman Lab",
  "cat": "Health",
  "lang": "en",
  "desc": "The Huberman Lab podcast is hosted by Andrew Huberman, Ph.D., a neuroscientist and tenured professor in the department of neurobiology, and by courtesy, psychia",
  "icon": "🧠",
  "feed": "https://feeds.megaphone.fm/hubermanlab",
  "episodes": [
   {
    "title": "Maximize Whole-Body Health & Vigor with Science | Dr. Daniel Lieberman",
    "audio": "https://traffic.megaphone.fm/SCIM1139986728.mp3",
    "dur": "8845",
    "id": "real7_e1",
    "showId": "real7"
   },
   {
    "title": "Essentials: The Science of Meditation & Effective Meditation Practices",
    "audio": "https://traffic.megaphone.fm/SCIM3207440159.mp3",
    "dur": "2132",
    "id": "real7_e2",
    "showId": "real7"
   },
   {
    "title": "Master Focus, Learning and Creativity | Dr. Vinod Menon",
    "audio": "https://traffic.megaphone.fm/SCIM2502212506.mp3",
    "dur": "8071",
    "id": "real7_e3",
    "showId": "real7"
   }
  ],
  "audio": "https://traffic.megaphone.fm/SCIM1139986728.mp3",
  "colors": [
   "#134E4A",
   "#0F766E"
  ]
 }
];
