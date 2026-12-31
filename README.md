# Muslimiqra

A Bangla-first Islamic companion app for Android and iOS: prayer times, Quran, duas, tasbih, Qibla, Ramadan, Hijri calendar and a qaza tracker. Built with Expo SDK 58, React Native and strict TypeScript.

## Run it

```sh
npm install
npx eas-cli@latest login
npx eas-cli@latest build --profile development --platform android
npm start
```

The app does not run in Expo Go because it uses MMKV, a native module Expo Go does not include. With Android Studio installed, `npx expo run:android` builds it locally instead of the EAS build.

`npm run web` opens a browser preview. The compass and notifications are unavailable there.

## Checks

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests for prayer times, Hijri dates, stored state and backups |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run content` | Downloads the sources again, compares them and rebuilds `src/content` |

## Layout

| Folder | Contents |
| --- | --- |
| `src/app` | Expo Router routes. Each file only points to a screen |
| `src/features` | One folder per feature: slice, screens, logic |
| `src/components` | Shared interface components |
| `src/content` | Generated Quran, dua, hadith, Hijri and city data |
| `src/locales` | All interface text in Bangla and English |
| `src/store` | Redux store, saved-state schemas, backup and restore |
| `src/theme` | Colours, spacing and type |

## Learning pages

Asma ul Husna, Hajj & Umrah, Kalima and Kids Zone are in `src/features/learn`. Their text is in `src/features/learn/data`, `src/content/names.json` and `src/locales/*/learn.ts`.

- The Arabic of the 99 names is taken from Jami' at-Tirmidhi 3507. After editing the file, run `node scripts/check-names.mjs`, which compares it with the hadith and with aladhan.com.
- The recordings in `assets/audio/names` come from an MIT-licensed app, credited in `LICENSE.txt` beside them. `scripts/build-names-audio.mjs` prepares them. That project does not say who the speaker is, so confirm it, and have the pronunciation heard by a qualified person, before release.
- The kalimas use the wording taught in South Asia. Each card says how close it is to the hadith.
- Hajj duas, kids' duas and manners reuse the bundled Hisn al-Muslim and Forty Hadith.
- The meanings, pronunciations and Hajj steps were written for this app. Have a scholar review them before release.

## Habit Tracker, Halal Lifestyle and Islamic Learning

- Lessons (`src/features/learning/data.ts`) and lifestyle topics (`src/features/lifestyle/data.ts`) hold references only. The verses and hadith come from the bundled Quran and Forty Hadith, and `tests/life.test.ts` checks that every reference exists.
- The lessons, summaries and quiz questions were written for this app. Have a scholar review them before release.
- The ingredient list says what an ingredient is made from and gives no ruling beyond pork and intoxicants. Add an ingredient only with a source for its origin.
- Habits and finished lessons are saved on the phone and included in backups.

## Find Mosque and Prayer Guide

`src/features/mosque/nearby.ts` asks public Overpass servers for mosques in OpenStreetMap and works out distances on the device. The last result is saved for use without internet. Before release:

- Set `USER_AGENT` to the app's public name and a contact address. The servers refuse Android's default identifier.
- The servers are run by volunteers for light use. Host your own, or use a paid one, if the app will have many users.

The prayer guide is in `src/features/guide/data`. Its Arabic is compared with the bundled Hisn al-Muslim in `tests/guide.test.ts`. The steps, meanings and Bangla pronunciations were written for this app, so have a scholar review them before release.

## Personal helpers

These are listed on the Discover tab. Each one has its own folder in `src/features` and its text is in `src/locales/*/tools.ts`.

| Helper | Folder | What it does |
| --- | --- | --- |
| Quran completion plan | `khatm` | Shares the pages left over the days left |
| Memorisation practice | `hifz` | Covers words, then spaces reviews from 1 to 120 days apart |
| My progress | `insights` | Streaks and a 12-week view of marked prayers. A day can be left out |
| Special times | `special` | Last third of the night, Duha and the times when prayer is forbidden |
| Zakat calculator | `zakat` | Nisab and 2.5%, from prices the user types in |
| Search everything | `find` | Quran, duas, hadith and app pages together |

The margins around sunrise, noon and sunset are fixed estimates, set in `special/windows.ts`. Have a scholar review the texts of the special times and zakat pages before release.

## Religious content

Do not edit the files in `src/content/quran`, `duas.json` or `hadith.json` by hand. `scripts/build-content.mjs` generates them, and it stops if the Tanzil and quran.com texts differ in any verse. `scripts/build-transliteration.mjs` generates `transliteration.json`, the pronunciation in Latin letters, from quran.com.

The public file of the Bangla translation has 58 verses in which marks of an old font were never converted. `scripts/translation-fixes.json` lists most repairs by verse, and `repairBangla` in the build script handles misplaced chandrabindu. The wording and the Arabic are not changed. Have someone who knows the printed edition review the list before release.

| Content | Source |
| --- | --- |
| Quran text | Tanzil, compared with quran.com |
| Translations | Muhiuddin Khan (Bangla), Saheeh International (English) |
| Word by word, tafsir | quran.com, downloaded on demand and then kept on the device |
| Duas | Hisn al-Muslim |
| Hadith | An-Nawawi's Forty |
| Voice of the 99 names | github.com/MohammedAbidNafi/99-Names-of-Allah (MIT) |
| Prayer times | Calculated on the device with `adhan` |
| World cities | GeoNames (CC BY 4.0) through Open-Meteo |
| Mosques | OpenStreetMap (ODbL) through public Overpass servers, on demand |
| Hijri dates | Umm al-Qura, with an adjustment of a few days in settings |

Confirm the terms for the translations, tafsir, recitations and dua collection before publishing the app.

## Regional defaults

`src/features/prayer/utils/region.ts` suggests a calculation method, Asr rule and Hijri adjustment for each country. The welcome screens show the suggestion and the user can change it. Once someone picks a method by hand, changing city no longer replaces it.

The colours of the blue theme are in `src/theme/tokens.ts`. A page (light, dark, modern light, modern dark, a warm reading page, or "system") goes together with a colour theme: blue, teal, light, purple or black. `src/theme/brands.ts` makes teal, purple and black from the blue at the same lightness, and light has its own pale panels. Light and black bring their own page. Components take these colours from `useTheme()`, never from a fixed value. `tests/theme.test.ts` checks that text stays readable in every combination.

The Quran reader has a full-screen reading mode in `src/features/quran/components/ReadingMode.tsx`. It joins the verses of each mushaf page, keeps the screen on, and has its own page colour.

## Data

Everything the user records stays on the device. There is no account, analytics or server. Searching for mosques sends the position, rounded to about 100 metres, to an Overpass server.
