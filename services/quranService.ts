import { Surah, Verse, Reciter, TafsirData } from '../types';

const BASE_URL = 'https://api.quran.com/api/v4';
const AUDIO_CACHE_NAME = 'noor-audio-cache-v1';
// بەکارهێنانی تەفسیری ڕێبەر (813) کە وردترین و باشترین وەرگێڕانی کوردییە
export const DEFAULT_TAFSIR_ID = 813; 

export const RECITERS: Reciter[] = [
  { id: '1', name: 'مشاري راشد العفاسي', server: 'server8.mp3quran.net', folder: 'afs' },
  { id: '2', name: 'ماهر المعيقلي', server: 'server12.mp3quran.net', folder: 'maher' },
  { id: '3', name: 'سعد الغامدي', server: 'server7.mp3quran.net', folder: 's_gmd' },
  { id: '4', name: 'عبد الباسط عبد الصمد', server: 'server7.mp3quran.net', folder: 'basit' },
  { id: '5', name: 'ياسر الدوسري', server: 'server11.mp3quran.net', folder: 'yasser' },
  { id: '6', name: 'رعد الکردي', server: 'server15.mp3quran.net', folder: 'raad' },
  { id: '7', name: 'محمد صديق المنشاوي', server: 'server10.mp3quran.net', folder: 'minsh' },
  { id: '8', name: 'هزاع البلوشي', server: 'server11.mp3quran.net', folder: 'hazza' },
  { id: '9', name: 'ناصر القطامي', server: 'server6.mp3quran.net', folder: 'qtm' },
  { id: '10', name: 'محمد اللحيدان', server: 'server8.mp3quran.net', folder: 'lhdan' },
  { id: '11', name: 'إسلام صبحي', server: 'server13.mp3quran.net', folder: 'islam' },
  { id: '12', name: 'أبو بكر الشاطري', server: 'server11.mp3quran.net', folder: 'shatri' },
  { id: '13', name: 'خالد الجليل', server: 'server10.mp3quran.net', folder: 'jleel' },
  { id: '14', name: 'إدريس أبكر', server: 'server6.mp3quran.net', folder: 'abkr' },
  { id: '15', name: 'علي الحذيفي', server: 'server9.mp3quran.net', folder: 'hthfi' },
  { id: '16', name: 'محمد أيوب', server: 'server8.mp3quran.net', folder: 'ayub' },
  { id: '17', name: 'سعود الشريم', server: 'server7.mp3quran.net', folder: 'shur' },
  { id: '18', name: 'فارس عباد', server: 'server8.mp3quran.net', folder: 'frs_a' },
  { id: '19', name: 'هاني الرفاعي', server: 'server8.mp3quran.net', folder: 'hani' },
];

export const getAudioUrl = (surahId: number, reciter: Reciter): string => {
  const paddedId = surahId.toString().padStart(3, '0');
  return `https://${reciter.server}/${reciter.folder}/${paddedId}.mp3`;
};

// --- Offline Audio Logic using Cache API ---

export const isSurahCached = async (surahId: number, reciterId: string): Promise<boolean> => {
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const reciter = RECITERS.find(r => r.id === reciterId);
    if (!reciter) return false;
    const url = getAudioUrl(surahId, reciter);
    const response = await cache.match(url);
    return !!response;
  } catch (e) {
    return false;
  }
};

export const downloadSurah = async (surahId: number, reciter: Reciter): Promise<boolean> => {
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const url = getAudioUrl(surahId, reciter);
    
    // Check if already cached
    const existing = await cache.match(url);
    if (existing) return true;

    await cache.add(url);
    return true;
  } catch (error) {
    console.error("Download failed", error);
    return false;
  }
};

export const deleteCachedSurah = async (surahId: number, reciter: Reciter): Promise<boolean> => {
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const url = getAudioUrl(surahId, reciter);
    return await cache.delete(url);
  } catch (e) {
    return false;
  }
};

export const getAudioBlobUrl = async (surahId: number, reciter: Reciter): Promise<string | null> => {
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const url = getAudioUrl(surahId, reciter);
    const response = await cache.match(url);
    if (response) {
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    }
  } catch (e) {
    console.error("Failed to get blob url", e);
  }
  return null;
};

// --- Standard Quran API Logic ---

const cleanQuranText = (text: string): string => {
  if (!text) return "";
  // لابردنی نوسە زیادەکانی ناو فۆنتی ئیندۆپاک
  return text.replace(/[\uE000-\uF8FF]/g, '').trim();
};

const cleanTranslationText = (text: string): string => {
  if (!text) return "";
  // لابردنی تاگەکانی HTML وەک <sup> کە بۆ پەراوێزەکان بەکاردێن و دەقەکە تێکدەدەن
  let cleaned = text.replace(/<\/?[^>]+(>|$)/g, "");
  // چاککردنی هەندێک نوسەی تایبەت کە لە API یەوە دێن
  cleaned = cleaned.replace(/&quot;/g, '"');
  cleaned = cleaned.replace(/&amp;/g, '&');
  return cleaned.trim();
};

export const fetchSurahs = async (): Promise<Surah[]> => {
  try {
    const response = await fetch(`${BASE_URL}/chapters?language=ku`);
    const data = await response.json();
    return data.chapters;
  } catch (error) {
    console.error("Failed to fetch surahs", error);
    return [];
  }
};

export const fetchVerses = async (surahId: number): Promise<Verse[]> => {
  // بەکارهێنانی DEFAULT_TAFSIR_ID بۆ گەڕان بەدوای تەفسیرە دروستەکەدا
  const response = await fetch(
    `${BASE_URL}/verses/by_chapter/${surahId}?language=ckb&words=false&translations=${DEFAULT_TAFSIR_ID}&fields=text_indopak&per_page=300`
  );
  if (!response.ok) throw new Error("نەتوانرا ئایەتەکان باربکرێن");
  const data = await response.json();
  return data.verses.map((v: any) => ({
    id: v.id,
    verse_number: v.verse_number,
    verse_key: v.verse_key,
    text_indopak: cleanQuranText(v.text_indopak),
    translation: cleanTranslationText(v.translations?.[0]?.text || "وەرگێڕان بەردەست نییە")
  }));
};