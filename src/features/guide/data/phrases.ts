import type { Language } from '@/features/settings/slice';

type Text = Record<Language, string>;

export interface Phrase {
  ar: string;
  say: Text;
  meaning: Text;
  /** Bundled dua that contains this exact Arabic. A test compares the two. */
  from?: string;
  source?: Text;
}

const p = (ar: string, say: [string, string], meaning: [string, string], from?: string, source?: [string, string]): Phrase => ({
  ar,
  say: { bn: say[0], en: say[1] },
  meaning: { bn: meaning[0], en: meaning[1] },
  from,
  source: source && { bn: source[0], en: source[1] },
});

export const PHRASES = {
  bismillah: p('بِسْمِ اللَّهِ', ['বিসমিল্লাহ', 'Bismillah'], ['আল্লাহর নামে।', 'In the name of Allah.'], 'h:12'),
  shahadah: p(
    'أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّداً عَبْدُهُ وَرَسُولُهُ',
    ['আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।', "Ash-hadu alla ilaha illallahu wahdahu la sharika lah, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh."],
    ['আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরীক নেই। আমি আরও সাক্ষ্য দিচ্ছি, মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।', 'I bear witness that there is no god but Allah, alone, without any partner, and that Muhammad ﷺ is His servant and Messenger.'],
    'h:13',
  ),
  takbir: p('اللَّهُ أَكْبَرُ', ['আল্লাহু আকবার', 'Allahu akbar'], ['আল্লাহ সবচেয়ে মহান।', 'Allah is the greatest.'], 'h:69'),
  sana: p(
    'سُبْحانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلاَ إِلَهَ غَيْرُكَ',
    ['সুবহানাকাল্লাহুম্মা ওয়া বিহামদিকা, ওয়া তাবারাকাসমুকা, ওয়া তাআলা জাদ্দুকা, ওয়া লা ইলাহা গাইরুক।', "Subhanakallahumma wa bihamdika, wa tabarakasmuka, wa ta'ala jadduka, wa la ilaha ghayruk."],
    ['হে আল্লাহ, আপনি পবিত্র, সকল প্রশংসা আপনার। আপনার নাম বরকতময়, আপনার মর্যাদা অতি উচ্চ। আপনি ছাড়া কোনো উপাস্য নেই।', 'Glory and praise be to You, O Allah. Blessed is Your name and exalted is Your majesty. There is no god but You.'],
    'h:28',
  ),
  refuge: p('أَعُوذُ بِاللَّهِ مِنَ الشَّيطَانِ الرَّجِيمِ', ['আঊযু বিল্লাহি মিনাশ শাইতানির রাজীম।', "A'udhu billahi minash-shaytanir-rajim."], ['বিতাড়িত শয়তান থেকে আল্লাহর আশ্রয় চাই।', 'I seek refuge in Allah from the outcast Satan.'], 'h:75'),
  ruku: p('سُبْحانَ رَبِّيَ الْعَظِيمِ', ['সুবহানা রাব্বিয়াল আযীম।', "Subhana rabbiyal 'azim."], ['আমার মহান রব পবিত্র।', 'Glory be to my Lord, the Magnificent.'], 'h:33'),
  rising: p('سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ', ['সামিআল্লাহু লিমান হামিদাহ।', "Sami'allahu liman hamidah."], ['যে আল্লাহর প্রশংসা করে, আল্লাহ তার কথা শোনেন।', 'Allah hears the one who praises Him.'], 'h:38'),
  praise: p('رَبَّنَا وَلَكَ الْحَمْدُ', ['রাব্বানা ওয়া লাকাল হামদ।', 'Rabbana wa lakal hamd.'], ['হে আমাদের রব, সকল প্রশংসা আপনারই।', 'Our Lord, all praise is Yours.'], 'h:39'),
  sujud: p('سُبْحَانَ رَبِّيَ الأَعْلَى', ['সুবহানা রাব্বিয়াল আলা।', "Subhana rabbiyal a'la."], ['আমার সর্বোচ্চ রব পবিত্র।', 'Glory be to my Lord, the Most High.'], 'h:41'),
  between: p('رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي', ['রাব্বিগফির লী, রাব্বিগফির লী।', 'Rabbighfir li, rabbighfir li.'], ['হে আমার রব, আমাকে ক্ষমা করুন।', 'My Lord, forgive me.'], 'h:48'),
  tashahhud: p(
    'التَّحِيَّاتُ لِلَّهِ، وَالصَّلَواتُ، وَالطَّيِّباتُ، السَّلاَمُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلاَمُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ. أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّداً عَبْدُهُ وَرَسولُهُ',
    [
      'আত্তাহিয়্যাতু লিল্লাহি ওয়াস সালাওয়াতু ওয়াত তাইয়্যিবাতু, আসসালামু আলাইকা আইয়্যুহান নাবিয়্যু ওয়া রাহমাতুল্লাহি ওয়া বারাকাতুহু, আসসালামু আলাইনা ওয়া আলা ইবাদিল্লাহিস সালিহীন। আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।',
      "At-tahiyyatu lillahi was-salawatu wat-tayyibat, as-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh, as-salamu 'alayna wa 'ala 'ibadillahis-salihin. Ash-hadu alla ilaha illallah, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh.",
    ],
    [
      'সব সম্মান, সব নামাজ ও সব ভালো কাজ আল্লাহর জন্য। হে নবী, আপনার ওপর শান্তি, আল্লাহর রহমত ও বরকত বর্ষিত হোক। আমাদের ওপর ও আল্লাহর নেক বান্দাদের ওপর শান্তি বর্ষিত হোক। আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো উপাস্য নেই এবং মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।',
      'All greetings, prayers and good deeds are for Allah. Peace be upon you, O Prophet, and the mercy and blessings of Allah. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and that Muhammad ﷺ is His servant and Messenger.',
    ],
    'h:52',
  ),
  durood: p(
    'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيتَ عَلَى إِبْرَاهِيمَ، وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    [
      'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিন ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীম, ইন্নাকা হামীদুম মাজীদ। আল্লাহুম্মা বারিক আলা মুহাম্মাদিন ওয়া আলা আলি মুহাম্মাদ, কামা বারাকতা আলা ইবরাহীমা ওয়া আলা আলি ইবরাহীম, ইন্নাকা হামীদুম মাজীদ।',
      "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad, kama sallayta 'ala Ibrahima wa 'ala ali Ibrahim, innaka hamidum majid. Allahumma barik 'ala Muhammadin wa 'ala ali Muhammad, kama barakta 'ala Ibrahima wa 'ala ali Ibrahim, innaka hamidum majid.",
    ],
    [
      'হে আল্লাহ, মুহাম্মাদ ﷺ ও তাঁর পরিবারের ওপর রহমত বর্ষণ করুন, যেমন ইবরাহীম (আ.) ও তাঁর পরিবারের ওপর করেছেন। নিশ্চয় আপনি প্রশংসিত ও মহিমান্বিত। হে আল্লাহ, মুহাম্মাদ ﷺ ও তাঁর পরিবারকে বরকত দিন, যেমন ইবরাহীম (আ.) ও তাঁর পরিবারকে দিয়েছেন। নিশ্চয় আপনি প্রশংসিত ও মহিমান্বিত।',
      'O Allah, send mercy on Muhammad ﷺ and his family, as You sent mercy on Ibrahim and his family. You are worthy of praise and glory. O Allah, bless Muhammad ﷺ and his family, as You blessed Ibrahim and his family. You are worthy of praise and glory.',
    ],
    'h:53',
  ),
  closing: p(
    'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْماً كَثِيراً، وَلاَ يَغْفِرُ الذُّنوبَ إِلاَّ أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي، إِنَّكَ أَنْتَ الغَفورُ الرَّحيمُ',
    [
      'আল্লাহুম্মা ইন্নী যালামতু নাফসী যুলমান কাসীরা, ওয়া লা ইয়াগফিরুয যুনূবা ইল্লা আনতা, ফাগফির লী মাগফিরাতাম মিন ইনদিকা ওয়ারহামনী, ইন্নাকা আনতাল গাফূরুর রাহীম।',
      "Allahumma inni zalamtu nafsi zulman kathira, wa la yaghfirudh-dhunuba illa anta, faghfir li maghfiratam min 'indika warhamni, innaka antal ghafurur rahim.",
    ],
    [
      'হে আল্লাহ, আমি নিজের ওপর অনেক জুলুম করেছি। আপনি ছাড়া কেউ গুনাহ ক্ষমা করতে পারে না। আপনার পক্ষ থেকে আমাকে ক্ষমা করুন এবং দয়া করুন। নিশ্চয় আপনি ক্ষমাশীল, দয়ালু।',
      'O Allah, I have greatly wronged myself, and no one forgives sins but You. Forgive me with a forgiveness from You and have mercy on me. You are the Forgiving, the Merciful.',
    ],
    'h:57',
  ),
  salam: p(
    'السَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    ['আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।', "As-salamu 'alaykum wa rahmatullah."],
    ['আপনাদের ওপর শান্তি ও আল্লাহর রহমত বর্ষিত হোক।', 'Peace be upon you, and the mercy of Allah.'],
    undefined,
    ['সুনান আবু দাউদ ৯৯৬', 'Sunan Abi Dawud 996'],
  ),
} satisfies Record<string, Phrase>;

export type PhraseId = keyof typeof PHRASES;

/** The call to prayer as Sunan Abi Dawud 499 gives it, with how often each line is said. */
export const ADHAN: { ar: string; say: Text; meaning: Text; times: number }[] = [
  { ar: 'اللَّهُ أَكْبَرُ', say: { bn: 'আল্লাহু আকবার', en: 'Allahu akbar' }, meaning: { bn: 'আল্লাহ সবচেয়ে মহান', en: 'Allah is the greatest' }, times: 4 },
  { ar: 'أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ', say: { bn: 'আশহাদু আল্লা ইলাহা ইল্লাল্লাহ', en: 'Ash-hadu alla ilaha illallah' }, meaning: { bn: 'আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো উপাস্য নেই', en: 'I bear witness that there is no god but Allah' }, times: 2 },
  { ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', say: { bn: 'আশহাদু আন্না মুহাম্মাদার রাসূলুল্লাহ', en: 'Ash-hadu anna Muhammadar rasulullah' }, meaning: { bn: 'আমি সাক্ষ্য দিচ্ছি, মুহাম্মাদ ﷺ আল্লাহর রাসূল', en: 'I bear witness that Muhammad ﷺ is the Messenger of Allah' }, times: 2 },
  { ar: 'حَىَّ عَلَى الصَّلاَةِ', say: { bn: 'হাইয়্যা আলাস সালাহ', en: "Hayya 'alas-salah" }, meaning: { bn: 'নামাজের দিকে এসো', en: 'Come to prayer' }, times: 2 },
  { ar: 'حَىَّ عَلَى الْفَلاَحِ', say: { bn: 'হাইয়্যা আলাল ফালাহ', en: "Hayya 'alal-falah" }, meaning: { bn: 'সফলতার দিকে এসো', en: 'Come to success' }, times: 2 },
  { ar: 'اللَّهُ أَكْبَرُ', say: { bn: 'আল্লাহু আকবার', en: 'Allahu akbar' }, meaning: { bn: 'আল্লাহ সবচেয়ে মহান', en: 'Allah is the greatest' }, times: 2 },
  { ar: 'لاَ إِلَهَ إِلاَّ اللَّهُ', say: { bn: 'লা ইলাহা ইল্লাল্লাহ', en: 'La ilaha illallah' }, meaning: { bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই', en: 'There is no god but Allah' }, times: 1 },
];
