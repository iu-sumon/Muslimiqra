/** Resource ids are those of the quran.com API. */
export const RECITERS = [
  { id: 7, path: 'Alafasy/mp3', en: 'Mishary Rashid Alafasy', bn: 'মিশারি রাশিদ আল-আফাসি' },
  { id: 3, path: 'Sudais/mp3', en: 'Abdur-Rahman as-Sudais', bn: 'আবদুর রহমান আস-সুদাইস' },
  { id: 10, path: 'Shuraym/mp3', en: 'Saud ash-Shuraym', bn: 'সাউদ আশ-শুরাইম' },
  { id: 4, path: 'Shatri/mp3', en: 'Abu Bakr al-Shatri', bn: 'আবু বকর আশ-শাতরি' },
  { id: 5, path: 'Rifai/mp3', en: 'Hani ar-Rifai', bn: 'হানি আর-রিফাই' },
  { id: 2, path: 'AbdulBaset/Murattal/mp3', en: 'AbdulBaset AbdulSamad', bn: 'আবদুল বাসিত আবদুস সামাদ' },
  { id: 9, path: 'Minshawi/Murattal/mp3', en: 'Mohamed Siddiq al-Minshawi', bn: 'মুহাম্মাদ সিদ্দিক আল-মিনশাবি' },
] as const;

export const TRANSLATIONS = [
  { id: 161, lang: 'bn', name: 'তাইসীরুল কুরআন' },
  { id: 163, lang: 'bn', name: 'শেখ মুজিবুর রহমান' },
  { id: 213, lang: 'bn', name: 'ড. আবু বকর মুহাম্মাদ যাকারিয়া' },
  { id: 85, lang: 'en', name: 'M.A.S. Abdel Haleem' },
  { id: 84, lang: 'en', name: 'Mufti Taqi Usmani' },
  { id: 203, lang: 'en', name: 'Al-Hilali & Khan' },
] as const;

export const LOCAL_TRANSLATION = { bn: 'মাওলানা মুহিউদ্দীন খান', en: 'Saheeh International' } as const;

export const TAFSIRS = {
  bn: [
    { id: 164, name: 'তাফসীর ইবনে কাসীর' },
    { id: 165, name: 'তাফসীর আহসানুল বায়ান' },
    { id: 166, name: 'তাফসীর আবু বকর যাকারিয়া' },
  ],
  en: [
    { id: 169, name: 'Ibn Kathir (Abridged)' },
    { id: 168, name: "Ma'arif al-Qur'an" },
  ],
} as const;

const pad3 = (n: number) => String(n).padStart(3, '0');

export function verseAudioUrl(reciterId: number, surah: number, ayah: number): string {
  const reciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  return `https://verses.quran.com/${reciter.path}/${pad3(surah)}${pad3(ayah)}.mp3`;
}
