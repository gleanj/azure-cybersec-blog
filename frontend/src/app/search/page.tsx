'use client';

import { useState } from 'react';
import { postsApi, Post } from '@/lib/api';
import { Search as SearchIcon } from 'lucide-react';
import PostCard from '@/components/PostCard';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await postsApi.getAll({
        search: query,
        status: 'published',
        limit: 50,
      });
      setResults(res.data);
    } catch (err) {
      console.error('Error searching:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl font-bold mb-6 text-center">Search Articles</h1>

        <form onSubmit={handleSearch} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for cybersecurity topics, vulnerabilities, threats..."
            className="w-full pl-12 pr-4 py-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-lg"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}

      {!loading && searched && (
        <div>
          <p className="text-muted-foreground mb-6">
            Found {results.length} result{results.length !== 1 ? 's' : ''} for "{query}"
          </p>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-muted-foreground">
                No articles found. Try a different search term.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
