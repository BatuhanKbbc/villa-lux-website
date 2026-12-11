/**
 * Herhangi bir sayfa için title, canonical, Open Graph ve Twitter Card
 * etiketlerini ayarlar. Blog gibi ayrı rotalarda, ana sayfadan kalan eski
 * (yanlış) SEO etiketlerinin kalmasını önlemek için kullanılır.
 */
import type { BlogPost } from '../types/blog';

/** Sitenin kanonik adresi (ön-render, sitemap ve şema için). */
export const SITE_URL = 'https://luxgrouptr.com';

/** /blog sayfasının başlık/açıklaması — hem çalışma anında hem build-time ön-render'da kullanılır. */
export const BLOG_INDEX_SEO = {
  title: {
    tr: 'Blog | Villa Lux Seydikemer — Seydikemer ve Fethiye Gezi Rehberleri',
    en: 'Blog | Villa Lux Seydikemer — Seydikemer & Fethiye Travel Guides',
  },
  description: {
    tr: 'Seydikemer, Saklıkent, Fethiye ve çevresi hakkında gezi rehberleri, balayı önerileri ve tatil ipuçları.',
    en: 'Travel guides, honeymoon tips, and holiday advice about Seydikemer, Saklıkent, Fethiye, and the surrounding region.',
  },
};

/** Blog yazısı sayfa başlığı biçimi. */
export const blogPostTitle = (postTitle: string) => `${postTitle} | Villa Lux Blog`;

/** Blog yazısı için Schema.org BlogPosting verisi (çalışma anı + ön-render ortak). */
export function blogPostingSchema(post: BlogPost, lang: 'tr' | 'en' = 'tr', siteUrl: string = SITE_URL) {
  const url = `${siteUrl}/blog/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title[lang] || post.title.en,
    description: post.metaDescription[lang] || post.metaDescription.en,
    image: post.coverImage,
    datePublished: post.publishedDate,
    dateModified: post.publishedDate,
    inLanguage: lang === 'tr' ? 'tr-TR' : 'en',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    author: { '@type': 'Organization', name: 'Villa Lux', url: `${siteUrl}/` },
    publisher: { '@type': 'Organization', name: 'Villa Lux', url: `${siteUrl}/` },
  };
}

export interface PageSeoInput {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: 'website' | 'article';
  /** Sayfaya özel JSON-LD (ör. BlogPosting). Verilmezse önceki sayfa şeması kaldırılır. */
  schema?: Record<string, unknown>;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function setPageSeo({ title, description, url, image, type = 'website', schema }: PageSeoInput) {
  document.title = title;
  setMeta('name', 'description', description);

  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);

  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:type', type);
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);

  if (image) {
    setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:image', image);
  }

  // Ana sayfaya ait Villa şeması (Schema.org) bu sayfada geçersiz — kaldır,
  // ana sayfaya dönülünce SEOHead kendi etkisiyle tekrar oluşturur.
  const staleSchema = document.getElementById('villa-schema-jsonld');
  if (staleSchema) staleSchema.remove();

  let pageSchema = document.getElementById('page-schema-jsonld') as HTMLScriptElement | null;
  if (schema) {
    if (!pageSchema) {
      pageSchema = document.createElement('script');
      pageSchema.id = 'page-schema-jsonld';
      pageSchema.type = 'application/ld+json';
      document.head.appendChild(pageSchema);
    }
    pageSchema.textContent = JSON.stringify(schema);
  } else if (pageSchema) {
    pageSchema.remove();
  }
}
