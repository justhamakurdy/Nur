export interface Surah {
  id: number;
  revelation_place: string;
  revelation_order: number;
  bismillah_pre: boolean;
  name_complex: string;
  name_arabic: string;
  name_simple: string;
  verses_count: number;
  pages: number[];
}

export interface Verse {
  id: number;
  verse_number: number;
  verse_key: string;
  text_indopak: string;
  translation?: string;
  tafsir?: string;
}

export interface SavedVerse extends Bookmark {}

export interface Reciter {
  id: string;
  name: string;
  server: string;
  folder: string;
}

export interface TafsirData {
  verse_id: number;
  text: string;
}

export interface Bookmark {
  surahId: number;
  surahName: string;
  verseKey: string;
  verseNumber: number;
}

export interface RwangaBookmark {
  id: number;
  title: string;
  categoryId: string;
}

// Added missing kurdishText property to match usage in components and service data
export interface Hadith {
  id: number;
  text: string;
  kurdishText: string;
  source: string;
  narrator: string;
  category: 'faith' | 'manners' | 'worship' | 'knowledge' | 'dealings' | 'general';
  bookId: 'bukhari' | 'muslim' | 'dawood' | 'tirmidhi' | 'nasai' | 'majha';
}

export type AppTab = 'home' | 'hadiths' | 'rwanga' | 'bookmarks' | 'about';