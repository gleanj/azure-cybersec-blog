'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, postsApi, setAuthToken, isAuthenticated, Post } from '@/lib/api';
import { formatRelativeDate, getCategoryColor, cn } from '@/lib/utils';
import { Eye, Edit, Trash2, CheckCircle, Clock, LogOut } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [reviewPosts, setReviewPosts] = useState<Post[]>([]);
  const [draftPosts, setDraftPosts] = useState<Post[]>([]);
  const [publishedPosts, setPublishedPosts] = useState<Post[]>([]);

  useEffect(() => {
    if (isAuthenticated()) {
      setAuthenticated(true);
      loadPosts();
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authApi.login(password);
      setAuthToken(res.data.access_token);
      setAuthenticated(true);
      loadPosts();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid password');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setAuthenticated(false);
  };

  const loadPosts = async () => {
    try {
      const reviewRes = await postsApi.getAll({ status: 'needs_review', limit: 50 });
      setReviewPosts(reviewRes.data);

      const draftRes = await postsApi.getAll({ status: 'draft', limit: 20 });
      setDraftPosts(draftRes.data);

      const publishedRes = await postsApi.getAll({ status: 'published', limit: 20 });
      setPublishedPosts(publishedRes.data);
    } catch (err) {
      console.error('Error loading posts:', err);
    }
  };

  const handlePublish = async (postId: number) => {
    try {
      await postsApi.update(postId, { status: 'published' });
      loadPosts();
    } catch (err) {
      console.error('Error publishing post:', err);
    }
  };

  const handleDelete = async (postId: number) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await postsApi.delete(postId);
      loadPosts();
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="w-full max-w-md p-8 bg-card rounded-xl border shadow-lg">
          <h1 className="text-2xl font-bold mb-6 text-center">Admin Login</h1>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter admin password"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 rounded-xl bg-card border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Needs Review</p>
                <p className="text-3xl font-bold">{reviewPosts.length}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>

          <div className="p-6 rounded-xl bg-card border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Drafts</p>
                <p className="text-3xl font-bold">{draftPosts.length}</p>
              </div>
              <Edit className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="p-6 rounded-xl bg-card border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Published</p>
                <p className="text-3xl font-bold">{publishedPosts.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
        </div>

        {/* Review Queue */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Review Queue</h2>
          {reviewPosts.length === 0 ? (
            <div className="p-8 rounded-xl bg-card border text-center text-muted-foreground">
              No posts need review
            </div>
          ) : (
            <div className="space-y-4">
              {reviewPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-6 rounded-xl bg-card border hover:border-primary/50 transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      {post.category && (
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border mb-2',
                            getCategoryColor(post.category.color)
                          )}
                        >
                          {post.category.name}
                        </span>
                      )}

                      <h3 className="text-lg font-bold mb-2">{post.title}</h3>

                      {post.excerpt && (
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {post.excerpt}
                        </p>
                      )}

                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{post.view_count} views</span>
                        </span>
                        <span>•</span>
                        <span>{formatRelativeDate(post.created_at)}</span>
                        {post.content_source === 'ai_generated' && (
                          <>
                            <span>•</span>
                            <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-500 font-medium">
                              AI Generated
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => router.push(`/admin/edit/${post.id}`)}
                        className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePublish(post.id)}
                        className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                      >
                        Publish
                      </button>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Published */}
        <section>
          <h2 className="text-2xl font-bold mb-4">Recently Published</h2>
          <div className="space-y-3">
            {publishedPosts.slice(0, 5).map((post) => (
              <div
                key={post.id}
                className="p-4 rounded-lg bg-card border flex items-center justify-between"
              >
                <div>
                  <h3 className="font-medium">{post.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatRelativeDate(post.published_at || post.created_at)}
                  </p>
                </div>
                <button
                  onClick={() => router.push(`/admin/edit/${post.id}`)}
                  className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
