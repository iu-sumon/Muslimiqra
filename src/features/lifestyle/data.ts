/** Everyday topics. Each point rests on a verse or on one of the Forty Hadith, and opens it. */
import type { Ref } from '@/components/cards/refs';
import type { PresetId } from '@/features/habits/presets';

type Two = { bn: string; en: string };
export interface Point extends Two {
  ref: Ref;
}
const p = (ref: Ref, bn: string, en: string): Point => ({ ref, bn, en });

export interface Topic {
  title: Two;
  intro: Two;
  lead: Ref;
  choose: Point[];
  avoid: Point[];
  habit?: PresetId;
}

export const TOPIC_IDS = ['food', 'earning', 'spending', 'clothing', 'speech', 'family', 'body', 'world'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

export const TOPICS: Record<TopicId, Topic> = {
  food: {
    title: { bn: 'খাবার ও পানীয়', en: 'Food and drink' },
    intro: { bn: 'ভালো ও পবিত্র খাবার হালাল। কয়েকটি জিনিস কুরআনে স্পষ্ট করে নিষেধ করা হয়েছে।', en: 'Good, wholesome food is lawful. The Quran clearly names a few things that are not.' },
    lead: [2, 168],
    choose: [
      p([5, 4], 'ভালো ও পবিত্র খাবার বেছে নিন।', 'Choose good, wholesome food.'),
      p([6, 121], 'আল্লাহর নামে জবাই করা পশুর গোশত খান।', "Eat meat over which Allah's name was mentioned."),
      p([2, 172], 'খাবারের জন্য আল্লাহর শোকর করুন।', 'Thank Allah for what you eat.'),
      p(6, 'হালাল না হারাম, সন্দেহ থাকলে ছেড়ে দিন।', 'When you are in doubt whether something is lawful, leave it.'),
    ],
    avoid: [
      p([5, 3], 'মৃত পশু, রক্ত ও শূকরের গোশত।', 'Dead animals, blood and pork.'),
      p([5, 90], 'মদ ও সব নেশার জিনিস।', 'Alcohol and other intoxicants.'),
      p([7, 31], 'অতিরিক্ত খাওয়া ও অপচয়।', 'Eating to excess and waste.'),
    ],
    habit: 'noWaste',
  },
  earning: {
    title: { bn: 'আয় ও কাজ', en: 'Work and income' },
    intro: { bn: 'ব্যবসা হালাল, সুদ হারাম। আয় কত তার সঙ্গে আয় কীভাবে এলো তাও গুরুত্বপূর্ণ।', en: 'Trade is lawful and interest is not. How we earn matters as much as how much.' },
    lead: [4, 29],
    choose: [
      p([4, 29], 'দুই পক্ষের সম্মতিতে ব্যবসা করুন।', 'Trade with the consent of both sides.'),
      p([83, 3], 'মাপে ও ওজনে পুরোটা দিন।', 'Give full measure and full weight.'),
      p([4, 58], 'আমানত তার মালিককে ফিরিয়ে দিন।', 'Return what you were trusted with to its owner.'),
      p([62, 9], 'জুমার আযান হলে বেচাকেনা বন্ধ রাখুন।', 'Leave trade when the call to Friday prayer is made.'),
    ],
    avoid: [
      p([2, 275], 'সুদ।', 'Interest.'),
      p([5, 90], 'জুয়া।', 'Gambling.'),
      p(35, 'ঠকানোর জন্য দাম বাড়ানো এবং অন্যের বেচাকেনা নষ্ট করা।', "Pushing prices up falsely and spoiling another person's sale."),
    ],
  },
  spending: {
    title: { bn: 'খরচ, ঋণ ও দান', en: 'Spending, debt and giving' },
    intro: { bn: 'কৃপণতা নয়, অপচয়ও নয়। খরচে মাঝামাঝি পথ কুরআনের শিক্ষা।', en: 'Neither tight-fisted nor wasteful: the Quran teaches a middle way.' },
    lead: [25, 67],
    choose: [
      p([17, 26], 'আত্মীয়, অভাবী ও মুসাফিরের হক দিন।', 'Give relatives, the poor and travellers their due.'),
      p([2, 282], 'ঋণের কথা লিখে রাখুন।', 'Put debts in writing.'),
      p([2, 280], 'ঋণগ্রহীতা কষ্টে থাকলে সময় দিন।', 'Give more time to someone who cannot repay yet.'),
      p(26, 'প্রতিদিন কোনো না কোনোভাবে দান করুন। ভালো কথাও দান।', 'Give in some way every day. A good word counts too.'),
    ],
    avoid: [p([17, 27], 'অপচয় করা।', 'Wasting money.'), p([2, 275], 'সুদে লেনদেন।', 'Dealing in interest.')],
    habit: 'charity',
  },
  clothing: {
    title: { bn: 'পোশাক ও শালীনতা', en: 'Clothing and modesty' },
    intro: { bn: 'পোশাক শরীর ঢাকে এবং সুন্দর করে। তবে তাকওয়ার পোশাকই সবচেয়ে ভালো।', en: 'Clothing covers and adorns us, and the clothing of righteousness is the best.' },
    lead: [7, 26],
    choose: [
      p([7, 31], 'নামাজের জন্য সুন্দর ও পরিপাটি পোশাক পরুন।', 'Dress well for prayer.'),
      p([24, 30], 'পুরুষরা দৃষ্টি নত রাখবেন ও লজ্জাস্থানের হেফাজত করবেন।', 'Men lower their gaze and guard their chastity.'),
      p([24, 31], 'নারীরা দৃষ্টি নত রাখবেন, লজ্জাস্থানের হেফাজত করবেন এবং ওড়না বুকের ওপর টেনে দেবেন।', 'Women lower their gaze, guard their chastity and draw their headcovers over their chests.'),
    ],
    avoid: [p([31, 18], 'অহংকার করে চলা এবং মানুষকে তুচ্ছ করা।', 'Walking with pride and looking down on people.'), p([7, 31], 'বাড়াবাড়ি।', 'Excess.')],
  },
  speech: {
    title: { bn: 'কথা ও সোশ্যাল মিডিয়া', en: 'Speech and social media' },
    intro: { bn: 'মুখের কথা আর পোস্ট, মন্তব্য বা শেয়ারের জন্য একই আদব।', en: 'The same manners apply to what we say and to what we post, comment on or share.' },
    lead: [49, 12],
    choose: [
      p(15, 'ভালো কথা বলুন, না হলে চুপ থাকুন।', 'Say something good, or stay silent.'),
      p([49, 6], 'খবর যাচাই করে তারপর শেয়ার করুন।', 'Check news before you pass it on.'),
      p([17, 53], 'সবচেয়ে সুন্দর কথাটি বেছে নিন।', 'Choose the best words.'),
    ],
    avoid: [
      p([49, 12], 'গীবত, কুধারণা ও অন্যের দোষ খোঁজা।', 'Backbiting, bad assumptions and spying.'),
      p([49, 11], 'উপহাস ও মন্দ নামে ডাকা।', 'Mocking people and calling them bad names.'),
      p([17, 36], 'না জেনে কথা বলা।', 'Speaking about what you do not know.'),
    ],
    habit: 'tongue',
  },
  family: {
    title: { bn: 'পরিবার ও প্রতিবেশী', en: 'Family and neighbours' },
    intro: { bn: 'আল্লাহর ইবাদতের আদেশের সঙ্গেই মা-বাবার সঙ্গে ভালো ব্যবহারের আদেশ এসেছে।', en: 'The command to worship Allah alone comes together with the command to treat parents well.' },
    lead: [17, 23],
    choose: [
      p([17, 23], 'মা-বাবার সঙ্গে সম্মান রেখে কথা বলুন।', 'Speak to your parents with respect.'),
      p([4, 19], 'স্ত্রীর সঙ্গে সদ্ভাবে জীবন যাপন করুন।', 'Live with your wife in kindness.'),
      p([4, 36], 'আত্মীয়, এতিম, অভাবী ও প্রতিবেশীর সঙ্গে ভালো ব্যবহার করুন।', 'Be good to relatives, orphans, the needy and neighbours.'),
      p(15, 'প্রতিবেশী ও মেহমানকে সম্মান করুন।', 'Be generous to your neighbour and your guest.'),
      p([24, 27], 'কারও ঘরে ঢোকার আগে অনুমতি নিন ও সালাম দিন।', "Ask permission and greet before entering someone's home."),
    ],
    avoid: [p([17, 23], 'মা-বাবাকে "উফ" বলা বা ধমক দেওয়া।', 'Saying even "uff" to parents, or scolding them.'), p(35, 'হিংসা করা এবং সম্পর্ক ছিন্ন করা।', 'Envy, and turning away from one another.')],
    habit: 'parents',
  },
  body: {
    title: { bn: 'শরীর ও পরিচ্ছন্নতা', en: 'Health and cleanliness' },
    intro: { bn: 'শরীরের যত্ন নিন। নিজেকে ধ্বংসের দিকে ঠেলে দেওয়া কুরআনে নিষেধ।', en: 'Take care of your body. The Quran forbids throwing ourselves into destruction.' },
    lead: [2, 195],
    choose: [
      p(23, 'পরিচ্ছন্ন থাকুন। পবিত্রতা ঈমানের অর্ধেক।', 'Keep clean. Purity is half of faith.'),
      p([5, 6], 'নামাজের আগে অজু করুন।', 'Make wudu before prayer.'),
      p([78, 9], 'ঠিকমতো ঘুমান। ঘুম বিশ্রামের জন্য দেওয়া হয়েছে।', 'Sleep well. Sleep was made for rest.'),
      p([7, 31], 'পরিমিত খান।', 'Eat in moderation.'),
    ],
    avoid: [p(32, 'নিজের বা অন্যের ক্ষতি করা।', 'Causing harm to yourself or others.'), p([5, 90], 'নেশার জিনিস।', 'Intoxicants.')],
    habit: 'water',
  },
  world: {
    title: { bn: 'সমাজ ও প্রকৃতি', en: 'Community and nature' },
    intro: { bn: 'মানুষ, প্রাণী ও পরিবেশের যত্ন নেওয়াও ইসলামি জীবনের অংশ।', en: 'Caring for people, animals and the earth is part of living as a Muslim.' },
    lead: [30, 41],
    choose: [
      p(26, 'রাস্তা থেকে কষ্টদায়ক জিনিস সরান।', 'Clear harmful things from the road.'),
      p(36, 'অভাবী মানুষের প্রয়োজনে পাশে দাঁড়ান।', 'Help people who are in need.'),
      p(17, 'প্রাণীকে কষ্ট দেবেন না। জবাইয়ের সময়ও কষ্ট কমান।', 'Spare animals suffering, even at slaughter.'),
      p([5, 8], 'সবার সঙ্গে ন্যায়বিচার করুন, অপছন্দের মানুষের সঙ্গেও।', 'Be just to everyone, even to people you dislike.'),
    ],
    avoid: [p([6, 141], 'খাবার ও ফসলের অপচয়।', 'Wasting food and crops.'), p([30, 41], 'জল ও স্থল নষ্ট করা।', 'Spoiling the land and the sea.')],
    habit: 'help',
  },
};

/** What an ingredient is made from. The page gives no ruling beyond the two the Quran names. */
export type Origin = 'forbidden' | 'depends' | 'insect';
export interface Ingredient {
  id: string;
  name: Two;
  /** Other spellings found on labels, so a search finds them. */
  also: string;
  origin: Origin;
  about: Two;
}

export const INGREDIENTS: Ingredient[] = [
  { id: 'lard', name: { bn: 'লার্ড (শূকরের চর্বি)', en: 'Lard' }, also: 'pork fat bacon ham gammon pepperoni শূকর পর্ক', origin: 'forbidden', about: { bn: 'শূকরের চর্বি। বেকন, হ্যাম ও পেপারনিও সাধারণত শূকরের।', en: 'Pig fat. Bacon, ham and pepperoni usually come from pigs too.' } },
  { id: 'alcohol', name: { bn: 'মদ, ওয়াইন, রাম', en: 'Wine, rum, liqueur' }, also: 'alcohol beer brandy ethanol অ্যালকোহল বিয়ার', origin: 'forbidden', about: { bn: 'নেশার পানীয়। কেক, চকলেট ও সসেও থাকতে পারে। স্বাদ বা দ্রাবক হিসেবে সামান্য অ্যালকোহল নিয়ে আলেমদের মত জেনে নিন।', en: 'Intoxicating drinks. They can also be in cakes, chocolates and sauces. Ask a scholar about traces of alcohol used in flavourings.' } },
  { id: 'gelatine', name: { bn: 'জেলাটিন', en: 'Gelatine' }, also: 'gelatin E441 E 441 জিলেটিন', origin: 'depends', about: { bn: 'বেশির ভাগ তৈরি হয় শূকরের চামড়া এবং শূকর ও গরুর হাড় বা চামড়া থেকে। হালাল জেলাটিনও পাওয়া যায়।', en: 'Mostly made from pork skins and from pork and cattle bones or hides. Halal gelatine is also sold.' } },
  { id: 'rennet', name: { bn: 'রেনেট, এনজাইম', en: 'Rennet, enzymes' }, also: 'cheese chymosin pepsin চিজ পনির এনজাইম', origin: 'depends', about: { bn: 'পনির তৈরিতে লাগে। বাছুরের পাকস্থলী, উদ্ভিদ বা জীবাণু থেকে আসতে পারে। লেবেলে অনেক সময় শুধু "এনজাইম" লেখা থাকে।', en: 'Used to make cheese. It can come from calf stomachs, plants or microbes. Labels often say only "enzymes".' } },
  { id: 'e471', name: { bn: 'E471, মনো ও ডাইগ্লিসারাইড', en: 'E471, mono- and diglycerides' }, also: 'E 471 emulsifier monoglycerides ইমালসিফায়ার', origin: 'depends', about: { bn: 'উদ্ভিজ্জ তেল বা পশুর চর্বি, দুই উৎস থেকেই তৈরি হয়।', en: 'Made from vegetable oils or from animal fats.' } },
  { id: 'e472', name: { bn: 'E472 (a থেকে f)', en: 'E472 (a to f)' }, also: 'E 472 E472a E472b E472c E472e emulsifier DATEM ইমালসিফায়ার', origin: 'depends', about: { bn: 'E471 এর মতোই। বেশির ভাগ উদ্ভিজ্জ, তবে পশুর চর্বিও ব্যবহার হতে পারে।', en: 'Related to E471. Mostly from plants, but animal fat may be used.' } },
  { id: 'e470', name: { bn: 'E470, ফ্যাটি অ্যাসিডের লবণ', en: 'E470, salts of fatty acids' }, also: 'E 470 E470a E470b magnesium stearate স্টিয়ারেট', origin: 'depends', about: { bn: 'বেশির ভাগ উদ্ভিজ্জ, তবে পশুর চর্বিও ব্যবহার হতে পারে।', en: 'Mostly from plants, but animal fat may be used.' } },
  { id: 'e422', name: { bn: 'E422, গ্লিসারল', en: 'E422, glycerol' }, also: 'E 422 glycerin glycerine গ্লিসারিন', origin: 'depends', about: { bn: 'উদ্ভিদ বা পশুর চর্বি থেকে আসে, কৃত্রিমভাবেও তৈরি হয়।', en: 'Comes from plant or animal fat, and is also made synthetically.' } },
  { id: 'e631', name: { bn: 'E631 ও E635, স্বাদবর্ধক', en: 'E631 and E635, flavour enhancers' }, also: 'E 631 E 635 inosinate ribonucleotides ইনোসিনেট', origin: 'depends', about: { bn: 'চিপস ও নুডলসে থাকে। পশু থেকে আসতে পারে, তাই উৎস জেনে নিন।', en: 'Found in crisps and noodles. They may come from animals, so check the source.' } },
  { id: 'e120', name: { bn: 'E120, কারমাইন (লাল রং)', en: 'E120, carmine (red colour)' }, also: 'E 120 cochineal carminic acid কোচিনিয়াল', origin: 'insect', about: { bn: 'একধরনের পোকা থেকে পাওয়া লাল রং।', en: 'A red colour extracted from scale insects.' } },
  { id: 'e904', name: { bn: 'E904, শেলাক (চকচকে প্রলেপ)', en: 'E904, shellac (glaze)' }, also: 'E 904 lac glazing agent গালা লাক্ষা', origin: 'insect', about: { bn: 'লাক্ষা পোকার নিঃসৃত রজন। ক্যান্ডি ও ফলে প্রলেপ দেওয়া হয়।', en: 'A resin secreted by the lac bug, used to coat sweets and fruit.' } },
];

/** Finds "E 471", "e471" and names in either language. */
export function findIngredients(query: string): Ingredient[] {
  const clean = (s: string) => s.toLowerCase().replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/\be[\s-]+(?=\d)/g, 'e');
  const q = clean(query.trim());
  return q ? INGREDIENTS.filter((x) => clean(`${x.name.bn} ${x.name.en} ${x.also}`).includes(q)) : INGREDIENTS;
}
