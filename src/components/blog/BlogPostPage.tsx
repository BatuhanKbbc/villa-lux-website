import React, { useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Navbar } from '../navbar/Navbar';
import { Footer } from '../footer/Footer';
import { getBlogPostBySlug } from '../../data/blogData';
import { setPageSeo, blogPostTitle, blogPostingSchema } from '../../lib/pageSeo';
import { Clock, ArrowLeft } from 'lucide-react';

// Basit içerik biçimlendirici: "## Başlık" -> h2, boş satırla ayrılmış paragraflar, "- " -> madde listesi
const renderContent = (text: string) => {
  const blocks = text.split('\n\n');
  return blocks.map((block, i) => {
    if (block.startsWith('## ')) {
      return (
        <h2 key={i} className="text-xl sm:text-2xl font-serif font-bold mt-8 mb-3">
          {block.replace('## ', '')}
        </h2>
      );
    }
    if (block.trim().startsWith('- ')) {
      const items = block.split('\n').filter((l) => l.trim().startsWith('- '));
      return (
        <ul key={i} className="list-disc pl-5 space-y-1.5 mb-4">
          {items.map((item, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: formatInline(item.replace(/^-\s*/, '')) }} />
          ))}
        </ul>
      );
    }
    return (
      <p key={i} className="mb-4 leading-relaxed opacity-90" dangerouslySetInnerHTML={{ __html: formatInline(block) }} />
    );
  });
};

const formatInline = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language, darkMode } = useApp();
  const post = slug ? getBlogPostBySlug(slug) : undefined;

  useEffect(() => {
    if (!post) return;
    setPageSeo({
      title: blogPostTitle(post.title[language] || post.title.en),
      description: post.metaDescription[language] || post.metaDescription.en,
      url: `${window.location.origin}/blog/${post.slug}`,
      image: post.coverImage,
      type: 'article',
      schema: blogPostingSchema(post, language === 'tr' ? 'tr' : 'en', window.location.origin),
    });
    window.scrollTo(0, 0);
  }, [post, language]);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <div className={`min-h-screen font-sans antialiased ${darkMode ? 'dark bg-neutral-950 text-white' : 'bg-white text-neutral-900'}`}>
      <Navbar />
      <main className="pt-28 pb-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-amber-500 font-semibold mb-6 hover:gap-2.5 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          {language === 'tr' ? 'Tüm Yazılar' : 'All Posts'}
        </Link>

        <div className="flex items-center gap-1.5 text-xs opacity-60 mb-3">
          <Clock className="w-3.5 h-3.5" />
          <span>{post.readingTimeMin} {language === 'tr' ? 'dk okuma' : 'min read'}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-serif font-bold mb-6 leading-tight">
          {post.title[language] || post.title.en}
        </h1>

        <img
          src={post.coverImage}
          alt={post.title[language] || post.title.en}
          className="w-full aspect-video object-cover rounded-2xl mb-8"
        />

        <article className="text-sm sm:text-base">
          {renderContent(post.content[language] || post.content.en)}
        </article>

        <div className={`mt-12 p-6 rounded-2xl border text-center ${darkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-neutral-50 border-neutral-200'}`}>
          <p className="font-serif text-lg font-bold mb-2">
            {language === 'tr' ? 'Villa Lux\u2019ta Konaklamayı Düşünüyor musunuz?' : 'Thinking of Staying at Villa Lux?'}
          </p>
          <Link
            to="/#booking-section"
            className="inline-block mt-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all"
          >
            {language === 'tr' ? 'Rezervasyon & Fiyat Bilgisi' : 'Booking & Rates'}
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};
