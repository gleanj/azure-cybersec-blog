'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { categoriesApi, postsApi, Category, Post } from '@/lib/api';
import PostCard from '@/components/PostCard';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getCategoryColor, cn } from '@/lib/utils';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [category, setCategory] = useState<Category | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const categoryRes = await categoriesApi.getBySlug(slug);
        setCategory(categoryRes.data);

        const postsRes = await postsApi.getAll({
          category_id: categoryRes.data.id,
          status: 'published',
          limit: 50,
        });
        setPosts(postsRes.data);
      } catch (err) {
        console.error('Error loading category:', err);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      loadData();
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

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Category Not Found</h1>
          <Link href="/categories" className="text-primary hover:underline">
            View all categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <Link
        href="/categories"
        className="inline-flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>All Categories</span>
      </Link>

      <div className="mb-12">
        <div className="flex items-center space-x-4 mb-4">
          {category.icon && <span className="text-5xl">{category.icon}</span>}
          <h1 className="text-4xl font-bold">{category.name}</h1>
        </div>
        {category.description && (
          <p className="text-xl text-muted-foreground">{category.description}</p>
        )}
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-xl text-muted-foreground">
            No articles in this category yet.
          </p>
        </div>
      )}
    </div>
  );
}
