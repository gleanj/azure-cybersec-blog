'use client';

import { useEffect, useState } from 'react';
import { Post, postsApi, categoriesApi, Category } from '@/lib/api';
import PostCard from '@/components/PostCard';
import { TrendingUp, Shield, Bug, Brain, AlertTriangle } from 'lucide-react';

export default function HomePage() {
  const [featuredPost, setFeaturedPost] = useState<Post | null>(null);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch featured post
        const featuredRes = await postsApi.getAll({
          status: 'published',
          is_featured: true,
          limit: 1,
        });
        if (featuredRes.data.length > 0) {
          setFeaturedPost(featuredRes.data[0]);
        }

        // Fetch recent posts
        const recentRes = await postsApi.getAll({
          status: 'published',
          limit: 9,
        });
        setRecentPosts(recentRes.data);

        // Fetch categories
        const categoriesRes = await categoriesApi.getAll();
        setCategories(categoriesRes.data);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-background border-b">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              AI-Powered Cybersecurity Intelligence
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Stay ahead of threats with our automated analysis of the latest
              vulnerabilities, malware, and security research.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#latest"
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Latest Articles
              </a>
              <a
                href="/categories"
                className="px-6 py-3 bg-muted text-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors"
              >
                Browse Categories
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      {featuredPost && (
        <section className="container mx-auto px-4 py-12">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold">Featured</h2>
          </div>
          <PostCard post={featuredPost} featured />
        </section>
      )}

      {/* Recent Posts */}
      <section id="latest" className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8">Latest Articles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="container mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold mb-8">Explore by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <a
                key={category.id}
                href={`/categories/${category.slug}`}
                className="p-6 rounded-xl bg-card border hover:border-primary/50 transition-all group"
              >
                <div className="flex items-center space-x-3 mb-3">
                  {category.icon && (
                    <span className="text-2xl">{category.icon}</span>
                  )}
                  <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                </div>
                {category.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {category.description}
                  </p>
                )}
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Stats/Features Section */}
      <section className="container mx-auto px-4 py-12 mb-12">
        <div className="bg-gradient-to-br from-primary/10 to-purple-600/10 rounded-2xl p-12 border">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Automated Security Intelligence
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-bold text-lg mb-2">Threat Analysis</h3>
              <p className="text-sm text-muted-foreground">
                AI-powered analysis of emerging threats
              </p>
            </div>
            <div className="text-center">
              <Bug className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-bold text-lg mb-2">CVE Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Automated vulnerability monitoring
              </p>
            </div>
            <div className="text-center">
              <Brain className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-bold text-lg mb-2">Smart Summaries</h3>
              <p className="text-sm text-muted-foreground">
                Concise AI-generated content summaries
              </p>
            </div>
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-bold text-lg mb-2">Weekly Briefings</h3>
              <p className="text-sm text-muted-foreground">
                Curated threat intelligence reports
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
