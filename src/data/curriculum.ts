export type IndustryTrack =
  | 'At Home'
  | 'School'
  | 'Airport'
  | 'Business'
  | 'Travel'
  | 'Casual Social';

export type DialectId =
  | 'id-formal'
  | 'id-jaksel'
  | 'id-javanese'
  | 'id-balinese'
  | 'en-business'
  | 'en-regional';

export interface SubjectInfo {
  id: IndustryTrack;
  label: string;
  bilingualLabel: string;
  description: string;
  imageUrl: string;
}

export interface DialectOption {
  id: DialectId;
  name: string;
  region: string;
  bcp47: 'id-ID' | 'en-US' | 'en-GB' | 'en-AU';
  languageLabel: 'Bahasa Indonesia' | 'English';
  description: string;
  sampleMarker: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  industry: IndustryTrack;
  dialect: DialectId;
  targetLanguage: 'Bahasa Indonesia' | 'English';
  targetText: string;
  translation: string;
  phoneticGuide: string;
  focusPhonemes: string[];
  difficulty: 'Essential' | 'Intermediate' | 'Advanced';
  culturalTip: string;
  imageUrl: string;
}

export interface FlashcardItem {
  id: string;
  industry: IndustryTrack;
  dialect: DialectId;
  term: string;
  translation: string;
  phonetic: string;
  dialectVariant: string;
  exampleSentence: string;
  exampleTranslation: string;
  usageNote: string;
  masteryLevel: 'New' | 'Reviewing' | 'Mastered';
}

export interface RoleplayScenario {
  id: string;
  title: string;
  industry: IndustryTrack;
  dialect: DialectId;
  agentName: string;
  agentRole: string;
  settingDescription: string;
  imageUrl: string;
  openingLineTarget: string;
  openingLineTranslation: string;
  suggestedStarters: Array<{ phrase: string; translation: string }>;
}

export interface DailyChallengeItem {
  id: string;
  title: string;
  industry: IndustryTrack;
  targetPhrase: string;
  translation: string;
  xpReward: number;
  friendTopScorer: string;
  friendScore: number;
}

export interface FriendCompetitor {
  id: string;
  name: string;
  location: string;
  dialectFocus: string;
  weeklyXp: number;
  streakDays: number;
  pronunciationAvg: number;
  isCurrentUser?: boolean;
}

export const MASCOT_IMAGE_URL =
  '/src/assets/images/mascot_garuda_guide_1795961127361.jpg';
export const HERO_LEARNLINK_URL =
  '/src/assets/images/hero_learnlink_studio_1796027666500.jpg';
export const HERO_SKYLINE_URL =
  '/src/assets/images/hero_jakarta_skyline_cultural_1795961127766.jpg';
export const SCENE_HOME_URL =
  '/src/assets/images/scene_home_family_conversation_1796027663245.jpg';
export const SCENE_SCHOOL_URL =
  '/src/assets/images/scene_school_campus_classroom_1796027664602.jpg';
export const SCENE_AIRPORT_URL =
  '/src/assets/images/scene_airport_international_terminal_1796027667172.jpg';
export const SCENARIO_BUSINESS_URL =
  '/src/assets/images/scenario_business_boardroom_1795961129065.jpg';
export const SCENARIO_TRAVEL_URL =
  '/src/assets/images/scenario_travel_archipelago_1795961130812.jpg';
export const SCENE_SOCIAL_URL =
  '/src/assets/images/scene_casual_social_cafe_1796027666360.jpg';

export const SUBJECT_CATALOG: SubjectInfo[] = [
  {
    id: 'At Home',
    label: 'At Home',
    bilingualLabel: 'Di Rumah · Family & Daily Life',
    description: 'Breakfast routines, family check-ins, hosting relatives, and warm household dialogue.',
    imageUrl: SCENE_HOME_URL,
  },
  {
    id: 'School',
    label: 'School',
    bilingualLabel: 'Sekolah & Kampus · Study',
    description: 'Asking teachers questions, group presentations, homework discussions, and campus life.',
    imageUrl: SCENE_SCHOOL_URL,
  },
  {
    id: 'Airport',
    label: 'Airport',
    bilingualLabel: 'Bandara · Flights & Customs',
    description: 'Check-in desks, boarding gate changes, passport control, and luggage pickup.',
    imageUrl: SCENE_AIRPORT_URL,
  },
  {
    id: 'Business',
    label: 'Business',
    bilingualLabel: 'Bisnis · Meetings & Pitches',
    description: 'Executive openings, partnership negotiations, and cross-border briefings.',
    imageUrl: SCENARIO_BUSINESS_URL,
  },
  {
    id: 'Travel',
    label: 'Travel',
    bilingualLabel: 'Wisata · Markets & Islands',
    description: 'Booking boats, speaking with local artisans, dining, and exploring regions.',
    imageUrl: SCENARIO_TRAVEL_URL,
  },
  {
    id: 'Casual Social',
    label: 'Casual Social',
    bilingualLabel: 'Santai · Cafes & Friends',
    description: 'Specialty coffee meetups, weekend plans, and natural everyday banter.',
    imageUrl: SCENE_SOCIAL_URL,
  },
];

export const DIALECT_OPTIONS: DialectOption[] = [
  {
    id: 'id-formal',
    name: 'Bahasa Indonesia Baku',
    region: 'National Formal & Clear Standard',
    bcp47: 'id-ID',
    languageLabel: 'Bahasa Indonesia',
    description:
      'Crisp, standardized Indonesian used in schools, airports, offices, and polite everyday conversations.',
    sampleMarker: 'Uses clear affixes (me-, ber-, -kan) and polite pronouns (Anda, Bapak, Ibu).',
  },
  {
    id: 'id-jaksel',
    name: 'Jakarta Gaul / Everyday Urban',
    region: 'Jakarta Cafe, Home & Social Scene',
    bcp47: 'id-ID',
    languageLabel: 'Bahasa Indonesia',
    description:
      'Relaxed colloquial Jakarta speech blending natural particles with modern bilingual phrases.',
    sampleMarker: 'Uses aku/kamu or gue/lo, particles like sih, dong, banget, and casual phrasing.',
  },
  {
    id: 'id-javanese',
    name: 'Javanese-Indonesian (Yogyakarta & Solo)',
    region: 'Central & East Java Cultural Nuance',
    bcp47: 'id-ID',
    languageLabel: 'Bahasa Indonesia',
    description:
      'Warm, respectful cadence incorporating Javanese politeness markers and gentle vowel transitions.',
    sampleMarker: 'Includes Monggo (please), Nggih (yes), Matur nuwun (thank you), and Mas/Mbak.',
  },
  {
    id: 'id-balinese',
    name: 'Balinese Hospitality Indonesian',
    region: 'Bali & Nusa Tenggara Coast',
    bcp47: 'id-ID',
    languageLabel: 'Bahasa Indonesia',
    description:
      'Melodic island phrasing used across coastal homes, resorts, artisan markets, and harbors.',
    sampleMarker: 'Warm greetings like Om Swastiastu, Suksma, and Bli / Gek honorifics.',
  },
  {
    id: 'en-business',
    name: 'Clear International English (US)',
    region: 'Global Airport, School & Executive Standard',
    bcp47: 'en-US',
    languageLabel: 'English',
    description:
      'High-clarity international English ideal for school presentations, airports, and daily life.',
    sampleMarker: 'Focuses on clear "th" sounds, final consonants, and natural sentence rhythm.',
  },
  {
    id: 'en-regional',
    name: 'Commonwealth & Travel English (UK)',
    region: 'Singapore / Australia / UK Corridor',
    bcp47: 'en-GB',
    languageLabel: 'English',
    description:
      'Warm conversational English cadence for international flights, hospitality, and study abroad.',
    sampleMarker: 'Focuses on crisp vowel clarity, polite rising intonation, and idiomatic ease.',
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  // AT HOME
  {
    id: 'read-home-id-1',
    title: 'Morning Family Breakfast Table',
    industry: 'At Home',
    dialect: 'id-formal',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Selamat pagi semuanya. Sarapan sudah siap di meja makan. Tolong bantu ambilkan teh hangat dan buah segar sebelum kita berangkat hari ini.',
    translation:
      'Good morning everyone. Breakfast is ready on the dining table. Please help bring the warm tea and fresh fruit before we head out today.',
    phoneticGuide:
      'Se-LA-mat PA-gi se-mu-A-nya. Sa-RA-pan SU-dah SI-ap di ME-ja MA-kan. TO-long BAN-tu am-BIL-kan teh HA-ngat...',
    focusPhonemes: ['Gentle velar nasal /ŋ/ in hangat & berangkat', 'Open vowel clarity in sarapan & meja'],
    difficulty: 'Essential',
    culturalTip:
      'Adding "Tolong bantu..." (Please help...) keeps household requests warm and cooperative in Indonesian families.',
    imageUrl: SCENE_HOME_URL,
  },
  {
    id: 'read-home-en-1',
    title: 'Evening Dinner & Weekend Plans at Home',
    industry: 'At Home',
    dialect: 'en-business',
    targetLanguage: 'English',
    targetText:
      'Thank you for cooking dinner tonight. Everything tastes wonderful, and I would love to help wash the dishes before we watch a movie together.',
    translation:
      'Terima kasih sudah memasak makan malam hari ini. Semuanya terasa sangat enak, dan aku ingin membantu mencuci piring sebelum kita menonton film bersama.',
    phoneticGuide:
      'THANK yoo for KOO-king DI-ner too-NITE. EV-ree-thing taysts WUN-der-ful, and I wood luv too help wash the DI-shez...',
    focusPhonemes: ['Voiceless /θ/ in Thank & Everything', 'Final /z/ sound in dishes & tastes'],
    difficulty: 'Essential',
    culturalTip:
      'Offering to help with dishes right after complimenting the meal is a natural way to express warmth in English-speaking homes.',
    imageUrl: SCENE_HOME_URL,
  },

  // SCHOOL
  {
    id: 'read-school-id-1',
    title: 'Asking a Question in Class Seminar',
    industry: 'School',
    dialect: 'id-formal',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Permisi Pak, bolehkah saya bertanya tentang tugas kelompok minggu depan? Kelompok kami ingin memastikan topik presentasi sudah sesuai dengan panduan.',
    translation:
      'Excuse me sir, may I ask about next week’s group assignment? Our group wants to make sure our presentation topic matches the guidelines.',
    phoneticGuide:
      'Per-MI-si Pak, bo-LEH-kah SA-ya ber-TA-nya ten-TANG TU-gas ke-LOM-pok MING-gu de-PAN?',
    focusPhonemes: ['Palatal nasal /ɲ/ in bertanya', 'Crisp rolled /r/ in permisi & presentasi'],
    difficulty: 'Essential',
    culturalTip:
      'Opening with "Permisi Pak/Bu, bolehkah saya bertanya..." shows immediate academic courtesy to teachers and lecturers.',
    imageUrl: SCENE_SCHOOL_URL,
  },
  {
    id: 'read-school-en-1',
    title: 'Collaborating on a Campus Research Project',
    industry: 'School',
    dialect: 'en-business',
    targetLanguage: 'English',
    targetText:
      'Let us meet in the library after third period so we can review our science notes, organize the slides, and practice our group presentation together.',
    translation:
      'Mari kita bertemu di perpustakaan setelah jam pelajaran ketiga agar kita bisa meninjau catatan sains, menyusun slide, dan berlatih presentasi kelompok bersama.',
    phoneticGuide:
      'Let us meet in the LI-brer-ee AF-ter thurd PEER-ee-ud so we can re-VYOO our SI-ens notes...',
    focusPhonemes: ['Voiceless /θ/ in third', 'Clear consonant cluster /pr/ in practice & presentation'],
    difficulty: 'Intermediate',
    culturalTip:
      'Using inclusive phrasing like "Let us..." or "So we can..." encourages active teamwork during school projects.',
    imageUrl: SCENE_SCHOOL_URL,
  },

  // AIRPORT
  {
    id: 'read-airport-id-1',
    title: 'International Check-In & Boarding Gate',
    industry: 'Airport',
    dialect: 'id-formal',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Selamat pagi Mbak, ini paspor dan tiket penerbangan saya ke Jakarta. Apakah koper ini bisa langsung masuk bagasi dan di gerbang berapa pesawatnya berangkat?',
    translation:
      'Good morning miss, here are my passport and flight ticket to Jakarta. Can this suitcase be checked into baggage directly, and from which gate does the plane depart?',
    phoneticGuide:
      'Se-LA-mat PA-gi Mbak, I-ni PAS-por dan TI-ket pe-ner-BA-ngan SA-ya ke Ja-KAR-ta. A-pa-kah KO-per I-ni...',
    focusPhonemes: ['Clear /ng/ in penerbangan & langsung', 'Unaspirated /p/ and /k/ in paspor & koper'],
    difficulty: 'Essential',
    culturalTip:
      'At Indonesian airports like Soekarno-Hatta (CGK) or Ngurah Rai (DPS), addressing airline staff as "Mbak" or "Mas" sounds friendly and polite.',
    imageUrl: SCENE_AIRPORT_URL,
  },
  {
    id: 'read-airport-en-1',
    title: 'Navigating Customs & Flight Connections',
    industry: 'Airport',
    dialect: 'en-regional',
    targetLanguage: 'English',
    targetText:
      'Excuse me, my connecting flight leaves from Gate B twenty-four in forty minutes. Could you point me toward the fastest security checkpoint and passport control?',
    translation:
      'Permisi, penerbangan lanjutan saya berangkat dari Gerbang B dua puluh empat dalam empat puluh menit. Bisakah Anda menunjukkan jalur pemeriksaan keamanan dan kontrol paspor tercepat?',
    phoneticGuide:
      'Ek-SKYOOZ me, my kuh-NEK-ting flite leevz from Gayt Bee TWEN-tee-for in FOR-tee MI-nits...',
    focusPhonemes: ['Crisp final /t/ in flight & checkpoint', 'Polite rising cadence in "Could you point me..."'],
    difficulty: 'Intermediate',
    culturalTip:
      'Stating your gate number and minutes remaining immediately helps airport concierges direct you to express lanes.',
    imageUrl: SCENE_AIRPORT_URL,
  },

  // BUSINESS
  {
    id: 'read-biz-id-1',
    title: 'Keynote Opening: Sustainable Supply Chains',
    industry: 'Business',
    dialect: 'id-formal',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Selamat pagi Bapak dan Ibu sekalian. Hari ini kita akan membahas strategi investasi berkelanjutan untuk memperkuat rantai pasok di seluruh kepulauan.',
    translation:
      'Good morning ladies and gentlemen. Today we will discuss sustainable investment strategies to strengthen supply chains across the archipelago.',
    phoneticGuide:
      'Se-LA-mat PA-gi BA-pak dan I-bu se-ka-LI-an. HA-ri I-ni KI-ta A-kan mem-BA-has stra-TE-gi in-ves-TA-si...',
    focusPhonemes: ['Rolled alveolar /r/ in memperkuat', 'Soft glottal stop /k/ in Bapak'],
    difficulty: 'Intermediate',
    culturalTip:
      'Addressing senior stakeholders as "Bapak dan Ibu sekalian" establishes immediate executive respect before presenting numbers.',
    imageUrl: SCENARIO_BUSINESS_URL,
  },
  {
    id: 'read-biz-en-1',
    title: 'Cross-Border Quarterly Briefing',
    industry: 'Business',
    dialect: 'en-business',
    targetLanguage: 'English',
    targetText:
      'Throughout the third quarter, our Jakarta engineering hub exceeded throughput targets by thirty-eight percent while maintaining strict regulatory compliance.',
    translation:
      'Sepanjang kuartal ketiga, pusat teknik Jakarta kami melampaui target kapasitas sebesar tiga puluh delapan persen sambil menjaga kepatuhan regulasi yang ketat.',
    phoneticGuide:
      'Throo-OUT the THURD KWOR-ter, our Ja-KAR-ta en-ji-NEER-ing hub ek-SEE-ded THROO-poot TAR-gets...',
    focusPhonemes: ['Voiceless dental fricative /θ/ in Throughout & thirty-eight', 'Final /d/ cluster in exceeded'],
    difficulty: 'Advanced',
    culturalTip:
      'Holding the tongue lightly between the teeth on "th" sounds immediately elevates executive clarity.',
    imageUrl: SCENARIO_BUSINESS_URL,
  },

  // TRAVEL
  {
    id: 'read-travel-id-1',
    title: 'Coastal Harbor & Island Boat Charter',
    industry: 'Travel',
    dialect: 'id-balinese',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Permisi Bli, apakah perahu kayu menuju pulau seberang berangkat sebelum matahari terbit? Kami ingin melihat pemandangan gunung berapi dari pelabuhan.',
    translation:
      'Excuse me brother, does the wooden boat toward the island across depart before sunrise? We would like to see the volcano view from the harbor.',
    phoneticGuide:
      'Per-MI-si Bli, a-PA-kah pe-RA-hu KA-yu me-NU-ju PU-lau se-be-RANG be-RANG-kat se-be-LUM ma-ta-HA-ri ter-BIT?',
    focusPhonemes: ['Pure diphthong /au/ in pulau', 'Velar nasal /ŋ/ in seberang & berangkat'],
    difficulty: 'Essential',
    culturalTip:
      'Using "Bli" (older brother) or "Mbok/Gek" (sister) in Bali creates instant warm rapport with local skippers and artisans.',
    imageUrl: SCENARIO_TRAVEL_URL,
  },
  {
    id: 'read-travel-jv-1',
    title: 'Yogyakarta Heritage Batik Workshop',
    industry: 'Travel',
    dialect: 'id-javanese',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Monggo silakan masuk, Mas. Semua kain batik tulis di pendopo ini dibuat secara tradisional menggunakan malam hangat dan pewarna alami dari dedaunan.',
    translation:
      'Please come right in, brother. All hand-drawn batik cloths in this pavilion are crafted traditionally using warm wax and natural dyes from leaves.',
    phoneticGuide:
      'MONG-go si-LA-kan MA-suk, Mas. Se-MU-a KA-in BA-tik TU-lis di pen-DO-po I-ni di-BU-at se-CA-ra tra-di-si-o-NAL...',
    focusPhonemes: ['Rounded open /ɔ/ in Monggo & pendopo', 'Crisp unaspirated /t/ and /k/ in batik tulis'],
    difficulty: 'Intermediate',
    culturalTip:
      '"Monggo" is the quintessential Javanese invitation—pair it with a gentle nod to show refined etiquette.',
    imageUrl: SCENARIO_TRAVEL_URL,
  },

  // CASUAL SOCIAL
  {
    id: 'read-social-jaksel-1',
    title: 'Sunny Terrace Coffee Catch-Up',
    industry: 'Casual Social',
    dialect: 'id-jaksel',
    targetLanguage: 'Bahasa Indonesia',
    targetText:
      'Tempat ngopi baru ini nyaman banget sih buat ngobrol santai bareng teman, apalagi es kopi susunya punya aroma gula aren yang harum dan segar.',
    translation:
      'This new coffee spot is super cozy for relaxing and chatting with friends, especially since the iced milk coffee has a fragrant and fresh palm sugar aroma.',
    phoneticGuide:
      'Tem-PAT NGO-pi BA-ru I-ni NYA-man BA-nget sih bu-AT NGO-brol SAN-tai BA-reng te-MAN...',
    focusPhonemes: ['Palatal nasal /ɲ/ in nyaman', 'Initial velar nasal /ŋ/ in ngopi & ngobrol'],
    difficulty: 'Essential',
    culturalTip:
      'Indonesian words beginning with "ng" (ngopi, ngobrol) start cleanly from the back of the tongue—like the end of "sing".',
    imageUrl: SCENE_SOCIAL_URL,
  },
  {
    id: 'read-social-en-1',
    title: 'Sharing Favorite Dishes with Friends',
    industry: 'Casual Social',
    dialect: 'en-regional',
    targetLanguage: 'English',
    targetText:
      'If you ever visit West Sumatra, you have to try slow-cooked beef rendang simmered in rich coconut milk and toasted spices for six hours.',
    translation:
      'Jika kamu pernah mengunjungi Sumatera Barat, kamu wajib mencoba rendang daging sapi yang dimasak perlahan dalam santan kental dan rempah sangrai selama enam jam.',
    phoneticGuide:
      'If yoo E-ver VI-zit West Su-MA-tra, yoo HAV too try SLOW-kookt beef ren-DANG SI-merd in rich KO-ko-nut milk...',
    focusPhonemes: ['Labiodental voiced /v/ in ever & visit', 'Past participle /kt/ in slow-cooked'],
    difficulty: 'Intermediate',
    culturalTip:
      'Keep original culinary nouns like "rendang" or "sambal" and pair them with vivid sensory adjectives.',
    imageUrl: SCENE_SOCIAL_URL,
  },
];

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  // AT HOME
  {
    id: 'fc-home-1',
    industry: 'At Home',
    dialect: 'id-formal',
    term: 'Sudah Makan Belum?',
    translation: 'Have You Eaten Yet? (Warm Greeting of Care)',
    phonetic: 'SU-dah MA-kan be-LUM',
    dialectVariant: 'Casual Home: Udah makan belum? · Javanese: Sampun dhahar dereng?',
    exampleSentence:
      'Selamat datang di rumah! Kamu sudah makan belum? Ibu baru saja memasak sup hangat.',
    exampleTranslation:
      'Welcome home! Have you eaten yet? Mom just cooked warm soup.',
    usageNote:
      'In Indonesian households, asking if someone has eaten is the warmest way to say "I care about you."',
    masteryLevel: 'New',
  },
  {
    id: 'fc-home-2',
    industry: 'At Home',
    dialect: 'en-business',
    term: 'Make Yourself at Home',
    translation: 'Anggap Saja Rumah Sendiri',
    phonetic: 'MAYK yor-SELF at HOHM',
    dialectVariant: 'Formal Indonesian: Silakan merasa nyaman seperti di rumah sendiri',
    exampleSentence:
      'Please come inside, grab a cup of tea, and make yourself at home while we prepare dinner.',
    exampleTranslation:
      'Silakan masuk, ambil secangkir teh, dan anggap saja rumah sendiri selagi kami menyiapkan makan malam.',
    usageNote:
      'Classic English hospitality phrase when welcoming guests or relatives into your living room.',
    masteryLevel: 'Reviewing',
  },
  // SCHOOL
  {
    id: 'fc-school-1',
    industry: 'School',
    dialect: 'id-formal',
    term: 'Bolehkah Saya Bertanya?',
    translation: 'May I Ask a Question?',
    phonetic: 'bo-LEH-kah SA-ya ber-TA-nya',
    dialectVariant: 'Formal Class: Bolehkah saya bertanya, Bu? · Peer Study: Boleh nanya gak?',
    exampleSentence:
      'Permisi Ibu Guru, bolehkah saya bertanya mengenai contoh soal nomor tiga?',
    exampleTranslation:
      'Excuse me teacher, may I ask a question about example problem number three?',
    usageNote:
      'Polite and clear way to raise your hand and clarify concepts in any Indonesian classroom or lecture hall.',
    masteryLevel: 'New',
  },
  {
    id: 'fc-school-2',
    industry: 'School',
    dialect: 'en-business',
    term: 'Walk Me Through This',
    translation: 'Jelaskan Langkah demi Langkah kepada Saya',
    phonetic: 'WAWK mee throo THIS',
    dialectVariant: 'Classroom English: Could you walk me through this step? · ID: Bisa bantu jelaskan pelan-pelan?',
    exampleSentence:
      'Could you walk me through this math formula before our quiz starts tomorrow morning?',
    exampleTranslation:
      'Bisakah kamu menjelaskan rumus matematika ini langkah demi langkah sebelum kuis kita mulai besok pagi?',
    usageNote:
      'Natural phrase for study groups and office hours with professors.',
    masteryLevel: 'Reviewing',
  },
  // AIRPORT
  {
    id: 'fc-airport-1',
    industry: 'Airport',
    dialect: 'id-formal',
    term: 'Gerbang Keberangkatan',
    translation: 'Departure Boarding Gate',
    phonetic: 'GER-bang ke-be-rang-KAT-an',
    dialectVariant: 'Airport Signage: Gate / Pintu Keberangkatan · Announcements: Gerbang B24',
    exampleSentence:
      'Mohon maaf Mbak, di sebelah mana arah menuju gerbang keberangkatan internasional B24?',
    exampleTranslation:
      'Excuse me miss, which direction is international departure gate B24?',
    usageNote:
      'Essential airport vocabulary paired with "Kartu Pas Naik" (Boarding Pass) and "Bagasi Tercatat" (Checked Baggage).',
    masteryLevel: 'New',
  },
  {
    id: 'fc-airport-2',
    industry: 'Airport',
    dialect: 'en-regional',
    term: 'Tight Layover Connection',
    translation: 'Waktu Transit Penerbangan yang Singkat',
    phonetic: 'TITE LAY-oh-ver kuh-NEK-shun',
    dialectVariant: 'Airport English: Short connection / Express transit · ID: Transit mepet',
    exampleSentence:
      'Excuse me, I have a tight layover connection to Singapore—may I use the express immigration lane?',
    exampleTranslation:
      'Permisi, saya punya waktu transit singkat ke Singapura—bolehkah saya menggunakan jalur imigrasi cepat?',
    usageNote:
      'Helps flight attendants and gate agents immediately prioritize your transit assistance.',
    masteryLevel: 'Mastered',
  },
  // BUSINESS
  {
    id: 'fc-1',
    industry: 'Business',
    dialect: 'id-formal',
    term: 'Kesepakatan Bersama',
    translation: 'Mutual Agreement / Consensus',
    phonetic: 'ke-se-pa-KAT-an ber-SA-ma',
    dialectVariant: 'Formal: Kesepakatan bersama · Casual Office: Deal bareng / Satu frekuensi',
    exampleSentence:
      'Kami telah mencapai kesepakatan bersama mengenai jadwal peluncuran produk.',
    exampleTranslation:
      'We have reached a mutual agreement regarding the product launch schedule.',
    usageNote:
      'Essential for closing contract discussions and summarizing action items.',
    masteryLevel: 'Reviewing',
  },
  {
    id: 'fc-2',
    industry: 'Business',
    dialect: 'en-business',
    term: 'Scalable Infrastructure',
    translation: 'Infrastruktur yang Dapat Diperluas',
    phonetic: 'SKAY-luh-bul IN-fruh-struk-cher',
    dialectVariant: 'Executive English: Scalable architecture · Tech Team: Auto-scale stack',
    exampleSentence:
      'Our cloud architecture provides scalable infrastructure for forty million active mobile users.',
    exampleTranslation:
      'Arsitektur cloud kami menyediakan infrastruktur yang dapat diperluas untuk empat puluh juta pengguna aktif.',
    usageNote:
      'Articulate the "str" cluster clearly without dropping the final syllable.',
    masteryLevel: 'New',
  },
  // TRAVEL
  {
    id: 'fc-3',
    industry: 'Travel',
    dialect: 'id-balinese',
    term: 'Matur Suksma',
    translation: 'Thank You Very Much (Balinese Courtesy)',
    phonetic: 'MA-tur SOOK-sma',
    dialectVariant: 'Bali: Matur suksma · National: Terima kasih banyak · Java: Matur nuwun',
    exampleSentence:
      'Matur suksma atas sambutan hangat dan hidangan kopi Bali pagi ini, Bli.',
    exampleTranslation:
      'Thank you very much for the warm welcome and Balinese coffee this morning, brother.',
    usageNote:
      'Respond with "Suksma mewali" (You are welcome) when someone says Matur Suksma in Bali.',
    masteryLevel: 'Mastered',
  },
  {
    id: 'fc-4',
    industry: 'Travel',
    dialect: 'id-javanese',
    term: 'Nyuwun Sewu',
    translation: 'Excuse Me / Pardon My Passing (Javanese)',
    phonetic: 'nyu-WOON SE-wu',
    dialectVariant: 'Java: Nyuwun sewu · National: Permisi / Mohon maaf',
    exampleSentence:
      'Nyuwun sewu Pak, bolehkah saya bertanya arah menuju stasiun kereta Tugu?',
    exampleTranslation:
      'Excuse me sir, may I ask for directions toward Tugu train station?',
    usageNote:
      'Instantly earns warmth and smiles across Yogyakarta, Solo, and Central Java.',
    masteryLevel: 'Reviewing',
  },
  // CASUAL SOCIAL
  {
    id: 'fc-5',
    industry: 'Casual Social',
    dialect: 'id-jaksel',
    term: 'Gercep (Gerak Cepat)',
    translation: 'Fast-Moving / Quick on the Uptake',
    phonetic: 'GER-chep',
    dialectVariant: 'Jakarta Gaul: Gercep banget · Formal: Bertindak sangat responsif',
    exampleSentence:
      'Tim kamu gercep banget sih, proyek minggu ini udah langsung beres pagi ini!',
    exampleTranslation:
      'Your team is so fast-moving, this week’s project is already finished this morning!',
    usageNote:
      'Syllabic acronyms like "gercep" and "japri" (direct message) are super common among friends.',
    masteryLevel: 'New',
  },
  {
    id: 'fc-6',
    industry: 'Casual Social',
    dialect: 'en-regional',
    term: 'Play It By Ear',
    translation: 'Menyesuaikan Situasi Secara Spontan',
    phonetic: 'PLAY it by EER',
    dialectVariant: 'English: Let’s play it by ear · Jakarta: Lihat sikon aja nanti',
    exampleSentence:
      'If the rain starts early this afternoon, we can just play it by ear and grab coffee indoors.',
    exampleTranslation:
      'Jika hujan turun lebih awal sore ini, kita bisa menyesuaikan situasi saja dan minum kopi di dalam ruangan.',
    usageNote:
      'Used in casual social planning to signal relaxed flexibility.',
    masteryLevel: 'Reviewing',
  },
];

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-home-breakfast',
    title: 'Sunday Morning Family Table',
    industry: 'At Home',
    dialect: 'id-formal',
    agentName: 'Ibu Sari',
    agentRole: 'Warm Host & Family Kitchen Chef',
    settingDescription:
      'Sunlit dining table with fresh fruit, warm tea, and morning pastries. Practice natural everyday family conversation, offering help, and making weekend plans.',
    imageUrl: SCENE_HOME_URL,
    openingLineTarget:
      'Selamat pagi sayang! Tidurmu nyenyak semalam? Ibu sudah buatkan teh melati hangat dan roti panggang. Hari ini kamu ada rencana pergi ke mana?',
    openingLineTranslation:
      'Good morning dear! Did you sleep well last night? Mom made warm jasmine tea and toast. Do you have any plans to go anywhere today?',
    suggestedStarters: [
      {
        phrase:
          'Selamat pagi Bu! Tidurku nyenyak sekali. Terima kasih sudah menyiapkan sarapan yang enak ini.',
        translation:
          'Good morning Mom! I slept very well. Thank you for preparing this delicious breakfast.',
      },
      {
        phrase:
          'Nanti siang aku mau belajar bersama teman-teman, tapi sebelumnya aku bantu bereskan meja dulu ya Bu.',
        translation:
          'This afternoon I plan to study with friends, but first let me help clear the table, Mom.',
      },
    ],
  },
  {
    id: 'rp-school-seminar',
    title: 'University Seminar & Study Group',
    industry: 'School',
    dialect: 'id-formal',
    agentName: 'Pak Hendra Kusuma',
    agentRole: 'Faculty Advisor & Seminar Professor',
    settingDescription:
      'Bright modern glass-atrium seminar room with classmates gathered around laptops and notebooks. Practice presenting ideas, clarifying homework, and asking smart questions.',
    imageUrl: SCENE_SCHOOL_URL,
    openingLineTarget:
      'Selamat pagi semuanya. Sebelum kita memulai diskusi proyek minggu ini, apakah ada bagian dari materi bab empat yang masih perlu Bapak jelaskan lebih rinci?',
    openingLineTranslation:
      'Good morning everyone. Before we begin this week’s project discussion, is there any part of chapter four that you would like me to explain in more detail?',
    suggestedStarters: [
      {
        phrase:
          'Permisi Pak Hendra, bolehkah saya bertanya mengenai format presentasi kelompok untuk hari Jumat nanti?',
        translation:
          'Excuse me Pak Hendra, may I ask about the group presentation format for this coming Friday?',
      },
      {
        phrase:
          'Kelompok kami sudah menyiapkan data survei dan ingin meminta masukan Bapak tentang kesimpulannya.',
        translation:
          'Our group has prepared the survey data and would like your feedback on our conclusion.',
      },
    ],
  },
  {
    id: 'rp-airport-checkin',
    title: 'International Departure Check-In Desk',
    industry: 'Airport',
    dialect: 'en-regional',
    agentName: 'Nadia Putri',
    agentRole: 'International Concierge · Gate B24',
    settingDescription:
      'Soaring sunlit international airport terminal at sunrise. Practice checking luggage, requesting a window seat, confirming boarding times, and asking about transit gates.',
    imageUrl: SCENE_AIRPORT_URL,
    openingLineTarget:
      'Good morning and welcome! Selamat pagi! May I see your passport and booking confirmation please? Are you checking any luggage for your flight from Gate B24 today?',
    openingLineTranslation:
      'Selamat pagi dan selamat datang! Boleh saya lihat paspor dan konfirmasi pemesanan Anda? Apakah Anda akan memasukkan koper ke bagasi untuk penerbangan dari Gerbang B24 hari ini?',
    suggestedStarters: [
      {
        phrase:
          'Good morning! Here is my passport. I have one suitcase to check in, and could I request a window seat if available?',
        translation:
          'Selamat pagi! Ini paspor saya. Saya punya satu koper untuk bagasi, dan bolehkah saya meminta kursi dekat jendela jika tersedia?',
      },
      {
        phrase:
          'Selamat pagi Mbak Nadia. Jam berapa waktu boarding dimulai di Gerbang B24?',
        translation:
          'Good morning Mbak Nadia. What time does boarding begin at Gate B24?',
      },
    ],
  },
  {
    id: 'rp-biz-jakarta',
    title: 'Executive Boardroom Strategy Pitch',
    industry: 'Business',
    dialect: 'id-formal',
    agentName: 'Ibu Kartika Wijaya',
    agentRole: 'Managing Partner, Nusantara Ventures',
    settingDescription:
      'Sunlit executive boardroom overlooking the skyline. Negotiate regional expansion timelines and team milestones in polished Bahasa Indonesia or English.',
    imageUrl: SCENARIO_BUSINESS_URL,
    openingLineTarget:
      'Selamat datang di kantor kami. Saya sudah meninjau proposal ekspansi Anda. Bagaimana proyeksi efisiensi biaya Anda untuk tahun depan?',
    openingLineTranslation:
      'Welcome to our office. I have reviewed your expansion proposal. What is your cost-efficiency projection for next year?',
    suggestedStarters: [
      {
        phrase:
          'Terima kasih Ibu Kartika. Kami menargetkan efisiensi biaya sebesar dua puluh lima persen melalui digitalisasi sistem.',
        translation:
          'Thank you Ibu Kartika. We target 25% cost efficiency through system digitization.',
      },
      {
        phrase:
          'Kami telah menyiapkan kemitraan strategis dengan tim lokal di Jakarta dan Surabaya.',
        translation:
          'We have prepared strategic partnerships with local teams in Jakarta and Surabaya.',
      },
    ],
  },
  {
    id: 'rp-travel-archipelago',
    title: 'Coastal Harbor & Artisan Market',
    industry: 'Travel',
    dialect: 'id-balinese',
    agentName: 'Bli Wayan Darma',
    agentRole: 'Harbor Skipper & Textile Curator',
    settingDescription:
      'Sunlit wooden pier along a volcanic island harbor with handwoven textiles and traditional wooden boats. Practice bargaining warmly and booking island trips.',
    imageUrl: SCENARIO_TRAVEL_URL,
    openingLineTarget:
      'Om Swastiastu, selamat pagi! Cuaca laut hari ini sangat cerah untuk berlayar ke pulau seberang. Apakah Anda sedang mencari kain tenun atau ingin menyewa perahu?',
    openingLineTranslation:
      'Om Swastiastu, good morning! The sea weather today is very clear for sailing to the island across. Are you looking for handwoven textiles or hoping to charter a boat?',
    suggestedStarters: [
      {
        phrase:
          'Selamat pagi Bli Wayan! Saya tertarik melihat motif kain tenun tradisional ini dan ingin tahu harganya.',
        translation:
          'Good morning Bli Wayan! I am interested in seeing this traditional woven motif and would like to know the price.',
      },
      {
        phrase:
          'Apakah perahu menuju teluk karang berangkat pukul sembilan pagi ini, Bli?',
        translation:
          'Does the boat toward the coral bay depart at nine this morning, Bli?',
      },
    ],
  },
  {
    id: 'rp-social-senopati',
    title: 'Blue Roastery Terrace Catch-Up',
    industry: 'Casual Social',
    dialect: 'id-jaksel',
    agentName: 'Raka Pradipta',
    agentRole: 'Friend & Specialty Coffee Enthusiast',
    settingDescription:
      'Sunlit outdoor coffee terrace with friends chatting over iced lattes and pastries. Practice relaxed everyday Jakarta banter and bilingual storytelling.',
    imageUrl: SCENE_SOCIAL_URL,
    openingLineTarget:
      'Halo! Akhirnya ketemu langsung juga di kafe ini. Kamu lagi sibuk ngerjain apa nih minggu ini? Es kopi susunya enak banget kan?',
    openingLineTranslation:
      'Hello! Finally meeting in person at this cafe. What are you busy working on this week? The iced milk coffee is super delicious, right?',
    suggestedStarters: [
      {
        phrase:
          'Iya nih Raka, minggu ini aku lagi semangat banget berlatih berbicara dua bahasa setiap hari!',
        translation:
          'Yeah Raka, this week I have been super excited practicing speaking two languages every day!',
      },
      {
        phrase:
          'Kopi susu dan kue di sini beneran sesuai rekomendasi kamu, nyaman banget suasananya!',
        translation:
          'The iced coffee and pastries here really live up to your recommendation, the atmosphere is so cozy!',
      },
    ],
  },
];

export const DAILY_CHALLENGES: DailyChallengeItem[] = [
  {
    id: 'chal-home',
    title: 'Warm Family Morning Greeting',
    industry: 'At Home',
    targetPhrase:
      'Selamat pagi semuanya, mari kita sarapan bersama sebelum memulai aktivitas hari ini.',
    translation:
      'Good morning everyone, let us have breakfast together before starting today’s activities.',
    xpReward: 120,
    friendTopScorer: 'Putri Maharani',
    friendScore: 96,
  },
  {
    id: 'chal-school',
    title: 'Classroom Confidence Question',
    industry: 'School',
    targetPhrase:
      'Permisi Pak, bolehkah saya meminta penjelasan tambahan untuk proyek presentasi minggu depan?',
    translation:
      'Excuse me sir, may I ask for an additional explanation for next week’s presentation project?',
    xpReward: 140,
    friendTopScorer: 'Dimas Pratama',
    friendScore: 94,
  },
  {
    id: 'chal-airport',
    title: 'Express Airport Gate Sprint',
    industry: 'Airport',
    targetPhrase:
      'Excuse me, could you guide me to international departure Gate B twenty-four and baggage drop?',
    translation:
      'Permisi, bisakah Anda mengarahkan saya ke gerbang keberangkatan internasional B24 dan tempat penitipan bagasi?',
    xpReward: 160,
    friendTopScorer: 'Marcus Vance',
    friendScore: 93,
  },
  {
    id: 'chal-1',
    title: 'Executive Opening Pitch Sprint',
    industry: 'Business',
    targetPhrase:
      'Kami berkomitmen meningkatkan transparansi dan pertumbuhan ekonomi digital secara berkelanjutan.',
    translation:
      'We are committed to enhancing transparency and sustainable digital economic growth.',
    xpReward: 180,
    friendTopScorer: 'Claire Sterling',
    friendScore: 95,
  },
];

export const INITIAL_LEADERBOARD: FriendCompetitor[] = [
  {
    id: 'u-1',
    name: 'Putri Maharani',
    location: 'Jakarta',
    dialectFocus: 'Clear International English',
    weeklyXp: 2480,
    streakDays: 19,
    pronunciationAvg: 96,
  },
  {
    id: 'u-user',
    name: 'You (LearnLink Pro Scholar)',
    location: 'Active Learner',
    dialectFocus: 'Bilingual EN ⇄ ID Mastery',
    weeklyXp: 2240,
    streakDays: 14,
    pronunciationAvg: 92,
    isCurrentUser: true,
  },
  {
    id: 'u-2',
    name: 'Marcus Vance',
    location: 'Singapore ⇄ Bali',
    dialectFocus: 'Airport & Travel Bahasa',
    weeklyXp: 2110,
    streakDays: 11,
    pronunciationAvg: 91,
  },
  {
    id: 'u-3',
    name: 'Dimas Pratama',
    location: 'Yogyakarta',
    dialectFocus: 'School & Javanese Bahasa',
    weeklyXp: 1950,
    streakDays: 9,
    pronunciationAvg: 89,
  },
  {
    id: 'u-4',
    name: 'Claire Sterling',
    location: 'Sydney ⇄ Jakarta',
    dialectFocus: 'At Home & Casual Social',
    weeklyXp: 1790,
    streakDays: 7,
    pronunciationAvg: 87,
  },
];
