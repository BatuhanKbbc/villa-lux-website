import { LocalizedString } from './villa';

export interface BlogPost {
  slug: string;
  title: LocalizedString;
  metaDescription: LocalizedString;
  excerpt: LocalizedString;
  coverImage: string;
  publishedDate: string; // YYYY-MM-DD
  readingTimeMin: number;
  content: LocalizedString; // Markdown benzeri düz metin, \n\n paragraf ayırıcı, ## alt başlık
}
