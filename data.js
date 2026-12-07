const MUFROQUEST_DATA = {
  homeBackgrounds: {
    default: "assets/backgrounds/home-default.png",
    tariq: "assets/backgrounds/home-tariq.png",
    nabil: "assets/backgrounds/home-nabil.png",
    rizal: "assets/backgrounds/home-rizal.png"
  },
  missions: [
    {
      id: "tariq",
      number: 1,
      heroName: "Tariq",
      title: "Tariq — Bara di Lembah Pegunungan",
      shortTitle: "Bara di Lembah Pegunungan",
      story: "Memulihkan mata air utama yang mengering dan tersegel kekuatan batu purba demi menyelamatkan warga desa.",
      stake: "Mampukah Tariq menembus segel batu purba sebelum lembah kehabisan air?",
      emoji: "🏔️",
      themeClass: "tariq",
      heroColors: { robe: "#059669", scarf: "#fef08a", skin: "#f1c27d", weapon: "#38bdf8" },
      heroSprites: {
        idle: "assets/characters/tariq-idle.png",
        attack: "assets/characters/tariq-attack.png",
        hit: "assets/characters/tariq-hit.png"
      },
      maps: [
        {
          id: "tariq_p1",
          stageNum: 1,
          name: "Hutan Pinus Lembah",
          theme: "forest",
          bgImage: "assets/backgrounds/tariq-p1-map.png",
          duelBgImage: "assets/backgrounds/tariq-p1-duel.png",
          narration: "Perjalanan Tariq dimulai di Hutan Pinus Lembah. Angin pegunungan berembus kencang membawa jejak menuju hulu. Kumpulkan 8 mufradat alam di sepanjang jalur sebelum menghadapi Penjaga Hutan.",
          boss: {
            name: "Penjaga Rimba Pinus",
            maxHp: 110,
            color: "#166534",
            accent: "#86efac",
            sprites: {
              idle: "assets/characters/boss-tariq-1-idle.png",
              attack: "assets/characters/boss-tariq-1-attack.png",
              hit: "assets/characters/boss-tariq-1-hit.png"
            }
          },
          words: [
            { ar: "غَابَةٌ", latin: "ghābah", id: "hutan" },
            { ar: "شَجَرَةٌ", latin: "syajarah", id: "pohon" },
            { ar: "وَرَقَةٌ", latin: "waraqah", id: "daun" },
            { ar: "رِيحٌ", latin: "rīḥ", id: "angin" },
            { ar: "طَرِيقٌ", latin: "ṭarīq", id: "jalan" },
            { ar: "مَشَى", latin: "masyā", id: "berjalan" },
            { ar: "أَمَامَ", latin: "amāma", id: "di depan" },
            { ar: "خَلْفَ", latin: "khalfa", id: "di belakang" }
          ]
        },
        {
          id: "tariq_p2",
          stageNum: 2,
          name: "Ngarai Batu Kering",
          theme: "canyon",
          bgImage: "assets/backgrounds/tariq-p2-map.png",
          duelBgImage: "assets/backgrounds/tariq-p2-duel.png",
          narration: "Tariq tiba di Ngarai Batu Kering yang terik. Tebing cadas menjulang menghadang jalan menuju hulu mata air. Kuasai 8 mufradat medan berbatu untuk menundukkan Golem Ngarai.",
          boss: {
            name: "Golem Ngarai Kering",
            maxHp: 130,
            color: "#9a3412",
            accent: "#fdba74",
            sprites: {
              idle: "assets/characters/boss-tariq-2-idle.png",
              attack: "assets/characters/boss-tariq-2-attack.png",
              hit: "assets/characters/boss-tariq-2-hit.png"
            }
          },
          words: [
            { ar: "جَبَلٌ", latin: "jabal", id: "gunung" },
            { ar: "صَخْرَةٌ", latin: "ṣakhrah", id: "batu besar" },
            { ar: "حَارٌّ", latin: "ḥārr", id: "panas" },
            { ar: "شَمْسٌ", latin: "syams", id: "matahari" },
            { ar: "جَافٌّ", latin: "jāff", id: "kering" },
            { ar: "صَعِدَ", latin: "ṣa'ida", id: "mendaki / naik" },
            { ar: "نَزَلَ", latin: "nazala", id: "turun" },
            { ar: "قَوِيٌّ", latin: "qawiyy", id: "kuat" }
          ]
        },
        {
          id: "tariq_p3",
          stageNum: 3,
          name: "Hulu Mata Air Suci",
          theme: "spring",
          bgImage: "assets/backgrounds/tariq-p3-map.png",
          duelBgImage: "assets/backgrounds/tariq-p3-duel.png",
          narration: "Inilah pusat segel di Hulu Mata Air Suci! Batu purba raksasa membendung aliran air desa. Pelajari 8 mufradat mata air dan hancurkan segel terakhir!",
          boss: {
            name: "Raksasa Batu Purba",
            maxHp: 150,
            color: "#1e40af",
            accent: "#7dd3fc",
            sprites: {
              idle: "assets/characters/boss-tariq-3-idle.png",
              attack: "assets/characters/boss-tariq-3-attack.png",
              hit: "assets/characters/boss-tariq-3-hit.png"
            }
          },
          words: [
            { ar: "مَاءٌ", latin: "mā'", id: "air" },
            { ar: "نَبْعٌ", latin: "nab'", id: "mata air" },
            { ar: "بَارِدٌ", latin: "bārid", id: "dingin" },
            { ar: "نُورٌ", latin: "nūr", id: "cahaya" },
            { ar: "جَرَى", latin: "jarā", id: "mengalir" },
            { ar: "فَتَحَ", latin: "fataḥa", id: "membuka" },
            { ar: "صَافٍ", latin: "ṣāfin", id: "jernih" },
            { ar: "نَجَاةٌ", latin: "najāh", id: "keselamatan" }
          ]
        }
      ]
    },
    {
      id: "nabil",
      number: 2,
      heroName: "Nabil",
      title: "Nabil — Bayang di Balik Reruntuhan Kota Tua",
      shortTitle: "Bayang di Balik Reruntuhan Kota Tua",
      story: "Menghentikan sindikat pemburu barang kuno gelap yang menjarah prasasti bersejarah di situs kota tua.",
      stake: "Sanggupkah Nabil mengamankan prasasti kuno sebelum jatuh ke tangan sindikat gelap?",
      emoji: "🏛️",
      themeClass: "nabil",
      heroColors: { robe: "#b45309", scarf: "#fde68a", skin: "#e0ac69", weapon: "#fbbf24" },
      heroSprites: {
        idle: "assets/characters/nabil-idle.png",
        attack: "assets/characters/nabil-attack.png",
        hit: "assets/characters/nabil-hit.png"
      },
      maps: [
        {
          id: "nabil_p1",
          stageNum: 1,
          name: "Gerbang Kota Tua",
          theme: "ruins_gate",
          bgImage: "assets/backgrounds/nabil-p1-map.png",
          duelBgImage: "assets/backgrounds/nabil-p1-duel.png",
          narration: "Nabil menyusup ke Gerbang Kota Tua saat senja turun. Para penjaga bayaran sindikat berjaga di balik tembok benteng. Kumpulkan 8 mufradat bangunan untuk menerobos masuk.",
          boss: {
            name: "Kepala Penjaga Gerbang",
            maxHp: 115,
            color: "#78350f",
            accent: "#fcd34d",
            sprites: {
              idle: "assets/characters/boss-nabil-1-idle.png",
              attack: "assets/characters/boss-nabil-1-attack.png",
              hit: "assets/characters/boss-nabil-1-hit.png"
            }
          },
          words: [
            { ar: "بَابٌ", latin: "bāb", id: "pintu / gerbang" },
            { ar: "سُورٌ", latin: "sūr", id: "tembok / benteng" },
            { ar: "قَدِيمٌ", latin: "qadīm", id: "kuno / lama" },
            { ar: "مَدِينَةٌ", latin: "madīnah", id: "kota" },
            { ar: "دَخَلَ", latin: "dakhala", id: "masuk" },
            { ar: "خَرَجَ", latin: "kharaja", id: "keluar" },
            { ar: "حَارِسٌ", latin: "ḥāris", id: "penjaga" },
            { ar: "مِفْتَاحٌ", latin: "miftāḥ", id: "kunci" }
          ]
        },
        {
          id: "nabil_p2",
          stageNum: 2,
          name: "Lorong Bawah Tanah",
          theme: "underground",
          bgImage: "assets/backgrounds/nabil-p2-map.png",
          duelBgImage: "assets/backgrounds/nabil-p2-duel.png",
          narration: "Jejak sindikat mengarah ke Lorong Bawah Tanah yang gelap dan sempit. Temukan 8 mufradat pencarian sebelum bayangan penyergap menutup jalan keluar.",
          boss: {
            name: "Pengintai Lorong Gelap",
            maxHp: 135,
            color: "#312e81",
            accent: "#a5b4fc",
            sprites: {
              idle: "assets/characters/boss-nabil-2-idle.png",
              attack: "assets/characters/boss-nabil-2-attack.png",
              hit: "assets/characters/boss-nabil-2-hit.png"
            }
          },
          words: [
            { ar: "مَظْلَمٌ", latin: "maẓlam", id: "gelap" },
            { ar: "تَحْتَ", latin: "taḥta", id: "di bawah" },
            { ar: "طَوِيلٌ", latin: "ṭawīl", id: "panjang" },
            { ar: "ضَيِّقٌ", latin: "ḍayyiq", id: "sempit" },
            { ar: "بَحَثَ", latin: "baḥatha", id: "mencari" },
            { ar: "وَجَدَ", latin: "wajada", id: "menemukan" },
            { ar: "صَوْتٌ", latin: "ṣawt", id: "suara" },
            { ar: "ظِلٌّ", latin: "ẓill", id: "bayangan" }
          ]
        },
        {
          id: "nabil_p3",
          stageNum: 3,
          name: "Balai Prasasti Utama",
          theme: "hall",
          bgImage: "assets/backgrounds/nabil-p3-map.png",
          duelBgImage: "assets/backgrounds/nabil-p3-duel.png",
          narration: "Pemimpin sindikat sudah berada di Balai Prasasti Utama! Kuasai 8 mufradat catatan dan kitab untuk merebut kembali warisan kota tua.",
          boss: {
            name: "Dalang Sindikat Artefak",
            maxHp: 155,
            color: "#881337",
            accent: "#fda4af",
            sprites: {
              idle: "assets/characters/boss-nabil-3-idle.png",
              attack: "assets/characters/boss-nabil-3-attack.png",
              hit: "assets/characters/boss-nabil-3-hit.png"
            }
          },
          words: [
            { ar: "كِتَابٌ", latin: "kitāb", id: "kitab / buku" },
            { ar: "رِسَالَةٌ", latin: "risālah", id: "pesan / catatan" },
            { ar: "غُرْفَةٌ", latin: "ghurfah", id: "ruangan / balai" },
            { ar: "حَفِظَ", latin: "ḥafiẓa", id: "menjaga / menyimpan" },
            { ar: "قَرَأَ", latin: "qara'a", id: "membaca" },
            { ar: "كَتَبَ", latin: "kataba", id: "menulis" },
            { ar: "سِرٌّ", latin: "sirr", id: "rahasia" },
            { ar: "نَصْرٌ", latin: "naṣr", id: "kemenangan" }
          ]
        }
      ]
    },
    {
      id: "rizal",
      number: 3,
      heroName: "Rizal",
      title: "Rizal — Mengamankan Jalur Bantuan",
      shortTitle: "Mengamankan Jalur Bantuan",
      story: "Membuka jalur kiriman makanan dan obat-obatan untuk warga yang diblokir paksa oleh komplotan perampok.",
      stake: "Berhasilkah Rizal menembus blokade ngarai demi mengantar logistik warga?",
      emoji: "🛡️",
      themeClass: "rizal",
      heroColors: { robe: "#0369a1", scarf: "#e0f2fe", skin: "#d2996c", weapon: "#38bdf8" },
      heroSprites: {
        idle: "assets/characters/rizal-idle.png",
        attack: "assets/characters/rizal-attack.png",
        hit: "assets/characters/rizal-hit.png"
      },
      maps: [
        {
          id: "rizal_p1",
          stageNum: 1,
          name: "Persimpangan Jurang Batu",
          theme: "cliff",
          bgImage: "assets/backgrounds/rizal-p1-map.png",
          duelBgImage: "assets/backgrounds/rizal-p1-duel.png",
          narration: "Rizal memimpin pengawalan logistik melewati Persimpangan Jurang Batu. Kumpulkan 8 mufradat arah dan kewaspadaan sebelum menghadapi pengintai perampok.",
          boss: {
            name: "Pengintai Jurang Batu",
            maxHp: 115,
            color: "#334155",
            accent: "#94a3b8",
            sprites: {
              idle: "assets/characters/boss-rizal-1-idle.png",
              attack: "assets/characters/boss-rizal-1-attack.png",
              hit: "assets/characters/boss-rizal-1-hit.png"
            }
          },
          words: [
            { ar: "مَفْرَقٌ", latin: "mafraq", id: "persimpangan" },
            { ar: "حُفْرَةٌ", latin: "ḥufrah", id: "jurang / lubang" },
            { ar: "قَرِيبٌ", latin: "qarīb", id: "dekat" },
            { ar: "بَعِيدٌ", latin: "ba'īd", id: "jauh" },
            { ar: "يَمِينٌ", latin: "yamīn", id: "kanan" },
            { ar: "يَسَارٌ", latin: "yasār", id: "kiri" },
            { ar: "اِنْتَبَهَ", latin: "intabaha", id: "waspada / memperhatikan" },
            { ar: "سَرِيعٌ", latin: "sarī'", id: "cepat" }
          ]
        },
        {
          id: "rizal_p2",
          stageNum: 2,
          name: "Bekas Pos Singgah",
          theme: "outpost",
          bgImage: "assets/backgrounds/rizal-p2-map.png",
          duelBgImage: "assets/backgrounds/rizal-p2-duel.png",
          narration: "Rombongan tiba di Bekas Pos Singgah menjelang pergantian waktu. Kuasai 8 mufradat waktu dan perbekalan untuk mematahkan penyergapan malam.",
          boss: {
            name: "Komandan Pos Bajakan",
            maxHp: 135,
            color: "#4c1d95",
            accent: "#c4b5fd",
            sprites: {
              idle: "assets/characters/boss-rizal-2-idle.png",
              attack: "assets/characters/boss-rizal-2-attack.png",
              hit: "assets/characters/boss-rizal-2-hit.png"
            }
          },
          words: [
            { ar: "صَبَاحٌ", latin: "ṣabāḥ", id: "pagi" },
            { ar: "مَسَاءٌ", latin: "masā'", id: "sore / petang" },
            { ar: "لَيْلٌ", latin: "layl", id: "malam" },
            { ar: "اِسْتَرَاحَ", latin: "istarāḥa", id: "beristirahat" },
            { ar: "اِنْتَظَرَ", latin: "intaẓara", id: "menunggu" },
            { ar: "زَادٌ", latin: "zād", id: "bekal" },
            { ar: "سَاعَةٌ", latin: "sā'ah", id: "jam / waktu" },
            { ar: "أَمَانٌ", latin: "amān", id: "aman" }
          ]
        },
        {
          id: "rizal_p3",
          stageNum: 3,
          name: "Ngarai Penghadangan Utama",
          theme: "gorge",
          bgImage: "assets/backgrounds/rizal-p3-map.png",
          duelBgImage: "assets/backgrounds/rizal-p3-duel.png",
          narration: "Barikade terakhir berdiri di Ngarai Penghadangan Utama! Pelajari 8 mufradat bantuan dan logistik untuk membuka jalan menuju desa!",
          boss: {
            name: "Panglima Blokade Ngarai",
            maxHp: 155,
            color: "#991b1b",
            accent: "#fca5a5",
            sprites: {
              idle: "assets/characters/boss-rizal-3-idle.png",
              attack: "assets/characters/boss-rizal-3-attack.png",
              hit: "assets/characters/boss-rizal-3-hit.png"
            }
          },
          words: [
            { ar: "طَعَامٌ", latin: "ṭa'ām", id: "makanan" },
            { ar: "دَوَاءٌ", latin: "dawā'", id: "obat" },
            { ar: "حَمَلَ", latin: "ḥamala", id: "membawa" },
            { ar: "وَصَلَ", latin: "waṣala", id: "sampai / tiba" },
            { ar: "سَاعَدَ", latin: "sā'ada", id: "menolong / membantu" },
            { ar: "حَمَى", latin: "ḥamā", id: "melindungi" },
            { ar: "أَعْطَى", latin: "a'ṭā", id: "memberi" },
            { ar: "شُكْرٌ", latin: "syukr", id: "terima kasih" }
          ]
        }
      ]
    }
  ]
};
