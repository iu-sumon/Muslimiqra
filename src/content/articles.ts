/** General educational articles written for this app. They explain how things work and give no rulings. */
interface ArticleBody {
  title: string;
  summary: string;
  paragraphs: string[];
}

export interface Article {
  id: string;
  bn: ArticleBody;
  en: ArticleBody;
  sources: string[];
}

export const articles: Article[] = [
  {
    id: 'prayer-times',
    bn: {
      title: 'নামাজের সময় কীভাবে হিসাব হয়',
      summary: 'সূর্যের অবস্থান থেকে পাঁচ ওয়াক্তের সময় বের করার সহজ ব্যাখ্যা।',
      paragraphs: [
        'পাঁচ ওয়াক্ত নামাজের সময় সূর্যের অবস্থানের সঙ্গে যুক্ত। তাই একই দিনে ঢাকা ও সিলেটের সময়েও কয়েক মিনিট পার্থক্য হয়।',
        'সূর্য মাথার ওপর থেকে পশ্চিমে হেলে পড়লে যোহর শুরু হয়, আর সূর্য পুরোপুরি ডুবে গেলে মাগরিব। এই দুটি সময় সব হিসাব পদ্ধতিতে প্রায় এক।',
        'ফজর ও এশা নির্ভর করে সূর্য দিগন্তের কত ডিগ্রি নিচে আছে তার ওপর। বিভিন্ন প্রতিষ্ঠান ১৫ থেকে ১৯.৫ ডিগ্রি পর্যন্ত ভিন্ন কোণ ব্যবহার করে। এ কারণে এক অ্যাপের সঙ্গে আরেক অ্যাপের সময় মেলে না। এই অ্যাপে বাংলাদেশের জন্য শুরুতে করাচি পদ্ধতি থাকে, যেখানে দুটির জন্যই ১৮ ডিগ্রি ধরা হয়।',
        'আসরের জন্য কোনো বস্তুর ছায়ার দৈর্ঘ্য দেখা হয়। হানাফি মাযহাবে ছায়া বস্তুর দ্বিগুণ হলে এবং অন্য তিন মাযহাবে সমান হলে সময় শুরু হয়। দুই ক্ষেত্রেই দুপুরের মূল ছায়াটুকু বাদ দিয়ে হিসাব করা হয়।',
        'স্থানীয় মসজিদের সময়সূচিতে অনেক সময় সতর্কতার জন্য কয়েক মিনিট যোগ করা থাকে। হিসাবের পদ্ধতি পাতা থেকে মিনিট সমন্বয় করে নিতে পারেন।',
      ],
    },
    en: {
      title: 'How prayer times are calculated',
      summary: 'A plain explanation of how the sun sets the five daily times.',
      paragraphs: [
        'The five prayer times follow the position of the sun. That is why Dhaka and Sylhet differ by a few minutes on the same day.',
        'Dhuhr begins once the sun passes its highest point, and Maghrib once it has fully set. These two are nearly the same in every calculation method.',
        'Fajr and Isha depend on how many degrees the sun is below the horizon. Institutions use different angles, from about 15 to 19.5 degrees, which is why two apps can disagree. For Bangladesh this app starts with the Karachi method, which uses 18 degrees for both.',
        "Asr depends on the length of an object's shadow. In the Hanafi school it begins when the shadow is twice the object's height, and in the other three schools when it is equal. In both cases the short shadow already present at noon is left out.",
        'Local mosque timetables often add a few minutes as a precaution. You can match them with the minute adjustments on the calculation page.',
      ],
    },
    sources: ['Adhan (Batoul Apps), calculation method documentation', 'praytimes.org, Prayer Times Calculation'],
  },
  {
    id: 'hijri-dates',
    bn: {
      title: 'দেশে দেশে হিজরি তারিখ আলাদা কেন',
      summary: 'চাঁদ দেখা, হিসাব করা ক্যালেন্ডার এবং এক দিনের পার্থক্য।',
      paragraphs: [
        'হিজরি মাস চাঁদের সঙ্গে চলে এবং ২৯ বা ৩০ দিনে হয়। বারো মাসে প্রায় ৩৫৪ দিন, তাই প্রতি বছর রমজান ইংরেজি ক্যালেন্ডারে ১০ থেকে ১১ দিন এগিয়ে আসে।',
        'সৌদি আরবের উম্মুল কুরা ক্যালেন্ডার আগে থেকে জ্যোতির্বিজ্ঞানের হিসাবে তৈরি। এই অ্যাপের হিজরি তারিখ সেই ক্যালেন্ডার থেকে শুরু হয়।',
        'বাংলাদেশসহ অনেক দেশে স্থানীয়ভাবে চাঁদ দেখে মাস শুরু হয়। চাঁদ পশ্চিমের দেশগুলোতে আগে দেখা যায় বলে বাংলাদেশে মাস সাধারণত এক দিন পরে শুরু হয়।',
        'তাই অ্যাপে শুরুতে এক দিনের সমন্বয় দেওয়া আছে। চাঁদ দেখা কমিটির ঘোষণার সঙ্গে না মিললে ক্যালেন্ডার পাতা থেকে তারিখ বদলে নিন।',
      ],
    },
    en: {
      title: 'Why Hijri dates differ between countries',
      summary: 'Moon sighting, calculated calendars and the one-day gap.',
      paragraphs: [
        'Hijri months follow the moon and last 29 or 30 days. Twelve of them make about 354 days, so Ramadan moves 10 to 11 days earlier in the Gregorian calendar each year.',
        "Saudi Arabia's Umm al-Qura calendar is worked out in advance by astronomical calculation. The Hijri dates in this app start from that calendar.",
        'Many countries, including Bangladesh, begin each month by sighting the moon locally. The new moon becomes visible earlier in countries further west, so months in Bangladesh usually begin a day later.',
        'The app therefore starts with a one-day adjustment. If it does not match the announcement of your moon-sighting committee, change it on the calendar page.',
      ],
    },
    sources: ['R.H. van Gent, The Umm al-Qura Calendar of Saudi Arabia, Utrecht University', 'Unicode CLDR / ICU islamic-umalqura calendar data'],
  },
  {
    id: 'qibla-direction',
    bn: {
      title: 'কিবলার দিক কীভাবে বের হয়',
      summary: 'গোলাকার পৃথিবীতে সবচেয়ে ছোট পথ এবং কম্পাসের সীমাবদ্ধতা।',
      paragraphs: [
        'পৃথিবী গোল, তাই মানচিত্রে টানা সোজা রেখা আর আসল সবচেয়ে ছোট পথ এক নয়। কিবলা হিসাব করা হয় আপনার অবস্থান থেকে কাবা পর্যন্ত ভূপৃষ্ঠের সবচেয়ে ছোট পথ ধরে।',
        'ঢাকা থেকে কিবলা প্রায় ২৭৮ ডিগ্রি, অর্থাৎ পশ্চিম থেকে সামান্য উত্তরে।',
        'ফোনের কম্পাস চৌম্বক ক্ষেত্র মাপে। ধাতব আসবাব, গাড়ি বা চুম্বকযুক্ত কভার থাকলে দিক কয়েক ডিগ্রি থেকে অনেক বেশি ভুল হতে পারে।',
        'সন্দেহ হলে কাছের মসজিদের দিক দেখে নিন, অথবা সূর্যাস্তের দিকের সঙ্গে মিলিয়ে দেখুন।',
      ],
    },
    en: {
      title: 'How the Qibla direction is found',
      summary: 'The shortest path on a round earth, and the limits of a compass.',
      paragraphs: [
        'The earth is round, so a straight line on a flat map is not the true shortest path. The Qibla is worked out along the shortest path over the surface from where you are to the Kaaba.',
        'From Dhaka the Qibla is about 278 degrees, which is slightly north of due west.',
        'A phone compass measures magnetic fields. Metal furniture, cars or a magnetic case can throw it off by a few degrees or by a lot.',
        'If you are unsure, check the direction of a nearby mosque, or compare with where the sun sets.',
      ],
    },
    sources: ['Great-circle bearing formula, Ed Williams, Aviation Formulary'],
  },
  {
    id: 'quran-divisions',
    bn: {
      title: 'সূরা, পারা, হিযব ও পৃষ্ঠা',
      summary: 'কুরআনের ভাগগুলো চিনলে নিয়মিত পড়ার পরিকল্পনা সহজ হয়।',
      paragraphs: [
        'কুরআনে ১১৪টি সূরা আছে। কুফি গণনা অনুযায়ী আয়াত ৬২৩৬টি, এই অ্যাপেও সেই গণনা ব্যবহার করা হয়েছে।',
        'নিয়মিত তিলাওয়াতের সুবিধার জন্য কুরআনকে ৩০টি সমান ভাগে ভাগ করা হয়। আরবিতে একে জুয এবং বাংলাদেশে পারা বলা হয়। প্রতিদিন এক পারা পড়লে এক মাসে খতম হয়।',
        'প্রতিটি পারা আবার দুটি হিযবে ভাগ করা, তাই মোট হিযব ৬০টি।',
        'মদিনার বহুল ব্যবহৃত মুসহাফে ৬০৪টি পৃষ্ঠা। অ্যাপের পৃষ্ঠা নম্বর সেই মুসহাফের সঙ্গে মেলে। প্রতি ওয়াক্ত নামাজের পর ৪ পৃষ্ঠা পড়লেও প্রায় এক মাসে খতম করা যায়।',
      ],
    },
    en: {
      title: 'Surah, juz, hizb and page',
      summary: 'Knowing how the Quran is divided makes it easier to plan your reading.',
      paragraphs: [
        'The Quran has 114 surahs. In the Kufan count it has 6,236 verses, which is the count this app uses.',
        'To make regular recitation easier, the Quran is divided into 30 parts of similar length. Each is called a juz, or para in Bangladesh. Reading one a day completes the Quran in a month.',
        'Each juz is split into two hizb, which makes 60 in total.',
        'The widely used Madinah mushaf has 604 pages, and page numbers in the app match it. Reading four pages after each of the five prayers also completes the Quran in about a month.',
      ],
    },
    sources: ['Tanzil Project, Quran metadata', 'King Fahd Complex, Madinah Mushaf'],
  },
];
