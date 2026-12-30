import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { MEDIA_BASE_URL } from '../api/axios';
import Navbar from '../components/Navbar';

const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${MEDIA_BASE_URL}${url}`;
};

export default function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [tag, setTag] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = tag.trim() ? `blog/?tag=${encodeURIComponent(tag.trim())}` : 'blog/';
    setLoading(true);
    api
      .get(query)
      .then((res) => setBlogs(res.data))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, [tag]);

  return (
    <div style={styles.container}>
      <Navbar />
      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Investment Insights</h2>
          <input
            style={styles.searchInput}
            placeholder="Filter by tag..."
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          />
        </div>

        {loading && <p style={styles.empty}>Loading articles...</p>}

        {!loading && (
          <div style={styles.grid}>
            {blogs.map((blog) => {
              const cover = getImageUrl(blog.cover_image);
              return (
                <Link key={blog.id} to={`/blog/${blog.id}`} style={styles.card}>
                  {cover && <img src={cover} alt={blog.title} style={styles.cover} />}
                  <div style={styles.cardBody}>
                    {blog.tags && blog.tags.length > 0 && (
                      <div style={styles.tags}>
                        {blog.tags.map((t) => (
                          <span key={t.id} style={styles.tag}>#{t.name}</span>
                        ))}
                      </div>
                    )}
                    <h3 style={styles.blogTitle}>{blog.title}</h3>
                    <p style={styles.meta}>
                      By {blog.author_name} · {new Date(blog.created_at).toLocaleDateString()}
                    </p>
                    <p style={styles.comments}>💬 {blog.comment_count} comments</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && blogs.length === 0 && <p style={styles.empty}>No blog articles found.</p>}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '32px 16px' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '24px',
  },
  heading: { fontSize: '24px', color: '#1a365d', margin: 0 },
  searchInput: {
    padding: '9px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e0',
    fontSize: '14px',
    minWidth: '200px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    textDecoration: 'none',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  cover: { width: '100%', height: '160px', objectFit: 'cover' },
  cardBody: { padding: '20px' },
  tags: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' },
  tag: {
    backgroundColor: '#ebf8ff',
    color: '#2b6cb0',
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '12px',
  },
  blogTitle: { fontSize: '18px', fontWeight: 'bold', color: '#1a365d', margin: '0 0 8px 0' },
  meta: { color: '#718096', fontSize: '13px', margin: '0 0 8px 0' },
  comments: { color: '#4a5568', fontSize: '13px', margin: 0 },
  empty: { textAlign: 'center', color: '#718096', marginTop: '40px' },
};
