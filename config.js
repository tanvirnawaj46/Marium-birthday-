// ===== EDIT EVERYTHING HERE =====
// ===== TEMPLATE =====
// Ei website ekta TEMPLATE. Jekhane "Add ..." lekha ache (Add name, Add your letter, Add your message ...) shekhane nijer kotha boshao.
// Bangla ba English, jeta khushi lekho. Bangla likhle font/size/color auto set hoye jabe.
window.CONFIG = {

  // ---- NAME / AGE / SENDER ----
  name: "Add name",   // <-- JAR BIRTHDAY tar NAAM ekhane likho. Page 1, HB page, cake, letter "Dear ...", final page-e dekhabe
  age: 20,          // <-- tar boyosh (shudhu NUMBER). Tree page "you're turning ..", garden-e koyta phul lagano jabe
  from: "Add your name",     // <-- TOMAR (je pathachho) NAAM. "... made this", envelope "... wrote you a letter", voice page, letter-er shesh

  // ---- FILES (assets folder) ----
  music: "assets/music.mp3",
  video: "assets/birthday.mp4",
  videoTitle: "Add video title",   // <-- video-r upore ekta choto lekha (kichukkhon pore mile jay). Nijer video: assets/birthday.mp4 bodle dao
  voice: ["assets/voice.mp3","assets/voice.m4a","assets/voice.webm","assets/voice.ogg"],
  videoPoster: "assets/poster.jpg",

  // ---- BALLOON PAGE (3 ta balloon, 3 ta reason) ----
  balloonTitle: "Only 3 balloons hold a reason you're loved. Find and pop them all",   // (chaile bodlao)
  decoyBalloons: 5,   // koyta khali (decoy) balloon thakbe. Beshi dile aro confusing
  balloons: [
    "Add reason 1 here",   // balloon 1 -> REASON NO.1  <-- tomar kotha
    "Add reason 2 here",   // balloon 2 -> REASON NO.2
    "Add reason 3 here"    // balloon 3 -> REASON NO.3
  ],

  // ---- LOVE ALBUM (p7 hardcover album + p14 heart wall + full-screen viewer) : SHOB picture ekhane ----
  // album = picture-er list. Protita line = ekta picture: {src, cap, when, pos}
  //   src  = picture-er path. SOHOJ UPAY: assets/album/ folder-e nijer picture 01.jpg, 02.jpg ... SHOMAN NAAME boshiye dao (dummy-r upor) -> code-e kichu chhuite hobe na.
  //          Naam alada hole ekhane notun path lekho. jpg/jpeg/png/webp (boro-chhoto letter-o) - site nijei khuje nibe. (assets/album/HOW-TO.txt dekho)
  //   cap  = picture-r niche handwriting-e likha (choto rakho, 1 line)
  //   when = chhoto tarikh/jayga line, example "Dec 2024". Khali "" = kichu dekhabe na
  //   pos  = picture-r kon ongsho frame-e dekhabe. "50% 50%" = majhkhane. Mukh kete gele "50% 20%" (upor-er dik) ba "50% 80%" (niche-r dik) dao
  //   frame = (OPTIONAL) frame-er dhoron zor kore bolte: "tall" | "port" | "sq" | "land" | "wide". Na dile site picture-r aakar dekhe nijei thik kore (selfie, mirror selfie, chaura, panorama - sob cholbe)
  // Picture kom/beshi dile cholbe: album-e jotogulo dibe totogulo page, heart wall-e prothom 11 ta (kom hole baki tile gulo sundor glass heart hoye thakbe).
  // Ekhon ei 11 ta DUMMY (nokol) picture - tomar picture diye bodle felo, cap-e "Add caption" er jaygay tomar kotha likho.
  album: [
    {src:"assets/album/01.jpg", cap:"Add caption 1", when:""},
    {src:"assets/album/02.jpg", cap:"Add caption 2",         when:""},
    {src:"assets/album/03.jpg", cap:"Add caption 3",  when:""},
    {src:"assets/album/04.jpg", cap:"Add caption 4",                    when:""},
    {src:"assets/album/05.jpg", cap:"Add caption 5",         when:""},
    {src:"assets/album/06.jpg", cap:"Add caption 6",              when:""},
    {src:"assets/album/07.jpg", cap:"Add caption 7",            when:""},
    {src:"assets/album/08.jpg", cap:"Add caption 8",        when:""},
    {src:"assets/album/09.jpg", cap:"Add caption 9",            when:""},
    {src:"assets/album/10.jpg", cap:"Add caption 10",   when:""},
    {src:"assets/album/11.jpg", cap:"Add caption 11",             when:""}
  ],
  // p7 album-er cover + shesh page
  albumTitle: "Our little love album",   // p7-er upore likha
  albumCover: "Our Story",               // cover-e sona-r lekha (boro)
  albumCoverSub: "a little book of us",  // cover-e tar niche chhoto lekha
  albumOpen: "Open ✦",                   // cover khulte button
  albumEnd: "to be continued…",          // shesh page
  albumEndSub: "so many more pages to fill with you ♡",
  albumPlay: "Play story",               // niche-r pill button (auto page ulte dey)
  albumPause: "Pause",                   // choltey thakle button-e ei lekha dekhay
  albumAgain: "read it again",           // shesh page-er button (abar prothom theke)
  // p14 heart wall
  wallTitle: "All of us, together",
  wallSub: "tap any piece of our heart",
  wallFoot: "every little piece is a memory ♡",
  wallLoved: "♡ {n} / {m} loved",   // heart-e tap korle ei counter barbe. {n}={loved koyta}, {m}={mot picture}

  // ---- STARS (p18 "Connect our stars") : heart complete hole name-er niche ei line ashbe ----
  starLine: "my favourite constellation",

  // ---- GARDEN (p17 "Planted just for you") : age = koyta phul lagano jabe (default 19). {n} = age number ----
  gardenEnd: "{n} flowers for {n} years, and one more to grow with you ♡",

  // ---- REASONS JAR (p20 "A jar full of reasons") : jar-e protita heart-e ekta karon. 12 ta rakho (4..16 chalbe). Choto, sweet, tomar nijer kotha-o likhte paro ----
  reasonsTitle: "A jar full of reasons",
  reasons: [
    "Add reason 1",
    "Add reason 2",
    "Add reason 3",
    "Add reason 4",
    "Add reason 5",
    "Add reason 6",
    "Add reason 7",
    "Add reason 8",
    "Add reason 9",
    "Add reason 10",
    "Add reason 11",
    "Add reason 12"
  ],
  reasonsEnd: "Add your closing line",

  // ---- LOVE METER (p16 "A very serious question") ----
  loveQ1: "How much do you love me?",
  loveQ2: "How much do I love you?",
  loveEnd: "Always one more ♡",

  // ---- CANDLE (p5) : true = phone-er mic-e fuu diye candle nibhano jabe (mic permission chaibe). Kaj na korle / deny korle candle-e tap korlei nibhe.
  //      iPhone-e ekbar test koro; kono somossa hole false koro (tokhon shudhu candle tap) ----
  blowMic: true,

  // ---- BOW GAME (p1) ----
  // bowAssist: true = "love guides the arrow": boro heart-er khub kachhe jaoa tir-ta ektu (max 7 degree) ghure heart-e lage (miss korle ar-o beshi help).
  // false = ekdom nijer aim, kono help nai
  bowAssist: true,
  // bowTitle: p1-er upore likha (cursive title). bowHint: niche chhoto glass chip, prothom touch-e miliye jay
  bowTitle: "a little something, for you",
  bowHint: "pull back · aim · let go",
  // bowNotes: chhoto (decoy) gem heart-e tir lagle ekta kore love note ashe (ghure ghure, 1 ta 1 ta kore). Nijer kotha likhte paro, joto khushi (choto rakho)
  bowNotes: [   // <-- tomar 5 ta chhoto message
    "Add your message 1",
    "Add your message 2",
    "Add your message 3",
    "Add your message 4",
    "Add your message 5"
  ],
  // bowPerfect: tir thik majhkhane (bullseye) lagle ei lekha ashe. Onno jaygay lagle "right in the heart ✨"
  bowPerfect: "bullseye 💘",
  // bowHelp: 5 bar miss korle niche ei button ashe; tap korle bow nijei tir-ta thik boro heart-e lagay (keu atkay thakbe na)
  bowHelp: "let love aim it ♡",
  // haptics: true = tir tanle/chharle/laglle phone halka vibrate kore (Android-e thik; iPhone-e iOS 18+ Safari-te chesta kore, na hole kichu hoy na). false = bondho
  haptics: true,
  // gift3d: true = intro page-e 3D gift (ghurano jay, tap korle dhakna othe). false = shadharon chhobi (shob phone-e shohoj). Dhimi/purano phone-e ta nijei chhobi hoye jay
  gift3d: true,

  // ======================= SHESHER GIFT: tomar art gift-er onushthan (shobar shesh-e) =======================
  // Page gula: (1) "Wait... one more surprise" (2) 3D treasure box, tap korle khule (3) art studio (brush stroke) (4) gift ekta ekta kore (5) shob gift ekshathe (6) Happy Birthday.
  // PICTURE bosano (khub shohoj): assets/treasure/ folder-e niche-r "photo" naam-ei tomar picture rakho (acrylic.jpg, brush.jpg, knife.jpg, gloss.jpg ...). Same naam dile
  //   "Add your photo" wala chhobi-ta replace hoye jabe, code bodlate hobe na. jpg / jpeg / png / webp shob cholbe, jekono shape (lomba, chaowra, selfie) - packaging/label kichu kete jabe na.
  //   Boro (4-5 MB) photo hole phone slow hote pare: 1600px lomba pashe chhoto kore dao (squoosh.app ba phone-er resize).
  // GIFT LIST (gifts): je order-e likha, shei order-e dekhabe. show:false = lukano (kena na hole ba picture na thakle). Kinle show:true koro.
  //   Notun gift: ekta line copy kore id/name/photo/text bodlao. Ek gift-er 2nd picture thakle photo2:"assets/treasure/brush2.jpg" dao.
  // LEKHA: nicher treasure:{...}-er "..." er bhitore nijer lekha bosao (baki jaygay haat dio na).
  treasure:{
    nextTitle: "One more surprise",       // p18 (stars)-er niche "Up next" card-e ei naam dekhay
    introHead: "Wait…",                          // page 1: boro lekha
    introText: "I have one more special surprise for you!",   // page 1: tar niche lekha
    introBtn: "Show me",                        // page 1: button
    boxTitle: "Your treasure box",                    // page 2: upore likha
    boxHint: "tap the box to open it",                // page 2: box-er niche chhoto lekha
    studioTitle: "A little world of colours, just for you.",   // page 3 (art studio): boro lekha
    studioText: "Because every beautiful idea deserves the chance to come to life.",   // page 3: chhoto lekha
    studioBtn: "Show me my gifts",                    // page 3: button
    giftCount: "Gift {n} of {m}",                     // page 4: upore ({n} = koto number, {m} = mot koto)
    nextGift: "Next gift",                            // page 4: button
    lastGift: "See the whole collection",             // page 4: shesh gift-er pore button
    gifts: [
      {id:"acrylic",  name:"Mont Marte Acrylic Paint Collection", photo:"assets/treasure/acrylic.jpg",  text:"Every colour holds a new possibility."},
      {id:"brush",    name:"Keep Smiling Artist Brush",           photo:"assets/treasure/brush.jpg",    text:"For every stroke that makes you smile."},
      {id:"knife",    name:"Palette Knife",                       photo:"assets/treasure/knife.jpg",    text:"For bold textures and brave little experiments."},
      {id:"gloss",    name:"Gloss Medium",                        photo:"assets/treasure/gloss.jpg",    text:"A little shine for the things you make."},
      // --- nicher gula optional: kinle ar picture dile show:true kore dao ---
      {id:"palette",  name:"Mixing Palette",                      photo:"assets/treasure/palette.jpg",  text:"A place for every shade to meet.",        show:false},
      {id:"washer",   name:"Mont Marte Plastic Brush Washer",     photo:"assets/treasure/washer.jpg",   text:"So every colour can start fresh.",        show:false},
      {id:"varnish",  name:"Mont Marte Gloss Acrylic Varnish 250 ml", photo:"assets/treasure/varnish.jpg", text:"To keep your favourite pieces glowing.", show:false},
      {id:"canvas",   name:"Canvas",                              photo:"assets/treasure/canvas.jpg",   text:"A blank space waiting just for you.",     show:false},
      {id:"notebook", name:"Sketch Notebook",                     photo:"assets/treasure/notebook.jpg", text:"For sketches, ideas and little daydreams.", show:false}
    ],
    collectionTitle: "Your little art collection.",   // page 5: boro lekha
    collectionText: "A little something for all the beautiful things you have yet to create.",   // page 5: chhoto lekha
    collectionBtn: "One last thing",                  // page 5: button
    finalHead: "Happy Birthday, My Love.",            // page 6: boro animated title. {name} likhle oikhane upore-er `name` bosbe: "Happy Birthday, {name}."
    finalSub: "May your days always be filled with colours, happiness, endless creativity, and beautiful little moments.",
    finalMessage: ["Add your final message here."],   // page 6: tomar message. Proti "..." ekta line/anuchchhed. Beshi lekha: ["line 1", "line 2", "line 3"]
    finalWith: "With all my love.",                   // page 6: signature-er upore
    finalSign: "",                                    // page 6: signature (hater likhar moto). Khali "" dile upore-er `from` naam ashbe
    finalAgain: "Start again"                  // page 6: shesh button (memory book-e fire jay)
  },

  // ---- LETTER ----
  // Invitation page (envelope) er lekha
  invite: { title: "A little surprise, made with all my love.", text: "Something beautiful is waiting for you.", button: "Open your surprise" },
  letterBtn: "There's something more...",   // chithir nicher button
  letter: "Add your letter here. Write everything you feel, in your own words. This is the letter that gets typed out on the envelope page.",   // <-- TOMAR CHITHI ekhane (joto boro khushi)
  // scrollNext: true = prottek page-e (jekhane "Keep going" ache) page-er kaj shesh hole niche ekta chhoto chevron mark ashbe; upore scroll korle
  // "UP NEXT" glass card (porer page-er naam + progress ring + button) uthe ashbe. false = ager moto shorashori Keep going button
  scrollNext: true,
  // noPull: true = page-er sobar upore thaka obosthay niche tanle (pull-to-refresh) Safari pura website reload kore dey, ta atkano hoy (kebol niche-tana, upore-scroll/tap thik thake).
  // Jodi kono page-e swipe-e ajib lage, false kore dekho
  noPull: true,
  // nextTitles: card-e porer page-er naam. Key = ekhon je page-e acho, value = je lekha dekhabe. Khali {} = default naam. Example: {6:"Balloons are done 🎈"}
  nextTitles: {},
  signoff: "Add sign-off,",   // letter-er sheshe, tarpor "from" name ashe

  // ======================= PINK ÉLÉGANCE (memories.html) =======================
  // pink.music: "assets/music.mp3" (default) = ei website-er gaan, shudhu button tap korle baje (autoplay nei). "" = music button thakbe na. Nijer gaan dite file-er path likho.
  // pink.photos: 15 ta picture, ORDER ei: [0]=hero boro picture, [1-4]=Little moments, [5-7]=Out there together, [8-9]=Good food, [10-14]=Frames to remember (polaroid).
  //   Shohoj upay: assets/pink/ folder-e 01.webp ... 15.webp NAAME nijer picture rakho (jpg/png dileo cholbe, file-er naam same rakho: 01.jpg). Kono code lagbe na. Je kono shape-er photo cholbe.
  //   Ba nicher list-e src bodlao. alt = screen-reader-er jonno chhoto bornona, pos = kon ongsho majhkhane thakbe (face upore hole "50% 25%").
  //   AUTO: frame ta nijei photo-r asol shape (lomba/chaowra/selfie/square) nei, kichu kete jabe na. Chaile kono photo-e fit:"cover" likhle oi jaygar designed shape-ei thakbe (kete boshbe, pos diye mukh thik koro).
  //   Boro (4-5 MB) photo hole phone slow hote pare: 1600px lomba pashe + 400KB-1MB-te chhoto kore dao (squoosh.app / phone-er resize).
  pink:{
    gameLink: "Continue the surprise ›",
    music: "assets/music.mp3",
    photos: [
      {src:"assets/pink/01.webp", alt:"A personal photograph", pos:"50% 30%"},
      {src:"assets/pink/02.webp", alt:"A personal photograph"}, {src:"assets/pink/03.webp", alt:"A personal photograph"},
      {src:"assets/pink/04.webp", alt:"A personal photograph"}, {src:"assets/pink/05.webp", alt:"A personal photograph"},
      {src:"assets/pink/06.webp", alt:"A personal photograph"}, {src:"assets/pink/07.webp", alt:"A personal photograph"}, {src:"assets/pink/08.webp", alt:"A personal photograph"},
      {src:"assets/pink/09.webp", alt:"A personal photograph"}, {src:"assets/pink/10.webp", alt:"A personal photograph"},
      {src:"assets/pink/11.webp", alt:"A personal photograph"}, {src:"assets/pink/12.webp", alt:"A personal photograph"}, {src:"assets/pink/13.webp", alt:"A personal photograph"},
      {src:"assets/pink/14.webp", alt:"A personal photograph"}, {src:"assets/pink/15.webp", alt:"A personal photograph"}
    ]
  },
};
