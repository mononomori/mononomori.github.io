// Shared portfolio content for every prototype, so they differ only in style.
// Items marked todo: true are placeholders to fill in before going live.
window.PORTFOLIO = {
  name: "Alexander Cannuli",
  handle: "monomori",
  tagline: "Game Developer & QA Tester",
  blurb:
    "Game developer and Computing Science student at SFU who loves making games and breaking them, finding glitches (sometimes on purpose, sometimes not), and making stuff out of unintended effects. Forever obsessing over the small details. Fluent in C#, catching bugs, circuit bending, and corrupting data.",
  // Music player in the profile: plays this YouTube Music playlist from the top (must be public or unlisted).
  playlist: "PLbhNHfwMQBPrP2MRJOwORwxh5upr4d8Pe",
  // Buttons under the profile blurb.
  quick: [
    { label: "GitHub", href: "https://github.com/mononomori" },
    { label: "itch.io", href: "https://itch.io/profile/mononomori" },
    { label: "Instagram", href: "https://www.instagram.com/mono.mori.jpg/" },
  ],
  links: [
    { label: "Email", href: "mailto:mac42@sfu.ca", text: "mac42@sfu.ca" },
    { label: "GitHub", href: "https://github.com/mononomori", text: "github.com/mononomori" },
    { label: "LinkedIn", href: "https://linkedin.com/in/alex-croft-cannuli", text: "linkedin.com/in/alex-croft-cannuli" },
  ],

  qa: {
    title: "Bram",
    studio: "Bramvale Studios",
    role: "QA Playtester (Volunteer)",
    dates: "2024 - Present",
    href: "https://www.bramvale.com/",
    // {studio} becomes a link to the studio's site (href above).
    intro: "Volunteer QA on Bram, a narrative fantasy roguelike from {studio}, a three-person team. A closer look at one bug, from discovery to write-up.",
    // Resume-style bullets; used by versions before 2.16 (2.16 shows the intro instead).
    points: [
      "Tested 10+ pre-release Unity builds on controller and mouse/keyboard, including the team's Linux builds.",
      "Filed 5+ formal bug reports with steps to reproduce, and re-tested smaller fixes live with the developers.",
      "Found out-of-bounds exploits, z-fighting, texture errors and animations firing on the wrong actions.",
      "Designed templated bug and session reports with video evidence.",
    ],
    report: {
      id: "BRAM-0007",
      title: "Dash at a specific angle skips the locked gate and the boss trigger",
      area: "Movement / level progression",
      build: "[build number]",
      platform: "Windows, controller",
      severity: "[severity]",
      steps: [
        "[Load the save or area before the locked gate]",
        "[Approach the gate from the angle in the video]",
        "[Dash into the corner of the gate]",
      ],
      expected: "The gate blocks the player until it is unlocked, and the boss fight starts on entry.",
      actual: "The player clips past the gate and the boss trigger never fires.",
      evidence: "Video attached",
      todo: true,
    },
    // A real report, written up from the footage and the original one-line note.
    bug: {
      summary: "Player can backtrack into the first tutorial area through a gap under the east and west gates",
      fields: [
        ["Component", "Level collision / tutorial gates"],
        ["Environment", "Linux build"],
        ["Steps", "1. Leave the first tutorial area.\n2. Walk to the bottom of the east or west gate.\n3. Move down along the gate through the gap at its base."],
        ["Expected", "The gates block the way back, so the first tutorial area stays inaccessible."],
        ["Actual", "The player slips through the gap and walks back into the first tutorial area."],
        ["Evidence", "Video, 0:25"],
      ],
      video: "assets/bram-backtrack-web.mp4",
      poster: "assets/bram-backtrack.webp",
    },
    // From 2.3: real formats. Bug fields follow Jira's Bug issue type; the session sheet follows
    // session-based test management (SBTM), with Elisabeth Hendrickson's charter wording.
    formats: {
      note: "Reports stay with the studio, so here is the format instead.",
      bug: {
        file: "BUG_REPORT.TPL",
        basis: "jira bug issue",
        fields: [
          ["Issue Type", "Bug"],
          ["Summary", "[Area] - [what goes wrong] when [action]"],
          ["Priority", "Highest | High | Medium | Low | Lowest"],
          ["Severity", "S1 Crash | S2 Major | S3 Minor | S4 Cosmetic"],
          ["Affects Version", "[build]"],
          ["Environment", "[OS] · [hardware] · [input device]"],
          ["Component", "[system, level or menu]"],
          ["Repro Rate", "[x] / [y] attempts"],
          ["Steps to Reproduce", "1. [from a known save or state]\n2.\n3."],
          ["Expected Result", ""],
          ["Actual Result", ""],
          ["Attachments", "[video + timestamp] · [screenshot] · [log]"],
          ["Labels", "[regression] · [crash] · [visual] · ..."],
        ],
      },
      session: {
        file: "SESSION_SHEET.TPL",
        basis: "sbtm session sheet",
        fields: [
          ["CHARTER", "Explore [target] with [resources] to discover [information]"],
          ["AREAS", "[build] · [platform] · [feature]"],
          ["START", "[date] [time]"],
          ["TESTER", ""],
          ["DURATION", "short | normal | long"],
          ["TEST DESIGN & EXECUTION", "[%]"],
          ["BUG INVESTIGATION & REPORTING", "[%]"],
          ["SESSION SETUP", "[%]"],
          ["CHARTER VS. OPPORTUNITY", "[%] / [%]"],
          ["TEST NOTES", ""],
          ["BUGS", "#BUG [summary]"],
          ["ISSUES", "#ISSUE [question or blocker]"],
        ],
      },
    },
    // The reports belong to the studio, so prototypes from 2.1 on show the blank template instead.
    template: {
      note: "The reports themselves belong to the studio, so this is the template I designed for them.",
      fields: [
        ["TITLE", "What breaks, and where. One line."],
        ["BUILD", "Version or date of the build tested."],
        ["PLATFORM", "OS, hardware and input: controller or mouse/keyboard."],
        ["SEVERITY", "Blocker, major, minor or cosmetic."],
        ["FREQUENCY", "Always, or how many times out of how many tries."],
        ["STEPS", "Numbered, starting from a known save or state."],
        ["EXPECTED", "What should happen."],
        ["ACTUAL", "What happens instead."],
        ["EVIDENCE", "Video with a timestamp, or a screenshot."],
      ],
      session: [
        "Build tested and session length",
        "Focus: a level, a mechanic, or a stress test",
        "Issues found, each linked to its report",
        "Gameplay feedback and suggestions",
      ],
    },
  },

  games: [
    {
      title: "Bomba Kart",
      role: "Gameplay Programmer",
      engine: "Unity & C#",
      event: "GMTK Game Jam 2026 · 4 days",
      href: "https://cduralde.itch.io/bomba-kart",
      img: "assets/bomba_kart-400.webp",
      color: "#d2738a",
      desc: "A racing and arena game made for GMTK Game Jam 2026 (theme: count down). On your piggy day out you end up in a dimension where drivers fight to survive, and you have to reach the active safe zone before the timer runs out.",
      part: "The AI racers, from picking what to go for on the track to jumping over obstacles they can clear, and the Linux build.",
      points: [],
    },
    {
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
      part: "The movement, camera and jumping, and switching forms without losing momentum.",
      points: [],
    },
    {
      title: "DaikonScramble",
      role: "Lead Developer",
      engine: "Unity & C#",
      event: "daikonsoft · in development",
      href: "https://daikonsoft.ca",
      repo: "https://github.com/daikonsoft/DaikonScramble",
      img: "assets/pearl-avatar.webp",
      color: "#e4c9af",
      desc: "A bunny platform beat-'em-up: fight off waves of enemies while an elevator takes you down a bottomless burrow.",
      part: "Every gameplay system. Art by electronelle.",
      points: [],
    },
    // Twine games: described product-first (desc), with my part after, like the FitLab card.
    {
      title: "After Hours",
      role: "Lead Developer",
      engine: "Twine (SugarCube)",
      event: "IAT 210 · 4-person team",
      href: "sites/after-hours/",
      img: "assets/after-hours.webp",
      color: "#e4c9af",
      desc: "A horror story set in SFU's Academic Quadrangle. You fall asleep in a study area and wake at 1:13 AM: fog has sealed the campus, and something tall and humming is moving through it. A flashlight with limited battery, security camera feeds and a hand-drawn map help you survive. Runs take 10 to 15 minutes, with 6 endings.",
      part: null,
      warn: "Contains jump scares, flashing and loud sounds; Reduce effects turns them off.",
      points: [],
    },
    {
      title: "Stewart's Dilemma",
      role: null,
      engine: "Twine (SugarCube)",
      event: "CMPT 376W · 3-person team",
      href: "sites/stewarts-dilemma/",
      img: "assets/stewarts-dilemma.webp",
      color: "#e4c9af",
      desc: "An interactive story based on the ACM Code of Ethics case study on dark UX patterns. As a developer handed a deceptive design brief, you push back, comply or find a middle path, toward one of 6 endings.",
      part: "A morality system that tracks your choices, extra story branches and endings, and the map of every path.",
      points: [],
    },
  ],

  // site: hosted copy the card opens. repo: GitHub link shown in the description.
  // A card with no site opens its repo instead.
  web: [
    {
      title: "TailBlazer",
      stack: "React, TypeScript & Leaflet",
      note: "Solo · CMPT 272",
      site: "sites/tailblazer/",
      repo: "https://github.com/mononomori/tailblazer",
      img: "assets/tailblazer-cube-map.webp",
      desc: "Lost-pet reports with photo upload, map pins and reverse geocoding, styled as a Ghost in the Shell terminal.",
      aside: "Static reproduction: the original used JSONBin and ImgBB, so here reports and photos save in your browser instead.",
    },
    {
      title: "my-notes",
      stack: "React, TypeScript & Vite",
      note: "Solo · CMPT 372",
      site: "sites/my-notes/",
      img: "assets/my-notes-fish.webp",
      crisp: true,
      desc: "Note-taking app in a Frutiger Aero style: frosted glass over an aquarium. Create, edit, sort and delete notes, saved in your browser.",
    },
    {
      title: "FitLab",
      stack: "React, Node.js/Express, MongoDB & Jest",
      note: "5-person team · CMPT 372",
      repo: "https://github.com/mononomori/fitlab",
      img: "assets/fitlab-dashboard.webp",
      desc: "A fitness platform that connects personal trainers with clients. Clients log workouts and follow their progress in charts, trainers manage their clients' schedules and exercise templates, and the two find each other through a marketplace of listings and connection requests. An AI chatbot answers fitness questions.",
      part: "Accounts and roles, password reset by email, the marketplace with its requests and notifications, an admin portal for blocking users and moderating listings, and most of the backend test suite.",
    },
    {
      title: "daikonsoft.ca",
      stack: "HTML, CSS & JavaScript",
      note: "Personal",
      site: "https://daikonsoft.ca",
      repo: "https://github.com/daikonsoft/daikonsoft.ca",
      img: "assets/scientist-avatar.webp",
      desc: "Devlog for our games with a CRT toggle, falling blossoms and a generated RSS feed.",
    },
  ],

  // Newest first. Instagram pieces are the 1080px copies from the posts (originals are gone).
  photos: [
    {
      file: "maxsoft",
      img: "assets/photos/maxsoft.webp", w: 1200, h: 1500,
      details: [
        ["Camera", "Sony a6000"],
        ["Lens", "SMC Takumar 50mm f/1.4"],
        ["Edit", "Composited in GIMP"],
        ["Drops", "A Python script scatters condensation over the glass. Each drop is a tiny lens showing the scene behind it, flipped."],
        ["With", "Max"],
      ],
    },
    {
      file: "Goreshit live",
      video: "assets/musicvideo.mp4", poster: "assets/musicvideo.jpg", w: 1280, h: 720,
      details: [
        ["Camera", "Sony DSC-F717, NightShot"],
        ["Where", "Goreshit, Doormouse, Hitori Tori & Jimni Cricket, Seattle"],
        ["Edit", "Cut to the music by glitchkit, my Python + OpenCV tool: beat detection, datamosh, pixel sort"],
      ],
    },
    {
      file: "Bomba Kart",
      img: "assets/photos/bomba-kart.webp", w: 1200, h: 1135,
      details: [["What", "Game cover for Bomba Kart, GMTK Game Jam 2026"], ["Made in", "Photoshop"]],
    },
    { file: "untitled", img: "assets/photos/CYSRJibvl4J.webp", w: 720, h: 900, details: [["Camera", "Sony a6000"], ["Lens", "Sigma 30mm f/1.4"], ["Posted", "2022-01-03"]] },
    { file: "A.S.U. Degeneration Drone", img: "assets/photos/CR0G08QMZ5m.webp", w: 1080, h: 864, details: [["Lens", "S-M-C / Super Macro-Takumar 50mm f/4"], ["Posted", "2021-07-27"]] },
    { file: "untitled", img: "assets/photos/CRwbJ79MQBL.webp", w: 1080, h: 864, details: [["Lens", "S-M-C / Super Macro-Takumar 50mm f/4"], ["Posted", "2021-07-25"]] },
    { file: "providence .PROTOcol", img: "assets/photos/CRkzqK0MVJP.webp", w: 1080, h: 1021, details: [["Lens", "S-M-C / Super Macro-Takumar 50mm f/4"], ["Posted", "2021-07-21"]] },
    { file: "Boundary", img: "assets/photos/CGLbLiHgl2f.webp", w: 1080, h: 1022, details: [["Camera", "Sony a6000"], ["Lens", "Sigma 30mm f/1.4"], ["Posted", "2020-10-10"]] },
  ],

  footer: "Made with passion and a bit of desperation.",
};
PORTFOLIO.web.forEach(w => { w.href = w.site || w.repo; });
