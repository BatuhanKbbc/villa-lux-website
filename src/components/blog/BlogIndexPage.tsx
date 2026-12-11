import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Navbar } from '../navbar/Navbar';
import { Footer } from '../footer/Footer';
import { BLOG_POSTS } from '../../data/blogData';
import { setPageSeo, BLOG_INDEX_SEO } from '../../lib/pageSeo';
import { Clock, ArrowRight } from 'lucide-react';

export const BlogIndexPage: React.FC = () => {
  const { language, darkMode } = useApp();

  useEffect(() => {
    const title = language === 'tr' ? BLOG_INDEX_SEO.title.tr : BLOG_INDEX_SEO.title.en;
    const desc = language === 'tr' ? BLOG_INDEX_SEO.description.tr : BLOG_INDEX_SEO.description.en;
    setPageSeo({
      title,
      description: desc,
      url: `${window.location.origin}/blog`,
    });
    window.scrollTo(0, 0);
  }, [language]);

  return (
    <div className={`min-h-screen font-sans antialiased ${darkMode ? 'dark bg-neutral-950 text-white' : 'bg-white text-neutral-900'}`}>
      <Navbar />
      <main className="pt-28 pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h1 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
            {language === 'tr' ? 'Blog' : 'Blog'}
          </h1>
          <p className="text-sm sm:text-base opacity-80">
            {language === 'tr'
              ? 'Seydikemer, Saklıkent ve Fethiye bölgesi hakkında gezi rehberleri ve tatil ipuçları.'
              : 'Travel guides and holiday tips about Seydikemer, Saklıkent, and the Fethiye region.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className={`group rounded-3xl overflow-hidden border shadow-lg transition-all hover:-translate-y-1 ${
                darkMode ? 'bg-neutral-900/60 border-neutral-800 hover:border-amber-500/40' : 'bg-white border-neutral-200 hover:border-amber-500/40'
              }`}
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title[language] || post.title.en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-1.5 text-xs opacity-60 mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{post.readingTimeMin} {language === 'tr' ? 'dk okuma' : 'min read'}</span>
                </div>
                <h2 className="font-serif text-lg font-bold mb-2 leading-snug">
                  {post.title[language] || post.title.en}
                </h2>
                <p className="text-sm opacity-75 mb-4 line-clamp-3">
                  {post.excerpt[language] || post.excerpt.en}
                </p>
                <span className="inline-flex items-center gap-1.5 text-amber-500 font-semibold text-sm">
                  {language === 'tr' ? 'Devamını Oku' : 'Read More'}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};
