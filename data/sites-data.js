/**
 * Embedded mirror of data/sites.json so the prototype runs cleanly even if opened
 * directly via file:// (without a local HTTP server). When served over HTTP,
 * app.js loads data/sites.json first and falls back to this only if fetch fails.
 */
window.SITE_DATA_FALLBACK = {
  meta: {
    title: "Rajasthan Heritage 360°",
    subtitle: "Crowd-aware heritage discovery and visitor management prototype",
    submissionDate: "23 December 2026",
    dataNotice: "All crowd counts, hourly trends, capacities, and local provider listings in this prototype are simulated or illustrative for demonstration."
  },
  hourLabels: ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM"],
  cities: [
    { id: "jaipur", name: "Jaipur", nickname: "The Pink City", center: { lat: 26.95, lng: 75.83 }, tagline: "Hill forts, mirror palaces and Indo-Saracenic museums" },
    { id: "jodhpur", name: "Jodhpur", nickname: "The Blue City", center: { lat: 26.315, lng: 73.025 }, tagline: "Sunlit cliff fortresses, marble cenotaphs and historic gardens" },
    { id: "bikaner", name: "Bikaner", nickname: "The Red Sandstone City", center: { lat: 28.031, lng: 73.325 }, tagline: "Desert strongholds and ornate Indo-Saracenic palaces" }
  ],
  interests: [
    { id: "forts", label: "Forts & Defences", shortLabel: "Forts" },
    { id: "architecture", label: "Palace Architecture", shortLabel: "Architecture" },
    { id: "museums", label: "Museums & History", shortLabel: "Museums" },
    { id: "views", label: "Scenic Views", shortLabel: "Views" },
    { id: "gardens", label: "Quiet Gardens", shortLabel: "Gardens" }
  ],
  timeOptions: [
    { id: "short", label: "Short Visit", detail: "Up to 2 hours" },
    { id: "half-day", label: "Half Day", detail: "3 to 4 hours" },
    { id: "full-day", label: "Full Day", detail: "5+ hours" }
  ],
  sites: [
    {
      id: "amber-fort",
      name: "Amber Fort (Amer Fort)",
      shortName: "Amber Fort",
      city: "jaipur",
      cityName: "Jaipur",
      category: "fort",
      categoryLabel: "Hill Fort",
      featured: true,
      image: "assets/images/amber-fort.jpg",
      tags: ["forts", "architecture", "views"],
      coords: { lat: 26.9859, lng: 75.8507 },
      open: true,
      capacity: 1200,
      currentVisitors: 820,
      hourlyFootfall: [340, 560, 740, 820, 910, 790, 680, 590, 420],
      avgVisitHours: 3.0,
      bestTime: "8:00 AM – 10:00 AM or late afternoon after 3:30 PM",
      timings: "8:00 AM – 5:30 PM (daily daytime); evening light & sound show starts after sunset",
      tickets: {
        indianAdult: "₹200",
        indianStudent: "₹100 (valid ID)",
        foreignAdult: "₹1,000",
        foreignStudent: "₹500 (valid ID)",
        compositeNote: "Jaipur 2-day composite ticket available via Rajasthan OBMS",
        freeNote: "Free for children under 7; free entry on Rajasthan Day (30 Mar), World Heritage Day (18 Apr), World Museum Day (18 May), World Tourism Day (27 Sep)"
      },
      officialSource: "Rajasthan Tourism / OBMS (obms-tourist.rajasthan.gov.in)",
      officialUrl: "https://obms-tourist.rajasthan.gov.in/",
      summary: "A UNESCO World Heritage hill fort-palace built of red sandstone and marble overlooking Maota Lake.",
      history: [
        "Modern palace construction at Amber Fort was initiated in 1592 by Raja Man Singh I, a trusted general in Mughal Emperor Akbar's court and one of the Navaratnas.",
        "Successive Kachwaha rulers including Mirza Raja Jai Singh I and Sawai Jai Singh II expanded its courtyards over nearly two centuries before the capital moved to Jaipur in 1727.",
        "In 2013, Amber Fort was inscribed as a UNESCO World Heritage Site under the 'Hill Forts of Rajasthan' serial nomination."
      ],
      highlights: [
        "Sheesh Mahal (Mirror Palace) featuring intricate convex glass inlay",
        "Diwan-e-Aam and Diwan-e-Khas audience halls blending Rajput and Mughal styles",
        "Ganesh Pol frescoed gateway leading into the private palaces",
        "Sukh Niwas passive water-channel cooling courtyard"
      ],
      visitorTip: "Peak queue pressure builds between 11:00 AM and 2:00 PM. If occupancy turns High, Jaigarh Fort on the ridge above offers a connected, quieter fortress experience.",
      localExperiences: [
        { name: "Meena Heritage Walkers Collective", role: "Licensed walking guides · Amer town", detail: "90-minute stepwell and old-town trail outside the main fort courtyard.", price: "From ₹600 / group", example: true },
        { name: "Kagzi Handmade Paper Workshop", role: "Artisan cooperative · Sanganer / Amer route", detail: "Hands-on block printing and cotton-rag paper making demonstration.", price: "₹350 / visitor", example: true }
      ]
    },
    {
      id: "jaigarh-fort",
      name: "Jaigarh Fort",
      shortName: "Jaigarh Fort",
      city: "jaipur",
      cityName: "Jaipur",
      category: "fort",
      categoryLabel: "Hill Fort",
      featured: true,
      image: "assets/images/jaigarh-fort.jpg",
      tags: ["forts", "views", "museums", "architecture"],
      coords: { lat: 26.9847, lng: 75.8454 },
      open: true,
      capacity: 800,
      currentVisitors: 235,
      hourlyFootfall: [95, 165, 210, 235, 260, 240, 220, 195, 120],
      avgVisitHours: 2.5,
      bestTime: "9:00 AM – 11:30 AM or 3:30 PM – 5:30 PM for valley breezes",
      timings: "9:00 AM – 6:30 PM (daily; last entry 6:00 PM)",
      tickets: {
        indianAdult: "₹200",
        indianStudent: "₹100 (valid ID)",
        foreignAdult: "Check counter on-site",
        foreignStudent: "₹100 (ages 5–12 / eligible concession)",
        compositeNote: "Entry includes fort grounds, museum, cannon displays & Sculpture Park. Licensed guides: ₹400 (1–4 pax), ₹500 (5–10 pax), ₹600 (10–15 pax).",
        freeNote: "Caretaker free for wheelchair users & visually impaired visitors."
      },
      officialSource: "Jaigarh Public Charitable Trust (jaigarh.co)",
      officialUrl: "https://jaigarh.co/",
      summary: "The 'Fort of Victory' perched on Cheel ka Teela (Hill of Eagles), home to the legendary Jaivana Cannon and vast panoramic ridge views.",
      history: [
        "Built in 1726 by Maharaja Sawai Jai Singh II (the founder of Jaipur) on earlier Aravalli fortifications overlooking Amber Fort and Maota Lake.",
        "Engineered as a formidable military stronghold rather than a royal residence, its thick red sandstone ramparts and watchtowers were never conquered by any invading army.",
        "Connected directly to Amber Fort below by fortified underground passages, allowing safe emergency retreat. It opened to the public as a museum in July 1983."
      ],
      highlights: [
        "Jaivana Cannon — cast in 1720 inside the fort foundry, renowned as one of the world's largest cannons on wheels",
        "Ancient rainwater harvesting tanks and massive elevated stone reservoir network",
        "Armoury museum displaying Rajput swords, shields, matchlocks and medieval foundry tools",
        "Subterranean defensive corridor linking the upper ridge toward Amber Fort"
      ],
      visitorTip: "Usually far calmer than Amber Fort while offering equally dramatic Aravalli vistas. Ideal half-day fort alternative when Amber reaches alert levels.",
      audio: {
        title: "Welcome to Jaigarh: The Fort of Victory",
        duration: "1:05",
        scriptEn: "Welcome to Jaigarh Fort, perched high on Cheel ka Teela, the Hill of Eagles. Completed in 1726 by Maharaja Sawai Jai Singh II, this red sandstone stronghold protected Amber Fort below through secret subterranean passages. Walk ahead to inspect the monumental Jaivana Cannon, cast in 1720 inside the fort's own foundry, and pause by the Diya Burj watchtower for sweeping views across the Aravalli hills.",
        scriptHi: "जयगढ़ किले में आपका स्वागत है, जो चील का टीला पहाड़ी की ऊंचाई पर स्थित है। महाराजा सवाई जय सिंह द्वितीय द्वारा 1726 में पूर्ण कराया गया यह लाल बलुआ पत्थर का दुर्ग भूमिगत सुरंगों के माध्यम से नीचे स्थित आमेर किले की रक्षा करता था। आगे बढ़कर 1720 में यहाँ की अपनी ढलाईशाला में निर्मित विशाल जयबाण तोप को देखें और अरावली की वादियों का मनमोहक दृश्य निहारने के लिए दीया बुर्ज पर रुकें।"
      },
      hindi: {
        name: "जयगढ़ किला (विजय दुर्ग)",
        categoryLabel: "पहाड़ी किला",
        summary: "चील का टीला पर स्थित 'विजय का किला', जो प्रसिद्ध जयबाण तोप और अरावली के विहंगम दृश्यों के लिए जाना जाता है।",
        timings: "सुबह 9:00 बजे – शाम 6:30 बजे (प्रतिदिन; अंतिम प्रवेश शाम 6:00 बजे)",
        bestTime: "सुबह 9:00 – 11:30 बजे या दोपहर 3:30 – 5:30 बजे",
        ticketsLabel: "प्रवेश शुल्क (भारतीय वयस्क ₹200 | छात्र / बच्चे ₹100)",
        history: [
          "जयपुर के संस्थापक महाराजा सवाई जय सिंह द्वितीय ने 1726 में आमेर किले और मावठा झील के ऊपर स्थित पुरानी किलेबंदी पर आज का विशाल जयगढ़ दुर्ग बनवाया।",
          "यह एक राजसी निवास के बजाय मुख्यतः एक अजेय सैन्य दुर्ग था। इसकी मोटी प्राचीरों और पहरा मीनारों के कारण इतिहास में कोई भी आक्रमणकारी इसे जीत नहीं सका।",
          "आपात स्थिति में सुरक्षित निकासी के लिए यह भूमिगत मार्गों द्वारा आमेर किले से जुड़ा है। इसे जुलाई 1983 में आम पर्यटकों के लिए खोला गया।"
        ],
        highlights: [
          "जयबाण तोप — 1720 में यहीं ढाली गई, पहियों पर स्थित विश्व की सबसे बड़ी तोपों में से एक",
          "प्राचीन वर्षा जल संचयन प्रणाली और विशाल पत्थर के जलाशय",
          "शस्त्रागार संग्रहालय — राजपूत तलवारें, ढालें और मध्यकालीन युद्ध सामग्री",
          "आमेर की ओर जाने वाले सुरक्षित भूमिगत सुरंग मार्ग"
        ],
        visitorTip: "आमेर किले की तुलना में यहाँ भीड़ आमतौर पर काफी कम होती है। आधे दिन के किला भ्रमण के लिए यह एक उत्कृष्ट और शांत विकल्प है।"
      },
      localExperiences: [
        { name: "Rajeshwar Singh — Heritage Storyteller", role: "Approved guide · Jaigarh ridge", detail: "Specialises in Rajput artillery engineering and Jaipur's medieval water systems.", price: "₹400 / small group (1–4)", example: true },
        { name: "Aravalli Brass & Lac Artisan Stall", role: "Local craft collective · Fort courtyard approach", detail: "Traditional lac bangle demonstrations and brass miniatures crafted by nearby families.", price: "Souvenirs from ₹150", example: true }
      ]
    },
    {
      id: "nahargarh-fort",
      name: "Nahargarh Fort",
      shortName: "Nahargarh Fort",
      city: "jaipur",
      cityName: "Jaipur",
      category: "fort",
      categoryLabel: "Hill Fort",
      featured: false,
      image: "assets/images/nahargarh-fort.jpg",
      tags: ["forts", "views", "architecture"],
      coords: { lat: 26.9373, lng: 75.8155 },
      open: true,
      capacity: 700,
      currentVisitors: 395,
      hourlyFootfall: [140, 220, 310, 395, 360, 330, 440, 560, 520],
      avgVisitHours: 2.0,
      bestTime: "10:00 AM – 12:30 PM (quieter) or golden hour for city panoramas",
      timings: "10:00 AM – 5:30 PM (palace daytime entry; outer ridge open later)",
      tickets: {
        indianAdult: "₹100",
        indianStudent: "₹50 (valid ID)",
        foreignAdult: "₹600",
        foreignStudent: "₹300 (valid ID)",
        compositeNote: "Included in Jaipur Rajasthan Tourism 2-day composite ticket.",
        freeNote: "Free for children under 7 years."
      },
      officialSource: "Rajasthan Tourism (tourism.rajasthan.gov.in)",
      officialUrl: "https://www.tourism.rajasthan.gov.in/",
      summary: "Aravalli ridge citadel overlooking the Pink City, famous for Madhavendra Bhawan's symmetrical suites and sweeping views.",
      history: [
        "Built in 1734 by Maharaja Sawai Jai Singh II to form Jaipur's northern defensive ring alongside Amber and Jaigarh forts.",
        "Expanded in 1868 under Maharaja Sawai Ram Singh II with the addition of the ochre Madhavendra Bhawan palace wing."
      ],
      highlights: [
        "Madhavendra Bhawan with twelve interconnected royal suites and frescoed corridors",
        "Open rampart terraces commanding panoramic views of Jaipur's walled city",
        "Historic stepwell (baori) designed to capture monsoon runoff"
      ],
      visitorTip: "Expect evening sunset crowds; morning and midday slots are usually spacious and pleasant.",
      localExperiences: [
        { name: "Pink City Sunrise Cyclists", role: "Community tour group · Nahargarh ghat road", detail: "Guided morning ascent with local chai stop overlooking the walled city.", price: "₹750 / rider", example: true }
      ]
    },
    {
      id: "albert-hall",
      name: "Albert Hall Museum",
      shortName: "Albert Hall",
      city: "jaipur",
      cityName: "Jaipur",
      category: "museum",
      categoryLabel: "Museum",
      featured: false,
      image: "assets/images/albert-hall.jpg",
      tags: ["museums", "architecture", "gardens"],
      coords: { lat: 26.9118, lng: 75.8195 },
      open: true,
      capacity: 600,
      currentVisitors: 210,
      hourlyFootfall: [80, 145, 190, 210, 225, 200, 185, 160, 110],
      avgVisitHours: 1.5,
      bestTime: "9:00 AM – 11:30 AM or illuminated evening shift (7:00 PM – 10:00 PM)",
      timings: "9:00 AM – 5:00 PM (day shift); 7:00 PM – 10:00 PM (night shift, separate ticket)",
      tickets: {
        indianAdult: "₹50 – ₹100",
        indianStudent: "₹20 (valid ID)",
        foreignAdult: "₹300 – ₹600",
        foreignStudent: "₹150 (valid ID)",
        compositeNote: "Included in Jaipur composite pass.",
        freeNote: "Free for children under 7 years."
      },
      officialSource: "Rajasthan Tourism (tourism.rajasthan.gov.in)",
      officialUrl: "https://www.tourism.rajasthan.gov.in/",
      summary: "Rajasthan's oldest museum set in Ram Niwas Garden — an Indo-Saracenic showcase of paintings, metalwork, textiles and royal artefacts.",
      history: [
        "Designed by Sir Samuel Swinton Jacob, its foundation stone was laid in 1876 and it opened as a public museum in 1887.",
        "Showcases historic carpets, miniature paintings, pottery, arms, ivory carvings and an ancient Egyptian mummy."
      ],
      highlights: [
        "Sandstone Indo-Saracenic domes, arches and painted exterior corridors",
        "Miniature painting galleries and historic Persian carpet halls",
        "Ram Niwas Garden forecourt illuminated warmly after dusk"
      ],
      visitorTip: "A calm indoor refuge during midday heat or when outdoor hill forts turn crowded.",
      localExperiences: [
        { name: "Bapu Bazaar Blue Pottery Demo", role: "Artisan studio · Near Ram Niwas Garden", detail: "Short visit to a traditional Jaipur blue-pottery kiln and hand-painting bench.", price: "₹250 / visitor", example: true }
      ]
    },
    {
      id: "mehrangarh-fort",
      name: "Mehrangarh Fort",
      shortName: "Mehrangarh Fort",
      city: "jodhpur",
      cityName: "Jodhpur",
      category: "fort",
      categoryLabel: "Hill Fort",
      featured: true,
      image: "assets/images/mehrangarh-fort.jpg",
      tags: ["forts", "architecture", "views", "museums"],
      coords: { lat: 26.2980, lng: 73.0189 },
      open: true,
      capacity: 1400,
      currentVisitors: 940,
      hourlyFootfall: [310, 580, 810, 940, 1020, 960, 830, 620, 390],
      avgVisitHours: 3.0,
      bestTime: "9:00 AM – 10:30 AM before midday coach arrivals",
      timings: "9:00 AM – 5:00 PM (daily; ticket sales close sharply at 5:00 PM)",
      tickets: {
        indianAdult: "₹200",
        indianStudent: "₹100 (students / senior citizens)",
        foreignAdult: "₹800 (includes audio guide)",
        foreignStudent: "₹500 (valid ID)",
        compositeNote: "Optional elevator: ₹50 one-way. Domestic audio guide: ₹180 (concession ₹120). Human guides: ₹500 (1–4 pax).",
        freeNote: "Free entry on Jodhpur Foundation Day (12 May); elevator charges still apply."
      },
      officialSource: "Mehrangarh Museum Trust (mehrangarh.org)",
      officialUrl: "https://www.mehrangarh.org/",
      summary: "One of India's grandest cliffside citadels rising 400 feet above Jodhpur's Blue City, founded in 1459 by Rao Jodha.",
      history: [
        "In 1459, Rao Jodha relocated the Rathore capital from Mandore to the volcanic hill Bhapurcheeria, laying the foundation of Mehrangarh ('Fort of the Sun').",
        "Expanded across five centuries by successive Rathore rulers including Maldeo, Ajit Singh and Man Singh, adding towering walls up to 120 ft high and seven fortified gates.",
        "Managed today by the Mehrangarh Museum Trust, preserving royal palanquins, arms, costumes and Marwar miniature paintings."
      ],
      highlights: [
        "Seven monumental gates including Jai Pol (1806) and Fattehpol",
        "Moti Mahal, Phool Mahal and Sheesh Mahal sandstone palace chambers",
        "Sweeping blue-rooftop panoramas across old Jodhpur",
        "Curated museum galleries housed inside original royal courtyards"
      ],
      visitorTip: "Peak bottlenecks occur at the palace galleries between 11:30 AM and 2:30 PM. Jaswant Thada is just minutes away and offers tranquil marble gardens.",
      localExperiences: [
        { name: "Navchowkiya Blue-Lane Heritage Walk", role: "Community guides · Old City below the fort", detail: "Stepwells, carved havelis and indigo-washed lanes led by local residents.", price: "₹500 / visitor", example: true },
        { name: "Marwar Miniature Painting Studio", role: "Family workshop · Clock Tower quarter", detail: "Natural mineral pigment demonstration and postcard painting session.", price: "₹400 / visitor", example: true }
      ]
    },
    {
      id: "jaswant-thada",
      name: "Jaswant Thada",
      shortName: "Jaswant Thada",
      city: "jodhpur",
      cityName: "Jodhpur",
      category: "architecture",
      categoryLabel: "Marble Cenotaph",
      featured: false,
      image: "assets/images/jaswant-thada.jpg",
      tags: ["architecture", "views", "gardens"],
      coords: { lat: 26.3023, lng: 73.0218 },
      open: true,
      capacity: 350,
      currentVisitors: 115,
      hourlyFootfall: [50, 85, 105, 115, 120, 110, 105, 95, 60],
      avgVisitHours: 1.0,
      bestTime: "9:00 AM – 11:00 AM when translucent marble glows softly",
      timings: "9:00 AM – 5:00 PM (daily)",
      tickets: {
        indianAdult: "₹50",
        indianStudent: "Check counter on-site",
        foreignAdult: "₹100",
        foreignStudent: "Check counter on-site",
        compositeNote: "Managed alongside Mehrangarh Museum Trust heritage circuit.",
        freeNote: "Located minutes away from Mehrangarh Fort main road."
      },
      officialSource: "Mehrangarh Museum Trust (mehrangarh.org)",
      officialUrl: "https://www.mehrangarh.org/",
      summary: "A serene white-marble royal cenotaph beside a reflective lake, celebrated as the 'Taj Mahal of Marwar'.",
      history: [
        "Built in 1899 in memory of Maharaja Jaswant Singh II by his son Maharaja Sardar Singh.",
        "Crafted from thinly carved sheets of white Makrana marble that glow warmly in morning and late-afternoon light."
      ],
      highlights: [
        "Delicate lattice-carved marble domes and courtyard pavilions",
        "Tranquil lakeside garden with clear sightlines back toward Mehrangarh",
        "Portraits of Marwar rulers inside the main cenotaph hall"
      ],
      visitorTip: "Pairs effortlessly with Mandore Gardens when Mehrangarh Fort hits peak capacity.",
      localExperiences: [
        { name: "Manganiyar Folk Courtyard Session", role: "Local musicians · Near lakeside terrace", detail: "Short acoustic introduction to Rajasthani kamaicha and dholak traditions.", price: "Optional tip / ₹200", example: true }
      ]
    },
    {
      id: "mandore-gardens",
      name: "Mandore Gardens",
      shortName: "Mandore Gardens",
      city: "jodhpur",
      cityName: "Jodhpur",
      category: "gardens",
      categoryLabel: "Heritage Garden",
      featured: false,
      image: "assets/images/mandore-gardens.jpg",
      tags: ["gardens", "architecture", "museums"],
      coords: { lat: 26.3505, lng: 73.0363 },
      open: true,
      capacity: 900,
      currentVisitors: 260,
      hourlyFootfall: [110, 180, 230, 260, 240, 220, 290, 380, 410],
      avgVisitHours: 2.0,
      bestTime: "8:30 AM – 11:00 AM or late afternoon 4:00 PM – 6:30 PM",
      timings: "8:00 AM – 8:00 PM (daily garden access)",
      tickets: {
        indianAdult: "Free (gardens); ₹50 Mandore Museum",
        indianStudent: "Free (gardens)",
        foreignAdult: "Free (gardens); ₹50 Mandore Museum",
        foreignStudent: "Free (gardens)",
        compositeNote: "Wide landscaped grounds ideal for families seeking open breathing space.",
        freeNote: "Garden entry is free for all visitors."
      },
      officialSource: "Rajasthan Tourism / Local Heritage Circuit",
      officialUrl: "https://www.tourism.rajasthan.gov.in/",
      summary: "Marwar's ancient capital featuring soaring red sandstone temple-style cenotaphs (devals) surrounded by terraced lawns.",
      history: [
        "Served as the capital of the Rathore rulers until Rao Jodha shifted the seat to Mehrangarh and founded Jodhpur in 1459.",
        "Its royal cenotaphs depart from standard domes, rising like spire-crowned sandstone temples amid centuries-old rock terraces."
      ],
      highlights: [
        "Row of monumental red sandstone chhatris and devals of Marwar Maharajas",
        "Hall of Heroes rock-cut sculptures and small local history museum",
        "Shaded step gardens and quiet picnic terraces"
      ],
      visitorTip: "Large open capacity makes Mandore an excellent pressure-relief recommendation for Jodhpur afternoons.",
      localExperiences: [
        { name: "Mandore Terracotta Artisans", role: "Village craft lane · Mandore market", detail: "Hand-thrown clay lamps and painted folk figurines from local potters.", price: "From ₹120", example: true }
      ]
    },
    {
      id: "junagarh-fort",
      name: "Junagarh Fort",
      shortName: "Junagarh Fort",
      city: "bikaner",
      cityName: "Bikaner",
      category: "fort",
      categoryLabel: "Desert Fort",
      featured: false,
      image: "assets/images/junagarh-fort.jpg",
      tags: ["forts", "architecture", "museums"],
      coords: { lat: 28.0222, lng: 73.3180 },
      open: true,
      capacity: 750,
      currentVisitors: 420,
      hourlyFootfall: [140, 260, 380, 420, 450, 390, 320, 240, 120],
      avgVisitHours: 2.5,
      bestTime: "10:00 AM – 12:00 PM",
      timings: "10:00 AM – 4:30 PM (daily)",
      tickets: {
        indianAdult: "₹50 – ₹100",
        indianStudent: "Concession available (valid ID)",
        foreignAdult: "₹300 – ₹400",
        foreignStudent: "Check counter on-site",
        compositeNote: "Includes museum courtyard circuit; camera fees apply separately.",
        freeNote: "Guided circuit rotates visitors calmly through inner palaces."
      },
      officialSource: "Rajasthan Tourism / Fort Museum Board",
      officialUrl: "https://www.tourism.rajasthan.gov.in/",
      summary: "Rare plains-level desert fortress completed in 1594 under Raja Rai Singh, known for richly carved courtyards and gold-leaf interiors.",
      history: [
        "Constructed between 1589 and 1594 under Prime Minister Karan Chand during the reign of Raja Rai Singh (6th ruler of Bikaner).",
        "Originally named Chintamani and later renamed Junagarh ('Old Fort') in the early 20th century after the royal family moved to Lalgarh Palace."
      ],
      highlights: [
        "Anup Mahal, Chandra Mahal and Badal Mahal painted palace halls",
        "Intricate red sandstone jharokha balconies and moat defences",
        "Historic armoury and royal ceremonial collections"
      ],
      visitorTip: "If midday palace queues build up, Lalgarh Palace is just 2.5 km north with generous Indo-Saracenic grounds.",
      localExperiences: [
        { name: "Bikaner Usta Art Studio", role: "Master craft family · Old city", detail: "Live demonstration of gold-leaf camel-hide and wood miniature gilding.", price: "₹300 / visitor", example: true }
      ]
    },
    {
      id: "lalgarh-palace",
      name: "Lalgarh Palace",
      shortName: "Lalgarh Palace",
      city: "bikaner",
      cityName: "Bikaner",
      category: "architecture",
      categoryLabel: "Palace & Museum",
      featured: false,
      image: "assets/images/lalgarh-palace.jpg",
      tags: ["architecture", "museums", "gardens"],
      coords: { lat: 28.0410, lng: 73.3316 },
      open: true,
      capacity: 450,
      currentVisitors: 130,
      hourlyFootfall: [55, 90, 115, 130, 145, 135, 120, 100, 65],
      avgVisitHours: 1.5,
      bestTime: "10:00 AM – 1:00 PM or 3:30 PM – 5:00 PM",
      timings: "10:00 AM – 5:30 PM (museum wings; heritage hotel section restricted)",
      tickets: {
        indianAdult: "₹10 – ₹60 (Sri Sadul Museum wings)",
        indianStudent: "Concession at counter",
        foreignAdult: "₹20 – ₹100+",
        foreignStudent: "Check counter on-site",
        compositeNote: "Portions operate as a heritage hotel; museum wings and palace lawns welcome day visitors.",
        freeNote: "Tranquil sandstone courtyards with minimal queues."
      },
      officialSource: "Rajasthan Tourism / Sri Sadul Museum",
      officialUrl: "https://www.tourism.rajasthan.gov.in/",
      summary: "Ornate red sandstone Indo-Saracenic palace built between 1902 and 1926 for Maharaja Ganga Singh, famed for delicate jali screens.",
      history: [
        "Commissioned for Maharaja Ganga Singh (reigned 1887–1943) and designed by Sir Samuel Swinton Jacob as a modern royal residence outside Junagarh Fort.",
        "Combines Rajputana carving traditions with European courtyard planning and houses the Sri Sadul Museum."
      ],
      highlights: [
        "Hand-carved red sandstone latticework (jali) verandahs",
        "Sri Sadul Museum showcasing royal archives and photographs",
        "Quiet manicured courtyard lawns offering relief from peak fort rushes"
      ],
      visitorTip: "A peaceful architectural companion to Junagarh Fort — rarely exceeds 40% occupancy.",
      localExperiences: [
        { name: "Bikaner Culinary Heritage Walk", role: "Local food guide · Station Road & Old Gate", detail: "Tasting tour covering traditional bhujia craft and historic sweetmakers.", price: "₹450 / visitor", example: true }
      ]
    }
  ]
};
