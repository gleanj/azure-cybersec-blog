'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Post, postsApi } from '@/lib/api';
import { formatDate, formatRelativeDate, getReadingTimeText, getCategoryColor, cn } from '@/lib/utils';
import { Clock, Eye, Calendar, ArrowLeft, Share2 } from 'lucide-react';
import Link from 'next/link';
import MarkdownContent from '@/components/MarkdownContent';
import TableOfContents from '@/components/TableOfContents';
import PostCard from '@/components/PostCard';

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [post, setPost] = useState<Post | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPost() {
      try {
        const res = await postsApi.getBySlug(slug);
        setPost(res.data);

        // Load related posts
        const relatedRes = await postsApi.getRelated(res.data.id);
        setRelatedPosts(relatedRes.data);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Post not found');
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      loadPost();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Post Not Found</h1>
          <p className="text-muted-foreground mb-8">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt || '',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <article>
      {/* Header */}
      <header className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          {post.category && (
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border mb-4',
                getCategoryColor(post.category.color)
              )}
            >
              {post.category.icon && <span className="mr-1">{post.category.icon}</span>}
              {post.category.name}
            </span>
          )}

          <h1 className="text-4xl md:text-5xl font-bold mb-6 max-w-4xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-xl text-muted-foreground mb-6 max-w-3xl">
              {post.excerpt}
            </p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {post.author && (
              <div className="flex items-center space-x-3">
                {post.author.avatar_url ? (
                  <img
                    src={post.author.avatar_url}
                    alt={post.author.name}
                    className="w-10 h-10 rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-sm font-medium">{post.author.name[0]}</span>
                  </div>
                )}
                <div>
                  <p className="font-medium text-foreground">{post.author.name}</p>
                  <p className="text-xs">Author</p>
                </div>
              </div>
            )}

            <div className="h-8 w-px bg-border"></div>

            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(post.published_at || post.created_at)}</span>
            </div>

            {post.reading_time_minutes && (
              <>
                <div className="h-8 w-px bg-border"></div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{getReadingTimeText(post.reading_time_minutes)}</span>
                </div>
              </>
            )}

            <div className="h-8 w-px bg-border"></div>

            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{post.view_count} views</span>
            </div>

            <div className="ml-auto">
              <button
                onClick={handleShare}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-6">
              {post.tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/tags/${tag.slug}`}
                  className="px-3 py-1 rounded-full text-xs bg-muted hover:bg-muted/80 transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8">
            {post.featured_image && (
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full rounded-xl mb-8"
              />
            )}

            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent content={post.content} />
            </div>

            {/* Source Attribution */}
            {post.source_url && (
              <div className="mt-12 p-6 rounded-lg bg-muted/50 border">
                <p className="text-sm font-medium mb-2">Original Source</p>
                <a
                  href={post.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {post.source_name || post.source_url}
                </a>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4">
            <TableOfContents content={post.content} />
          </aside>
        </div>
      </div>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="border-t bg-muted/30">
          <div className="container mx-auto px-4 py-12">
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => (
                <PostCard key={relatedPost.id} post={relatedPost} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
