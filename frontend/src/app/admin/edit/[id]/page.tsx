'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { postsApi, categoriesApi, tagsApi, Post, Category, Tag, isAuthenticated } from '@/lib/api';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import Link from 'next/link';
import MarkdownContent from '@/components/MarkdownContent';

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = parseInt(params.id as string);

  const [post, setPost] = useState<Partial<Post>>({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    status: 'draft',
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/admin');
      return;
    }

    loadData();
  }, [postId]);

  const loadData = async () => {
    try {
      // Load post
      const postRes = await postsApi.getById(postId);
      setPost(postRes.data);
      setSelectedTags(postRes.data.tags.map((t) => t.id));

      // Load categories and tags
      const [categoriesRes, tagsRes] = await Promise.all([
        categoriesApi.getAll(),
        tagsApi.getAll(),
      ]);
      setCategories(categoriesRes.data);
      setTags(tagsRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (publishNow: boolean = false) => {
    setSaving(true);

    try {
      const updateData: any = {
        ...post,
        tag_ids: selectedTags,
      };

      if (publishNow) {
        updateData.status = 'published';
      }

      await postsApi.update(postId, updateData);
      alert(publishNow ? 'Post published!' : 'Changes saved!');

      if (publishNow) {
        router.push('/admin');
      }
    } catch (err) {
      console.error('Error saving post:', err);
      alert('Error saving post');
    } finally {
      setSaving(false);
    }
  };

  const handleFieldChange = (field: string, value: any) => {
    setPost((prev) => ({ ...prev, [field]: value }));
  };

  const toggleTag = (tagId: number) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/admin"
              className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setPreview(!preview)}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>{preview ? 'Edit' : 'Preview'}</span>
              </button>

              <button
                onClick={() => handleSave(false)}
                disabled={saving}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>Save Draft</span>
              </button>

              <button
                onClick={() => handleSave(true)}
                disabled={saving}
                className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                Publish
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {preview ? (
          // Preview Mode
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
              {post.excerpt && (
                <p className="text-xl text-muted-foreground">{post.excerpt}</p>
              )}
            </div>
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <MarkdownContent content={post.content || ''} />
            </div>
          </div>
        ) : (
          // Edit Mode
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Editor */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={post.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-lg font-bold"
                  placeholder="Post title..."
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block text-sm font-medium mb-2">Slug</label>
                <input
                  type="text"
                  value={post.slug}
                  onChange={(e) => handleFieldChange('slug', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="post-slug"
                />
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium mb-2">Excerpt</label>
                <textarea
                  value={post.excerpt || ''}
                  onChange={(e) => handleFieldChange('excerpt', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                  placeholder="Brief summary..."
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Content (Markdown)
                </label>
                <textarea
                  value={post.content}
                  onChange={(e) => handleFieldChange('content', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
                  rows={25}
                  placeholder="Write your content in markdown..."
                />
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Status */}
              <div className="p-6 rounded-xl bg-card border">
                <h3 className="font-semibold mb-4">Status</h3>
                <select
                  value={post.status}
                  onChange={(e) => handleFieldChange('status', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="draft">Draft</option>
                  <option value="needs_review">Needs Review</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Category */}
              <div className="p-6 rounded-xl bg-card border">
                <h3 className="font-semibold mb-4">Category</h3>
                <select
                  value={post.category_id || ''}
                  onChange={(e) =>
                    handleFieldChange('category_id', parseInt(e.target.value) || null)
                  }
                  className="w-full px-3 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">None</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div className="p-6 rounded-xl bg-card border">
                <h3 className="font-semibold mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        selectedTags.includes(tag.id)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted hover:bg-muted/80'
                      }`}
                    >
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Featured Image */}
              <div className="p-6 rounded-xl bg-card border">
                <h3 className="font-semibold mb-4">Featured Image</h3>
                <input
                  type="text"
                  value={post.featured_image || ''}
                  onChange={(e) => handleFieldChange('featured_image', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="Image URL..."
                />
              </div>

              {/* Featured */}
              <div className="p-6 rounded-xl bg-card border">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={post.is_featured || false}
                    onChange={(e) => handleFieldChange('is_featured', e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="font-medium">Featured Post</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
