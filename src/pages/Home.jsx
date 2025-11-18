import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { FaUser, FaCalendar } from 'react-icons/fa';

const ProfilePicture = ({ author }) => {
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
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '1px solid #e5e7eb',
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

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const data = await postsAPI.getAll();
            setPosts(data);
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
                <div>Loading posts...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
                <div>Error: {error}</div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>Blog Feed</h1>

            {posts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
                    <p>No posts yet. Be the first to write one!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '2rem' }}>
                    {posts.map((post) => (
                        <div
                            key={post.id}
                            style={{
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                padding: '1.5rem',
                                backgroundColor: 'white',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                transition: 'box-shadow 0.2s',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                            }}
                        >
                            <Link
                                to={`/post/${post.id}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <h2 style={{ marginBottom: '0.5rem', color: '#2563eb', fontSize: '1.5rem' }}>
                                    {post.title}
                                </h2>
                                <p style={{ color: '#666', marginBottom: '1rem', lineHeight: '1.6' }}>
                                    {post.summary}
                                </p>
                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', color: '#888', fontSize: '0.9rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <ProfilePicture author={post.author} />
                                        {post.author?.name || 'Unknown'}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <FaCalendar /> {new Date(post.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;

