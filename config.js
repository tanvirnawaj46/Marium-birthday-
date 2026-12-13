// ===== EDIT EVERYTHING HERE =====
// Bangla ba English, jeta khushi lekho. Bangla likhle font/size/color auto set hoye jabe.
window.CONFIG = {

  // ---- NAME / AGE / SENDER ----
  name: "Marium",   // page 1 (Surprise for), HB page, cake, letter "Dear ...", final page
  age: 19,          // tree page: "you're turning 19"
  from: "Akib",     // "Akib made this", envelope "Akib wrote you a letter", voice page

  // ---- FILES (assets folder) ----
  music: "assets/music.mp3",
  video: "assets/birthday.mp4",
  videoTitle: "a little wish for you 💌",   // video-r upore ekta choto lekha (kichukkhon pore mile jay)
  voice: ["assets/voice.mp3","assets/voice.m4a","assets/voice.webm","assets/voice.ogg"],
  videoPoster: "assets/poster.jpg",

  // ---- BALLOON PAGE (3 ta balloon, 3 ta reason) ----
  balloonTitle: "Only 3 balloons hold a reason you're loved. Find and pop them all",
  decoyBalloons: 5,   // koyta khali (decoy) balloon thakbe. Beshi dile aro confusing
  balloons: [
    "You believed in me when I didn't",          // balloon 1 -> REASON NO.1
    "My worst days get shorter when you call",   // balloon 2 -> REASON NO.2
    "Being with you feels like home"             // balloon 3 -> REASON NO.3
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
  // Ekhon ei 11 ta DUMMY (nokol) picture - sheshe tomar picture diye bodle felo.
  album: [
    {src:"assets/album/01.jpg", cap:"Every sunset is better with you", when:"", pos:"50% 50%"},
    {src:"assets/album/02.jpg", cap:"Rainy days, warm hearts",         when:"", pos:"50% 50%"},
    {src:"assets/album/03.jpg", cap:"Coffee tastes sweeter with you",  when:"", pos:"50% 50%"},
    {src:"assets/album/04.jpg", cap:"Just for you",                    when:"", pos:"50% 50%"},
    {src:"assets/album/05.jpg", cap:"Wishes we make together",         when:"", pos:"50% 50%"},
    {src:"assets/album/06.jpg", cap:"You lift me higher",              when:"", pos:"50% 50%"},
    {src:"assets/album/07.jpg", cap:"Written in the stars",            when:"", pos:"50% 50%"},
    {src:"assets/album/08.jpg", cap:"Words I never say enough",        when:"", pos:"50% 50%"},
    {src:"assets/album/09.jpg", cap:"Two hearts, one path",            when:"", pos:"50% 50%"},
    {src:"assets/album/10.jpg", cap:"Sailing through life with you",   when:"", pos:"50% 50%"},
    {src:"assets/album/11.jpg", cap:"Forever starts here",             when:"", pos:"50% 50%"}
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

  // ---- STARS (p18 "Connect our stars") : heart complete hole name-er niche ei line ashbe ----
  starLine: "my favourite constellation",

  // ---- GARDEN (p17 "Planted just for you") : age = koyta phul lagano jabe (default 19). {n} = age number ----
  gardenEnd: "{n} flowers for {n} years, and one more to grow with you ♡",

  // ---- REASONS JAR (p20 "A jar full of reasons") : jar-e protita heart-e ekta karon. 12 ta rakho (4..16 chalbe). Choto, sweet, tomar nijer kotha-o likhte paro ----
  reasonsTitle: "A jar full of reasons 💌",
  reasons: [
    "your laugh",
    "the way you care about everyone",
    "your kindness, even when nobody notices",
    "how safe home feels with you",
    "your smile on an ordinary day",
    "the way you make small things special",
    "your quiet strength",
    "how you really listen",
    "your sleepy morning face",
    "the way you believe in me",
    "you, exactly as you are",
    "every tomorrow with you"
  ],
  reasonsEnd: "…and a thousand more I haven't said yet ♡",

  // ---- LOVE METER (p16 "A very serious question") ----
  loveQ1: "How much do you love me?",
  loveQ2: "How much do I love you?",
  loveEnd: "Always one more ♡",

  // ---- FINAL PAGE parallax (p12) : true hole iPhone prothom tap-er por "Motion & Orientation Access" chaibe, tarpor phone helale orb/ring halka nore. Permission popup chai na tai false ----
  gyro: false,

  // ---- FINAL PAGE wallpaper button ("keep this as a wallpaper") : false = button thakbe na. Abar chaile true koro ----
  wallpaper: false,

  // ---- CANDLE (p5) : true = phone-er mic-e fuu diye candle nibhano jabe (mic permission chaibe). Kaj na korle / deny korle candle-e tap korlei nibhe.
  //      iPhone-e ekbar test koro; kono somossa hole false koro (tokhon shudhu candle tap) ----
  blowMic: true,

  // ---- FINAL PAGE extras (p12) ----
  // secret: orb-er (naam-er golpar) upor 1.2 second-er moddhe 3 bar tap korle ei chhoto note ashe; note-e tap korle ba abar 3 bar tap korle lukiye jay
  secret: "P.S. You are my favourite thing, always. ♡",
  // since: "YYYY-MM-DD" dile final page-e live "together for 2 years 3 months 14 days" ashbe (prottek second-e update). Khali "" = kichu dekhabe na
  since: "",
  // dob: "YYYY-MM-DD" (jonmodin) dile "19 years = 6,939 days" ashbe. Khali "" = kichu dekhabe na
  dob: "",

  // ---- BOW GAME (p1) ----
  // bowAssist: true = "love guides the arrow": boro heart-er khub kachhe jaoa tir-ta ektu (max 7 degree) ghure heart-e lage (miss korle ar-o beshi help).
  // false = ekdom nijer aim, kono help nai
  bowAssist: true,
  // bowTitle: p1-er upore likha (cursive title). bowHint: niche chhoto glass chip, prothom touch-e miliye jay
  bowTitle: "a little something, for you",
  bowHint: "pull back · aim · let go",
  // bowNotes: chhoto (decoy) gem heart-e tir lagle ekta kore love note ashe (ghure ghure, 1 ta 1 ta kore). Nijer kotha likhte paro, joto khushi (choto rakho)
  bowNotes: [
    "you make ordinary days feel special",
    "thank you for being you",
    "I'm so lucky it's you",
    "you deserve every good thing",
    "my favourite person, always"
  ],
  // bowPerfect: tir thik majhkhane (bullseye) lagle ei lekha ashe. Onno jaygay lagle "right in the heart ✨"
  bowPerfect: "bullseye 💘",
  // bowHelp: 5 bar miss korle niche ei button ashe; tap korle bow nijei tir-ta thik boro heart-e lagay (keu atkay thakbe na)
  bowHelp: "let love aim it ♡",
  // haptics: true = tir tanle/chharle/laglle phone halka vibrate kore (Android-e thik; iPhone-e iOS 18+ Safari-te chesta kore, na hole kichu hoy na). false = bondho
  haptics: true,

  // ---- LETTER ----
  letter: "I keep thinking about how lucky I got with you. You have seen me at my worst and stayed anyway, and I do not say thank you nearly enough for that. This year, I hope life is gentle with you, that your days are full of laughter, and that you always know how loved you are.",
  // scrollNext: true = prottek page-e (jekhane "Keep going" ache) page-er kaj shesh hole niche ekta chhoto chevron mark ashbe; upore scroll korle
  // "UP NEXT" glass card (porer page-er naam + progress ring + button) uthe ashbe. false = ager moto shorashori Keep going button
  scrollNext: true,
  // noPull: true = page-er sobar upore thaka obosthay niche tanle (pull-to-refresh) Safari pura website reload kore dey, ta atkano hoy (kebol niche-tana, upore-scroll/tap thik thake).
  // Jodi kono page-e swipe-e ajib lage, false kore dekho
  noPull: true,
  // nextTitles: card-e porer page-er naam. Key = ekhon je page-e acho, value = je lekha dekhabe. Khali {} = default naam. Example: {6:"Balloons are done 🎈", 12:"Watch it all again"}
  nextTitles: {},
  finalLine: "Another year of you, my favourite part of every single day.",   // last page, name er niche
  signoff: "With all my love,"   // letter-er sheshe, tarpor "from" name ashe (last page-er handwriting line-eo ei signoff + from)
};
