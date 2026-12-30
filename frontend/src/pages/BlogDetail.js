import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { MEDIA_BASE_URL } from '../api/axios';
import Navbar from '../components/Navbar';

const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${MEDIA_BASE_URL}${url}`;
};

export default function BlogDetail() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadBlog = useCallback(async () => {
    try {
      const res = await api.get(`blog/${id}/`);
      setBlog(res.data);
      setError('');
    } catch {
      setError('Could not load this article.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBlog();
  }, [loadBlog]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`blog/${id}/comment/`, { content: comment.trim() });
      setComment('');
      await loadBlog();
    } catch {
      setError('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <Navbar />
      <div style={styles.main}>
        <Link to="/blog" style={styles.backLink}>← Back to Blog</Link>

        {loading && <p style={styles.muted}>Loading article...</p>}
        {!loading && error && !blog && <div style={styles.error}>{error}</div>}

        {blog && (
          <>
            <article style={styles.article}>
              {blog.cover_image && (
                <img
                  src={getImageUrl(blog.cover_image)}
                  alt={blog.title}
                  style={styles.cover}
                />
              )}
              <div style={styles.articleBody}>
                {blog.tags && blog.tags.length > 0 && (
                  <div style={styles.tags}>
                    {blog.tags.map((t) => (
                      <span key={t.id} style={styles.tag}>#{t.name}</span>
                    ))}
                  </div>
                )}
                <h1 style={styles.title}>{blog.title}</h1>
                <p style={styles.meta}>
                  By {blog.author_name} · {new Date(blog.created_at).toLocaleDateString()}
                </p>
                <div style={styles.content}>{blog.content}</div>
              </div>
            </article>

            <section style={styles.commentsCard}>
              <h3 style={styles.sectionTitle}>
                Comments ({blog.comments ? blog.comments.length : 0})
              </h3>

              <form onSubmit={handleCommentSubmit} style={styles.commentForm}>
                <textarea
                  rows="3"
                  placeholder="Write a comment..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  style={styles.textarea}
                  required
                />
                <button type="submit" disabled={submitting} style={styles.submitBtn}>
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </form>

              {error && <div style={styles.error}>{error}</div>}

              {blog.comments && blog.comments.length > 0 ? (
                <div style={styles.commentList}>
                  {blog.comments.map((c) => (
                    <div key={c.id} style={styles.commentItem}>
                      <div style={styles.commentMeta}>
                        <strong>{c.author_name}</strong>
                        <span style={styles.muted}>
                          {new Date(c.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p style={styles.commentText}>{c.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={styles.muted}>No comments yet. Be the first to share your thoughts!</p>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8' },
  main: { maxWidth: '820px', margin: '0 auto', padding: '32px 16px' },
  backLink: {
    display: 'inline-block',
    marginBottom: '16px',
    color: '#2b6cb0',
    textDecoration: 'none',
    fontWeight: '600',
  },
  article: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    marginBottom: '24px',
  },
  cover: { width: '100%', maxHeight: '360px', objectFit: 'cover' },
  articleBody: { padding: '28px' },
  tags: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' },
  tag: {
    backgroundColor: '#ebf8ff',
    color: '#2b6cb0',
    padding: '3px 10px',
    borderRadius: '12px',
    fontSize: '12px',
  },
  title: { fontSize: '28px', color: '#1a365d', margin: '0 0 8px 0' },
  meta: { color: '#718096', fontSize: '14px', margin: '0 0 24px 0' },
  content: { color: '#2d3748', lineHeight: '1.8', whiteSpace: 'pre-wrap', fontSize: '16px' },
  commentsCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    padding: '24px',
  },
  sectionTitle: { color: '#1a365d', margin: '0 0 16px 0' },
  commentForm: { marginBottom: '24px' },
  textarea: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e0',
    fontSize: '14px',
    boxSizing: 'border-box',
    marginBottom: '10px',
    fontFamily: 'inherit',
  },
  submitBtn: {
    padding: '10px 20px',
    backgroundColor: '#2b6cb0',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  commentList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  commentItem: {
    backgroundColor: '#f7fafc',
    padding: '14px',
    borderRadius: '8px',
    border: '1px solid #edf2f7',
  },
  commentMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px',
    fontSize: '13px',
    color: '#1a365d',
  },
  commentText: { margin: 0, color: '#2d3748', fontSize: '14px', lineHeight: '1.5' },
  muted: { color: '#718096', fontSize: '13px' },
  error: {
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
};
