import Link from 'next/link';
import { Post } from '@/lib/api';
import { formatDate, getReadingTimeText, getCategoryColor, cn } from '@/lib/utils';
import { Clock, Eye } from 'lucide-react';

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export default function PostCard({ post, featured = false }: PostCardProps) {
  if (featured) {
    return (
      <Link href={`/blog/${post.slug}`} className="block group">
        <article className="relative overflow-hidden rounded-2xl bg-card border hover:border-primary/50 transition-all duration-300">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Image */}
            <div className="relative h-64 md:h-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-600/20 group-hover:scale-105 transition-transform duration-300" />
              {post.featured_image && (
                <img
                  src={post.featured_image}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* Content */}
            <div className="p-8 flex flex-col justify-center">
              {post.category && (
                <span
                  className={cn(
                    'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border w-fit mb-4',
                    getCategoryColor(post.category.color)
                  )}
                >
                  {post.category.icon && <span className="mr-1">{post.category.icon}</span>}
                  {post.category.name}
                </span>
              )}

              <h2 className="text-3xl md:text-4xl font-bold mb-4 group-hover:text-primary transition-colors">
                {post.title}
              </h2>

              {post.excerpt && (
                <p className="text-muted-foreground mb-6 line-clamp-3">
                  {post.excerpt}
                </p>
              )}

              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                {post.author && (
                  <div className="flex items-center space-x-2">
                    {post.author.avatar_url ? (
                      <img
                        src={post.author.avatar_url}
                        alt={post.author.name}
                        className="w-6 h-6 rounded-full"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-xs">{post.author.name[0]}</span>
                      </div>
                    )}
                    <span>{post.author.name}</span>
                  </div>
                )}
                <span>•</span>
                <span>{formatDate(post.published_at || post.created_at)}</span>
                {post.reading_time_minutes && (
                  <>
                    <span>•</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{getReadingTimeText(post.reading_time_minutes)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/blog/${post.slug}`} className="block group">
      <article className="overflow-hidden rounded-xl bg-card border hover:border-primary/50 transition-all duration-300 h-full flex flex-col">
        {/* Image */}
        {post.featured_image ? (
          <div className="relative h-48 overflow-hidden">
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        ) : (
          <div className="relative h-48 bg-gradient-to-br from-primary/20 to-purple-600/20 group-hover:scale-105 transition-transform duration-300" />
        )}

        {/* Content */}
        <div className="p-6 flex-1 flex flex-col">
          {post.category && (
            <span
              className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border w-fit mb-3',
                getCategoryColor(post.category.color)
              )}
            >
              {post.category.icon && <span className="mr-1">{post.category.icon}</span>}
              {post.category.name}
            </span>
          )}

          <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">
            {post.title}
          </h3>

          {post.excerpt && (
            <p className="text-muted-foreground text-sm mb-4 line-clamp-3 flex-1">
              {post.excerpt}
            </p>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t">
            <div className="flex items-center space-x-2">
              {post.reading_time_minutes && (
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{post.reading_time_minutes} min</span>
                </div>
              )}
              <div className="flex items-center space-x-1">
                <Eye className="w-3 h-3" />
                <span>{post.view_count}</span>
              </div>
            </div>
            <span>{formatDate(post.published_at || post.created_at)}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
