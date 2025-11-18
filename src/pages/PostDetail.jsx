import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { FaUser, FaCalendar, FaArrowLeft } from 'react-icons/fa';

const ProfilePicture = ({ author, size = 32 }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  if (!author?.profile_picture_url) {
    return <FaUser />;
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <img
        src={author.profile_picture_url}
        alt={author.name}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          border: '2px solid #e5e7eb',
          cursor: 'pointer'
        }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      />
      {showTooltip && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '8px',
            padding: '6px 12px',
            backgroundColor: '#1f2937',
            color: 'white',
            borderRadius: '6px',
            fontSize: '0.75rem',
            whiteSpace: 'nowrap',
            zIndex: 1000,
            pointerEvents: 'none',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}
        >
          {author?.name || 'Unknown'}
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '6px solid #1f2937'
            }}
          />
        </div>
      )}
    </div>
  );
};

const PostDetail = () => {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPost();
    }, [id]);

    const fetchPost = async () => {
        try {
            setLoading(true);
            const data = await postsAPI.getById(id);
            setPost(data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <div>Loading post...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ color: 'red', marginBottom: '1rem' }}>Error: {error}</div>
                <Link to="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
                    <FaArrowLeft style={{ marginRight: '0.5rem' }} />
                    Back to Home
                </Link>
            </div>
        );
    }

    if (!post) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
                <div>Post not found</div>
                <Link to="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
                    <FaArrowLeft style={{ marginRight: '0.5rem' }} />
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            <Link
                to="/"
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#2563eb',
                    textDecoration: 'none',
                    marginBottom: '2rem'
                }}
            >
                <FaArrowLeft /> Back to Home
            </Link>

            <article style={{
                backgroundColor: 'white',
                padding: '2rem',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#1f2937' }}>
                    {post.title}
                </h1>

                <div style={{
                    display: 'flex',
                    gap: '1.5rem',
                    alignItems: 'center',
                    marginBottom: '2rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid #e5e7eb',
                    color: '#666',
                    fontSize: '0.9rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ProfilePicture author={post.author} size={32} />
                        {post.author?.name || 'Unknown'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FaCalendar /> {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                    {post.updatedAt !== post.createdAt && (
                        <div style={{ color: '#888', fontSize: '0.85rem' }}>
                            (Updated: {new Date(post.updatedAt).toLocaleDateString()})
                        </div>
                    )}
                </div>

                <div style={{
                    lineHeight: '1.8',
                    color: '#374151',
                    fontSize: '1.1rem',
                    whiteSpace: 'pre-wrap'
                }}>
                    {post.content}
                </div>
            </article>
        </div>
    );
};

export default PostDetail;

