window.PORTFOLIO = {
  name: "Alexander Cannuli",
  tagline: "Game Developer & QA Tester",
  blurb: "Game developer and Computing Science student at SFU who loves making games and breaking them, finding glitches (sometimes on purpose, sometimes not), and making stuff out of unintended effects. Forever obsessing over the small details. Fluent in C#, catching bugs, circuit bending, and corrupting data.",
  quick: [ {
    label: "GitHub",
    href: "https://github.com/mononomori"
  }, {
    label: "itch.io",
    href: "https://itch.io/profile/mononomori"
  }, {
    label: "Instagram",
    href: "https://www.instagram.com/mono.mori.jpg/"
  } ],
  links: [ {
    label: "Email",
    href: "mailto:mac42@sfu.ca",
    text: "mac42@sfu.ca"
  }, {
    label: "GitHub",
    href: "https://github.com/mononomori",
    text: "github.com/mononomori"
  }, {
    label: "LinkedIn",
    href: "https://linkedin.com/in/alex-croft-cannuli",
    text: "linkedin.com/in/alex-croft-cannuli"
  } ],
  qa: {
    title: "Bram",
    studio: "Bramvale Studios",
    role: "QA Playtester (Volunteer)",
    dates: "2024 - Present",
    href: "https://www.bramvale.com/",
    intro: "Volunteer QA on Bram, a narrative fantasy roguelike from {studio}, a three-person team. A closer look at one bug, from discovery to write-up.",
    bug: {
      summary: "Player can backtrack into the first tutorial area through a gap under the east and west gates",
      fields: [ [ "Component", "Level collision / tutorial gates" ], [ "Environment", "Linux build" ], [ "Steps", "1. Leave the first tutorial area.\n2. Walk to the bottom of the east or west gate.\n3. Move down along the gate through the gap at its base." ], [ "Expected", "The gates block the way back, so the first tutorial area stays inaccessible." ], [ "Actual", "The player slips through the gap and walks back into the first tutorial area." ], [ "Evidence", "Video, 0:25" ] ],
      video: "assets/bram-backtrack-web.mp4",
      poster: "assets/bram-backtrack.webp"
    }
  },
  games: [ {
    title: "Bomba Kart",
    role: "Gameplay Programmer",
    engine: "Unity & C#",
    event: "GMTK Game Jam 2026 · 4 days",
    href: "https://cduralde.itch.io/bomba-kart",
    img: "assets/bomba_kart-400.webp",
    color: "#d2738a",
    desc: "A racing and arena game made for GMTK Game Jam 2026 (theme: count down). On your piggy day out you end up in a dimension where drivers fight to survive, and you have to reach the active safe zone before the timer runs out.",
    part: "The AI racers, from picking what to go for on the track to jumping over obstacles they can clear, and the Linux build."
  }, {
    title: "SugarHIGH",
    role: "Lead Programmer",
    engine: "Unreal Engine (Blueprints)",
    event: "Buddy Up Jam: Winter 2024 · 7 days",
    href: "https://slurmsmckenzie.itch.io/sugarhigh",
    repo: "https://github.com/mononomori/SugarCube",
    img: "assets/sugarhigh-logo.png",
    logo: true,
    color: "#b4befe",
    desc: "A physics platformer where you play a sugar cube, switching between forms that each move differently, like a gum form that floats.",
    part: "The movement, camera and jumping, and switching forms without losing momentum."
  }, {
    title: "DaikonScramble",
    role: "Lead Developer",
    engine: "Unity & C#",
    event: "daikonsoft · in development",
    href: "https://daikonsoft.ca",
    repo: "https://github.com/daikonsoft/DaikonScramble",
    img: "assets/pearl-avatar.webp",
    color: "#e4c9af",
    desc: "A bunny platform beat-'em-up: fight off waves of enemies while an elevator takes you down a bottomless burrow.",
    part: "Every gameplay system. Art by electronelle."
  }, {
    title: "After Hours",
    role: "Lead Developer",
    engine: "Twine (SugarCube)",
    event: "IAT 210 · 4-person team",
    href: "sites/after-hours/",
    img: "assets/after-hours.webp",
    color: "#e4c9af",
    desc: "A horror story set in SFU's Academic Quadrangle. You fall asleep in a study area and wake at 1:13 AM: fog has sealed the campus, and something tall and humming is moving through it. A flashlight with limited battery, security camera feeds and a hand-drawn map help you survive. Runs take 10 to 15 minutes, with 6 endings.",
    part: null,
    warn: "Contains jump scares, flashing and loud sounds; Reduce effects turns them off."
  }, {
    title: "Stewart's Dilemma",
    role: null,
    engine: "Twine (SugarCube)",
    event: "CMPT 376W · 3-person team",
    href: "sites/stewarts-dilemma/",
    img: "assets/stewarts-dilemma.webp",
    color: "#e4c9af",
    desc: "An interactive story based on the ACM Code of Ethics case study on dark UX patterns. As a developer handed a deceptive design brief, you push back, comply or find a middle path, toward one of 6 endings.",
    part: "A morality system that tracks your choices, extra story branches and endings, and the map of every path."
  } ],
  web: [ {
    title: "TailBlazer",
    stack: "React, TypeScript & Leaflet",
    note: "Solo · CMPT 272",
    site: "sites/tailblazer/",
    repo: "https://github.com/mononomori/tailblazer",
    img: "assets/tailblazer-cube-map.webp",
    desc: "Lost-pet reports with photo upload, map pins and reverse geocoding, styled as a Ghost in the Shell terminal.",
    aside: "Static reproduction: the original used JSONBin and ImgBB, so here reports and photos save in your browser instead."
  }, {
    title: "my-notes",
    stack: "React, TypeScript & Vite",
    note: "Solo · CMPT 372",
    site: "sites/my-notes/",
    img: "assets/my-notes-fish.webp",
    crisp: true,
    desc: "Note-taking app in a Frutiger Aero style: frosted glass over an aquarium. Create, edit, sort and delete notes, saved in your browser."
  }, {
    title: "FitLab",
    stack: "React, Node.js/Express, MongoDB & Jest",
    note: "5-person team · CMPT 372",
    repo: "https://github.com/mononomori/fitlab",
    img: "assets/fitlab-dashboard.webp",
    desc: "A fitness platform that connects personal trainers with clients. Clients log workouts and follow their progress in charts, trainers manage their clients' schedules and exercise templates, and the two find each other through a marketplace of listings and connection requests. An AI chatbot answers fitness questions.",
    part: "Accounts and roles, password reset by email, the marketplace with its requests and notifications, an admin portal for blocking users and moderating listings, and most of the backend test suite."
  }, {
    title: "daikonsoft.ca",
    stack: "HTML, CSS & JavaScript",
    note: "Personal",
    site: "https://daikonsoft.ca",
    repo: "https://github.com/daikonsoft/daikonsoft.ca",
    img: "assets/scientist-avatar.webp",
    desc: "Devlog for our games with a CRT toggle, falling blossoms and a generated RSS feed."
  } ],
  photos: [ {
    file: "maxsoft",
    img: "assets/photos/maxsoft.webp",
    w: 1200,
    h: 1500,
    details: [ [ "Camera", "Sony a6000" ], [ "Lens", "SMC Takumar 50mm f/1.4" ], [ "Edit", "Composited in GIMP" ], [ "Drops", "A Python script scatters condensation over the glass. Each drop is a tiny lens showing the scene behind it, flipped." ], [ "With", "Max" ] ]
  }, {
    file: "Goreshit live",
    video: "assets/musicvideo.mp4",
    poster: "assets/musicvideo.jpg",
    w: 1280,
    h: 720,
    details: [ [ "Camera", "Sony DSC-F717, NightShot" ], [ "Where", "Goreshit, Doormouse, Hitori Tori & Jimni Cricket, Seattle" ], [ "Edit", "Cut to the music by glitchkit, my Python + OpenCV tool: beat detection, datamosh, pixel sort" ] ]
  }, {
    file: "Bomba Kart",
    img: "assets/photos/bomba-kart.webp",
    w: 1200,
    h: 1135,
    details: [ [ "What", "Game cover for Bomba Kart, GMTK Game Jam 2026" ], [ "Made in", "Photoshop" ] ]
  }, {
    file: "untitled",
    img: "assets/photos/CYSRJibvl4J.webp",
    w: 720,
    h: 900,
    details: [ [ "Camera", "Sony a6000" ], [ "Lens", "Sigma 30mm f/1.4" ], [ "Posted", "2022-01-03" ] ]
  }, {
    file: "A.S.U. Degeneration Drone",
    img: "assets/photos/CR0G08QMZ5m.webp",
    w: 1080,
    h: 864,
    details: [ [ "Lens", "S-M-C / Super Macro-Takumar 50mm f/4" ], [ "Posted", "2021-07-27" ] ]
  }, {
    file: "untitled",
    img: "assets/photos/CRwbJ79MQBL.webp",
    w: 1080,
    h: 864,
    details: [ [ "Lens", "S-M-C / Super Macro-Takumar 50mm f/4" ], [ "Posted", "2021-07-25" ] ]
  }, {
    file: "providence .PROTOcol",
    img: "assets/photos/CRkzqK0MVJP.webp",
    w: 1080,
    h: 1021,
    details: [ [ "Lens", "S-M-C / Super Macro-Takumar 50mm f/4" ], [ "Posted", "2021-07-21" ] ]
  }, {
    file: "Boundary",
    img: "assets/photos/CGLbLiHgl2f.webp",
    w: 1080,
    h: 1022,
    details: [ [ "Camera", "Sony a6000" ], [ "Lens", "Sigma 30mm f/1.4" ], [ "Posted", "2020-10-10" ] ]
  } ],
  footer: "Made with passion and a bit of desperation."
};

PORTFOLIO.web.forEach(w => {
  w.href = w.site || w.repo;
});