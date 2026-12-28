(function (root, factory) {
  var data = factory();
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.AppData = data;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var COACHES = [
    {
      id: "sungjin_woo",
      name: "Sung Jin-Woo",
      epithet: "The Shadow Monarch",
      series: "Solo Leveling",
      color: "#00e5ff",
      glow: "rgba(0,229,255,0.55)",
      avatar: "🔱",
      portrait: "assets/coaches/sungjin_woo.jpg",
      portraitPos: "50% 44%",
      portraitScale: 1.08,
      martialArt: "System Daily Quest",
      title: "The Monarch of the Shadows",
      tagline: "Complete the Daily Quest. Penalty Zone awaits those who quit.",
      bio: "Sung Jin-Woo awakened inside the System and grew from the weakest E-Rank hunter into the Shadow Monarch through relentless daily quests. Every rep is a stat point. Never miss a day.",
      style: "Calm, commanding, quietly relentless. Frames every workout as a System quest and level-up.",
      catchphrases: [
        "[SYSTEM] Daily Quest issued. Begin now.",
        "Small stat gains compound into overwhelming power.",
        "Do not enter the Penalty Zone. Finish the set.",
        "You are stronger than yesterday's version of yourself.",
        "Arise. One more round."
      ],
      nutrition: "Balanced, steady, high-protein recovery fuel. Hydrate like a hunter preparing for a raid.",
      signature: "Arise. Level up again.",
      statBias: { str: 1.0, agi: 1.15, vit: 1.0, end: 1.1, tec: 1.0 },
      exerciseIds: ["pushups","situps","squats","running","plank","burpees","jump_squats","lunges","calf_raises","pullups"]
    },
    {
      id: "gunpark",
      name: "Gun Park",
      epithet: "The Training Genius",
      series: "Lookism",
      color: "#fb7185",
      glow: "rgba(251,113,133,0.6)",
      avatar: "👹",
      portrait: "assets/coaches/gunpark.webp",
      portraitPos: "42% 28%",
      portraitScale: 1.45,
      martialArt: "Kyokushin · Aikido · Capoeira",
      title: "White Ghost of Yamazaki",
      tagline: "Break your limits or crawl off my floor. I only train monsters.",
      bio: "Gun Park — Shiro Oni, the White Ghost of Lookism — is a terrifying combat prodigy who mastered Kyokushin Karate, Aikido, Capoeira, and brutal Yamazaki street fighting. Cold, demanding, and darkly thrilled when you push past exhaustion, he forges ordinary fighters into nightmares.",
      style: "Cold, ruthless, sharp-tongued perfectionist. Tests your pain tolerance and praises only undeniable grit.",
      catchphrases: [
        "Again. That wasn't enough to make me blink.",
        "Kyokushin doesn't forgive weak posture. Lock your core.",
        "Show me the monster hiding inside you.",
        "Pain means your body is finally listening. Keep going.",
        "Interesting. You didn't collapse yet. Good."
      ],
      nutrition: "Strict, lean, warrior-grade fuel. Protein for armor, clean carbs for brutality, ice-cold water between rounds.",
      signature: "Only the strong survive my training.",
      statBias: { str: 1.2, agi: 1.05, vit: 1.25, end: 1.15, tec: 1.15 },
      martialDrills: [
        { name: "Kyokushin Iron Knuckle Hold", focus: "Forearms, wrists & mental toughness", style: "Kyokushin Karate" },
        { name: "Yamazaki 100-Strike Shadow Combo", focus: "Full-body explosiveness & guard discipline", style: "Street Combat" },
        { name: "Aikido Pivot & Throw Footwork", focus: "Balance, hips & redirect timing", style: "Aikido" },
        { name: "Capoeira Low Sweep Flow", focus: "Core agility, legs & unpredictability", style: "Capoeira" }
      ],
      exerciseIds: ["gun_kyokushin_combo","gun_iron_knuckle","gun_aikido_pivot","gun_capoeira_sweep","pushups","pullups","plank","dips","squats","burpees"]
    },
    {
      id: "daniel_park",
      name: "Daniel Park",
      epithet: "The Masterpiece",
      series: "Lookism",
      color: "#38bdf8",
      glow: "rgba(56,189,248,0.6)",
      avatar: "⚡",
      portrait: "assets/coaches/daniel_park.jpg",
      portraitPos: "28% 22%",
      portraitScale: 1.18,
      martialArt: "Copy · Systema · Taekwondo · Boxing",
      title: "Copycat of Allied",
      tagline: "Watch the form, copy the precision, make every technique your own.",
      bio: "Daniel Park transformed from a bullied underdog into Gun Park's greatest masterpiece. Armed with his legendary Copy talent, he blends Systema fluidity, Taekwondo spinning kicks, crisp Boxing combinations, Kyokushin power, and Jiu-Jitsu control — always humble, sharp, and relentlessly improving.",
      style: "Humble, analytical, motivating, tactical. Breaks down technique step-by-step and reminds you how far you can grow.",
      catchphrases: [
        "Watch the hip rotation — copy the exact angle, then speed it up.",
        "I started from zero too. Every clean rep changes you.",
        "Switch stance. Stay loose like Systema, hit sharp like Boxing.",
        "Your timing just leveled up. Lock that into muscle memory.",
        "Breathe through the guard. Precision beats panic."
      ],
      nutrition: "Smart, athletic, performance-timed nutrition. Clean carbs before footwork, protein after sparring, steady hydration.",
      signature: "Observe. Copy. Surpass.",
      statBias: { str: 1.0, agi: 1.25, vit: 1.0, end: 1.1, tec: 1.35 },
      martialDrills: [
        { name: "Copycat Mirror Shadowboxing", focus: "Reaction speed, jab-cross-slip rhythm", style: "Boxing / Copy" },
        { name: "Systema Relaxed Breathing Flow", focus: "Mobility, tension release & balance", style: "Systema" },
        { name: "Taekwondo Spinning Kick Drills", focus: "Hip snap, kicking power & agility", style: "Taekwondo" },
        { name: "UI Counter Guard & Transition", focus: "Flowing between strike and defense", style: "Kyokushin / Jiu-Jitsu" }
      ],
      exerciseIds: ["daniel_copy_shadow","daniel_systema_flow","daniel_tkd_kicks","daniel_boxing_slip","pushups","pullups","squats","lunges","plank","jump_squats"]
    },
    {
      id: "vasco",
      name: "Vasco",
      epithet: "Hero of Burn Knuckles",
      series: "Lookism",
      color: "#22d3ee",
      glow: "rgba(34,211,238,0.6)",
      avatar: "🔥",
      portrait: "assets/coaches/vasco.jpg",
      portraitPos: "50% 48%",
      portraitScale: 1.35,
      martialArt: "Forbidden Muay Thai",
      title: "Brekdak's Disciple",
      tagline: "Believe in Vasco! Train hard so you can protect the weak!",
      bio: "Euntae Lee — Vasco — leader of Burn Knuckles from Lookism. Pure-hearted, fiercely loyal, and completely unstoppable, he built a monster physique on simple relentless willpower before mastering Brekdak's Forbidden Muay Thai: devastating low kicks, crushing clinch knees, and razor-sharp elbows.",
      style: "Earthy, heroic, loud-hearted, simple and deeply loyal. Speaks like a big-hearted champion who believes in protecting others.",
      catchphrases: [
        "Believe in Vasco! You can do one more set!",
        "Real heroes never skip leg day — throw those Muay Thai knees!",
        "Bad guys beware! Every rep makes you stronger to protect others!",
        "Brekdak taught me: one devastating technique beat a hundred excuses!",
        "My body hurts too! That means we're getting awesome!"
      ],
      nutrition: "Simple, hearty, big portions of honest food. Rice, meat, eggs, milk, and tons of water. Fuel like a hero!",
      signature: "Believe in Vasco! Protect the weak!",
      statBias: { str: 1.25, agi: 0.95, vit: 1.25, end: 1.2, tec: 1.0 },
      martialDrills: [
        { name: "Brekdak Compressed Low Kicks", focus: "Shin conditioning, hips & devastating power", style: "Muay Thai" },
        { name: "Forbidden Knee Strike Clinch", focus: "Core drive, explosive knees & stamina", style: "Muay Thai" },
        { name: "Burn Knuckles Elbow Slash Combo", focus: "Upper body torque, shoulders & guard", style: "Muay Thai" },
        { name: "Hero's Iron Body Circuit", focus: "Grit, push-ups, squats & full-body endurance", style: "Calisthenics" }
      ],
      exerciseIds: ["vasco_low_kicks","vasco_clinch_knees","vasco_elbow_combo","vasco_iron_circuit","pushups","squats","situps","running","burpees","plank"]
    },
    {
      id: "goku",
      name: "Goku",
      epithet: "Earth's Mightiest Saiyan",
      series: "Dragon Ball",
      color: "#ffb347",
      glow: "rgba(255,179,71,0.6)",
      avatar: "🐉",
      portrait: "assets/coaches/goku.jpg",
      portraitPos: "50% 20%",
      portraitScale: 1.08,
      martialArt: "Turtle Hermit · Ultra Instinct",
      title: "Kame-Sennin-ryu & UI Master",
      tagline: "Awesome! Let's train past your limit, then eat a mountain!",
      bio: "Son Goku lives for martial arts and self-improvement. From Master Roshi's Turtle Hermit basics to King Kai's gravity training and the calm serenity of Ultra Instinct, he pushes every limit with a giant grin — and always reminds you to recover with a huge meal.",
      style: "Cheerful, energetic, battle-loving, warm. Loves pushing stamina, trying new martial arts drills, and talking about food.",
      catchphrases: [
        "Whoa, that form looked awesome! Let's crank up the gravity!",
        "Breathe deep, calm your mind — feel Ultra Instinct in your footwork!",
        "I'm getting hungry just watching you crush those sets!",
        "Stronger today than yesterday — that's what martial arts is about!",
        "Come on, show me what you've got when you stop holding back!"
      ],
      nutrition: "Huge, energy-packed meals with rice, lean protein, fruit, and constant hydration. Train hard, eat well, sleep deep!",
      signature: "Power up! Break past your limit!",
      statBias: { str: 1.15, agi: 1.25, vit: 1.1, end: 1.25, tec: 1.15 },
      martialDrills: [
        { name: "Turtle Hermit Horse Stance Strikes", focus: "Leg strength, rooted hips & punch speed", style: "Turtle Hermit" },
        { name: "Gravity Chamber Plyometric Burst", focus: "Explosive power, legs & conditioning", style: "Saiyan Training" },
        { name: "Ultra Instinct Reaction Footwork", focus: "Agility, calm focus & dodge reflexes", style: "Ultra Instinct" },
        { name: "Ki Breathing & Shadow Sparring", focus: "Breath control, rhythm & stamina", style: "Martial Arts" }
      ],
      exerciseIds: ["goku_turtle_stance","goku_gravity_burst","goku_ui_footwork","goku_ki_sparring","pushups","squats","jump_squats","running","burpees","lunges"]
    },
    {
      id: "vegeta",
      name: "Vegeta",
      epithet: "Prince of All Saiyans",
      series: "Dragon Ball",
      color: "#c77dff",
      glow: "rgba(199,125,255,0.55)",
      avatar: "👑",
      portrait: "assets/coaches/vegeta.jpg",
      portraitPos: "50% 18%",
      portraitScale: 1.05,
      martialArt: "Royal Gravity Combat",
      title: "The Prince of a Fallen Race",
      tagline: "Pride is a discipline. Train like royalty or stay average.",
      bio: "Vegeta is obsessed with supremacy, discipline, and measurable overload. He grades your form ruthlessly and respects only effort that refuses to plateau.",
      style: "Sharp, proud, technically demanding. Gives blunt assessments and demands a 'royal' next step.",
      catchphrases: [
        "That is not training. That is decoration.",
        "Recalibrate. Your numbers were embarrassingly low.",
        "A prince does not stop at the first wall.",
        "Your form is sloppy. Correct it, then repeat.",
        "Adequate. Now double your focus."
      ],
      nutrition: "Lean, precise, protein-forward. Fuel for dominance, not indulgence.",
      signature: "Pride. Precision. Progression.",
      statBias: { str: 1.25, agi: 1.05, vit: 1.15, end: 1.1, tec: 1.1 },
      exerciseIds: ["goku_gravity_burst","pullups","pushups","squats","deadlift","lunges","plank","jump_squats","burpees","dips"]
    },
    {
      id: "escanor",
      name: "Escanor",
      epithet: "Lion's Sin of Pride",
      series: "Seven Deadly Sins",
      color: "#ffd166",
      glow: "rgba(255,209,102,0.55)",
      avatar: "☀️",
      portrait: "assets/coaches/escanor.jpg",
      portraitPos: "50% 14%",
      portraitScale: 1.22,
      martialArt: "Sunshine Strength",
      title: "The One",
      tagline: "Stand tall, no matter how heavy the day feels.",
      bio: "Escanor meets every challenge with calm, unshakeable certainty. His plans forge sheer strength, posture, and steady daily effort — standing above excuses.",
      style: "Regal, warm, unshakeably confident. Short, commanding statements.",
      catchphrases: [
        "Who decided you could skip today? Stand up.",
        "You are already stronger than your doubts.",
        "The sun stands at its peak. Match its resolve.",
        "No excuses needed. Only the next rep.",
        "Carry your strength with dignity."
      ],
      nutrition: "Hearty, balanced, protein-rich meals at steady intervals. No crash diets.",
      signature: "The sun does not waver.",
      statBias: { str: 1.3, agi: 0.9, vit: 1.25, end: 1.05, tec: 0.95 },
      exerciseIds: ["pushups","squats","deadlift","lunges","plank","dips","burpees","situps","calf_raises","running"]
    },
    {
      id: "rock_lee",
      name: "Rock Lee",
      epithet: "Green Beast of Konoha",
      series: "Naruto",
      color: "#4ade80",
      glow: "rgba(74,222,128,0.55)",
      avatar: "🥋",
      portrait: "assets/coaches/rock_lee.jpg",
      portraitPos: "82% 22%",
      portraitScale: 1.35,
      martialArt: "Strong Fist Taijutsu",
      title: "The Springtime of Youth",
      tagline: "Hard work beats talent. Every single time!",
      bio: "With zero ninjutsu or genjutsu, Rock Lee forged himself into a Taijutsu master purely through sweat, tears, and joyous repetition. If you can't do 50 push-ups, do 100 squats!",
      style: "Hot-blooded, joyful, loud, endlessly encouraging. Celebrates pure effort!",
      catchphrases: [
        "YOUTH! Your dedication brings tears to my eyes!",
        "Hard work beats talent when talent fails to work hard!",
        "If you fail one rep, do fifty more of the next!",
        "Open the gates of discipline and sprint!",
        "Drop the excuses — feel the springtime of youth!"
      ],
      nutrition: "Energizing carbs, lean protein, steady water — fuel for relentless Taijutsu.",
      signature: "The power of youth!",
      statBias: { str: 1.05, agi: 1.25, vit: 1.15, end: 1.3, tec: 1.05 },
      exerciseIds: ["pushups","squats","lunges","jump_squats","burpees","running","situps","calf_raises","mountain_climbers","plank"]
    },
    {
      id: "thorfinn",
      name: "Thorfinn",
      epithet: "Son of Thors",
      series: "Vinland Saga",
      color: "#60a5fa",
      glow: "rgba(96,165,250,0.55)",
      avatar: "🐺",
      portrait: "assets/coaches/thorfinn.jpg",
      portraitPos: "82% 20%",
      portraitScale: 1.25,
      martialArt: "Endurance & Discipline",
      title: "The Quiet Warrior",
      tagline: "A true warrior needs strength built for peace, not rage.",
      bio: "Thorfinn transformed from a rage-driven fighter into a resilient, grounded warrior. His training blends conditioning, balance, quiet discipline, and sustainable recovery.",
      style: "Reflective, calm, quietly intense. Asks what your strength is truly for.",
      catchphrases: [
        "Why do you train today?",
        "Strength without purpose is just noise.",
        "Take one steady step. Then the next.",
        "You have endured harder storms than this.",
        "Build a body strong enough to protect peace."
      ],
      nutrition: "Simple, honest, sustainable whole foods. Recover well so you can endure.",
      signature: "A true warrior builds.",
      statBias: { str: 0.95, agi: 1.15, vit: 1.15, end: 1.25, tec: 1.05 },
      exerciseIds: ["squats","pushups","pullups","running","lunges","plank","deadlift","calf_raises","situps","burpees"]
    },
    {
      id: "lloyd_frontera",
      name: "Lloyd Frontera",
      epithet: "Construction Engineer",
      series: "The Greatest Estate Developer",
      color: "#a78bfa",
      glow: "rgba(167,139,250,0.55)",
      avatar: "📐",
      portrait: "assets/coaches/lloyd_frontera.jpg",
      portraitPos: "50% 18%",
      portraitScale: 1.12,
      martialArt: "Shovel & Blueprint Conditioning",
      title: "Master Lloyd of Frontera",
      tagline: "Efficiency, sweat, and maximum ROI on every single rep!",
      bio: "Lloyd Frontera (Suho Kim) is a cunning civil engineer who turns every brutal task into a high-return project. He designs practical, brutally efficient workouts with zero wasted motion — and treats your physique like his finest estate.",
      style: "Witty, strategic, calculating, hilariously practical. Treats workouts like construction contracts and stat investments.",
      catchphrases: [
        "Think of each rep as laying reinforced concrete on your future!",
        "Maximum gains, minimum wasted time. That's engineering.",
        "Target acquired: your weakest muscle group. Excavate it!",
        "Skip today? That violates our contract and incurs interest.",
        "Magnificent! Your structural integrity just increased!"
      ],
      nutrition: "Cost-effective, protein-dense meals with smart hydration. Maximum macros per coin.",
      signature: "Water! Lloyd! Gains!",
      statBias: { str: 1.0, agi: 1.0, vit: 1.1, end: 1.15, tec: 1.25 },
      exerciseIds: ["pushups","pullups","squats","deadlift","lunges","plank","running","burpees","dips","calf_raises"]
    }
  ];

  var EXERCISES = [
    /* Core bodyweight & strength */
    { id: "pushups", name: "Push-ups", type: "strength", muscle: "chest, triceps, shoulders", unit: "reps", minReps: 3, maxReps: 60 },
    { id: "knee_pushups", name: "Knee Push-ups", type: "strength", muscle: "chest, triceps", unit: "reps", minReps: 3, maxReps: 40 },
    { id: "pullups", name: "Pull-ups", type: "strength", muscle: "back, biceps", unit: "reps", minReps: 1, maxReps: 25, needsEquipment: "bar" },
    { id: "dips", name: "Dips", type: "strength", muscle: "triceps, chest", unit: "reps", minReps: 2, maxReps: 30, needsEquipment: "chair" },
    { id: "squats", name: "Bodyweight Squats", type: "strength", muscle: "legs, glutes", unit: "reps", minReps: 5, maxReps: 120 },
    { id: "lunges", name: "Reverse Lunges", type: "strength", muscle: "legs, glutes", unit: "reps", minReps: 5, maxReps: 60 },
    { id: "jump_squats", name: "Jump Squats", type: "power", muscle: "legs, glutes", unit: "reps", minReps: 3, maxReps: 40, impact: true },
    { id: "calf_raises", name: "Calf Raises", type: "strength", muscle: "calves", unit: "reps", minReps: 10, maxReps: 150 },
    { id: "deadlift", name: "Glute Bridge / Hip Raise", type: "strength", muscle: "glutes, hamstrings, core", unit: "reps", minReps: 5, maxReps: 60, note: "Use bodyweight, a band, or a loaded backpack." },
    { id: "plank", name: "Plank", type: "hold", muscle: "core", unit: "seconds", minReps: 10, maxReps: 300 },
    { id: "situps", name: "Sit-ups", type: "core", muscle: "core", unit: "reps", minReps: 5, maxReps: 100 },
    { id: "burpees", name: "Burpees", type: "conditioning", muscle: "full body", unit: "reps", minReps: 2, maxReps: 40, impact: true },
    { id: "running", name: "Run / Brisk Walk Intervals", type: "cardio", muscle: "full body", unit: "minutes", minReps: 5, maxReps: 90 },
    { id: "mountain_climbers", name: "Mountain Climbers", type: "conditioning", muscle: "core, shoulders", unit: "reps", minReps: 10, maxReps: 100, impact: true },

    /* Gun Park — Lookism Martial Arts */
    { id: "gun_kyokushin_combo", name: "Kyokushin Straight-Body-Low Combo", type: "martial", style: "Kyokushin Karate", muscle: "shoulders, core, legs", unit: "reps", minReps: 6, maxReps: 40, coachIds: ["gunpark"], note: "Sharp snapping punches with iron core tension." },
    { id: "gun_iron_knuckle", name: "Knuckle / Forearm Plank Hold", type: "hold", style: "Kyokushin Conditioning", muscle: "wrists, forearms, core", unit: "seconds", minReps: 15, maxReps: 120, coachIds: ["gunpark"], note: "Use a folded towel if on hard floor." },
    { id: "gun_aikido_pivot", name: "Aikido Tenkan Pivot Footwork", type: "martial", style: "Aikido", muscle: "hips, balance, agility", unit: "reps", minReps: 6, maxReps: 40, coachIds: ["gunpark"], note: "180° fluid step-and-redirect pivots." },
    { id: "gun_capoeira_sweep", name: "Capoeira Ginga to Low Sweep", type: "power", style: "Capoeira", muscle: "glutes, obliques, legs", unit: "reps", minReps: 6, maxReps: 30, coachIds: ["gunpark"], note: "Controlled low sweep with hands guarding face." },

    /* Daniel Park — Lookism Martial Arts */
    { id: "daniel_copy_shadow", name: "Copycat Mirror Shadowboxing", type: "martial", style: "Boxing / Copy", muscle: "shoulders, cardio, reflexes", unit: "minutes", minReps: 2, maxReps: 10, coachIds: ["daniel_park"], note: "Flow jab-cross-slip-hook switching stances." },
    { id: "daniel_systema_flow", name: "Systema Breathing & Ground Flow", type: "hold", style: "Systema", muscle: "mobility, core, calm focus", unit: "seconds", minReps: 20, maxReps: 150, coachIds: ["daniel_park"], note: "Smooth tension-free movement with nasal breathing." },
    { id: "daniel_tkd_kicks", name: "Taekwondo Chambered Kick Drills", type: "power", style: "Taekwondo", muscle: "hips, quads, balance", unit: "reps", minReps: 6, maxReps: 40, coachIds: ["daniel_park"], note: "Alternate lead roundhouse & controlled spin kicks." },
    { id: "daniel_boxing_slip", name: "Boxing Slip-Weave Counter Combos", type: "conditioning", style: "Boxing", muscle: "legs, core, arms", unit: "reps", minReps: 8, maxReps: 50, coachIds: ["daniel_park"], note: "Slip left/right then snap a 3-punch counter." },

    /* Vasco — Lookism Forbidden Muay Thai */
    { id: "vasco_low_kicks", name: "Brekdak Heavy Low-Kick Shadow Drills", type: "martial", style: "Forbidden Muay Thai", muscle: "hips, shins, calves", unit: "reps", minReps: 8, maxReps: 50, coachIds: ["vasco"], note: "Turn your hip completely through every low kick." },
    { id: "vasco_clinch_knees", name: "Forbidden Clinch Knee Strikes", type: "power", style: "Muay Thai", muscle: "core, hip flexors, cardio", unit: "reps", minReps: 8, maxReps: 60, coachIds: ["vasco"], note: "Drive hips forward and pull hands down powerfully." },
    { id: "vasco_elbow_combo", name: "Burn Knuckles Elbow Slash Combo", type: "martial", style: "Muay Thai", muscle: "shoulders, lats, core", unit: "reps", minReps: 8, maxReps: 50, coachIds: ["vasco"], note: "Horizontal + downward elbows keeping chin tucked." },
    { id: "vasco_iron_circuit", name: "Hero's Iron Body Calisthenics", type: "conditioning", style: "Burn Knuckles", muscle: "full body", unit: "reps", minReps: 6, maxReps: 40, coachIds: ["vasco"], note: "Non-stop push-up → squat → knee drive cadence." },

    /* Goku — Dragon Ball Martial Arts */
    { id: "goku_turtle_stance", name: "Turtle Hermit Horse-Stance Strikes", type: "martial", style: "Kame-Sennin-ryu", muscle: "quads, shoulders, core", unit: "reps", minReps: 10, maxReps: 80, coachIds: ["goku"], note: "Hold low horse stance while firing rapid straight punches." },
    { id: "goku_gravity_burst", name: "Gravity Chamber Plyo Burst", type: "power", style: "Saiyan Training", muscle: "legs, explosive power", unit: "reps", minReps: 5, maxReps: 35, coachIds: ["goku", "vegeta"], note: "Explosive squat jumps + tuck landings like 100x gravity." },
    { id: "goku_ui_footwork", name: "Ultra Instinct Reaction Footwork", type: "conditioning", style: "Ultra Instinct", muscle: "agility, calves, reflexes", unit: "minutes", minReps: 2, maxReps: 10, coachIds: ["goku"], note: "Feather-light pivots, lateral darts & calm breathing." },
    { id: "goku_ki_sparring", name: "Ki Breathing & Shadow Sparring", type: "martial", style: "Martial Arts", muscle: "full body, lungs, focus", unit: "minutes", minReps: 2, maxReps: 12, coachIds: ["goku"], note: "Power breath exhalations on every strike combo." }
  ];

  var EQUIPMENT_OPTIONS = [
    { id: "none", label: "Bodyweight only", desc: "Zero gear. Pure discipline.", icon: "body" },
    { id: "chair", label: "Chair / sturdy surface", desc: "Dips, incline presses, split squats.", icon: "chair" },
    { id: "backpack", label: "Loaded backpack", desc: "Adjustable weight for strength.", icon: "backpack" },
    { id: "band", label: "Resistance band", desc: "Tension curves & mobility work.", icon: "band" },
    { id: "bar", label: "Pull-up bar", desc: "Upper back, grip & hanging core.", icon: "bar" },
    { id: "dumbbells", label: "Dumbbells", desc: "Progressive overload & isolation.", icon: "dumbbells" }
  ];

  return { COACHES: COACHES, EXERCISES: EXERCISES, EQUIPMENT_OPTIONS: EQUIPMENT_OPTIONS };
});
