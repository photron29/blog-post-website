import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usersAPI, postsAPI } from '../services/api';
import { FaEdit, FaTrash, FaPlus, FaUser, FaFileAlt, FaCamera, FaTimes } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileData, postsData] = await Promise.all([
        usersAPI.getProfile(),
        usersAPI.getMyPosts(),
      ]);
      setProfile(profileData);
      setPosts(postsData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await postsAPI.delete(id);
      setPosts(posts.filter((post) => post.id !== id));
    } catch (err) {
      alert('Error deleting post: ' + err.message);
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploading(true);
      const result = await usersAPI.uploadProfilePicture(file);
      setProfile({ ...profile, profile_picture_url: result.profilePictureUrl });
      alert('Profile picture updated successfully!');
    } catch (err) {
      alert('Error uploading picture: ' + err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeletePicture = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) {
      return;
    }

    try {
      await usersAPI.deleteProfilePicture();
      setProfile({ ...profile, profile_picture_url: null });
      alert('Profile picture removed successfully!');
    } catch (err) {
      alert('Error removing picture: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div>Loading...</div>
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
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
          <FaUser style={{ marginRight: '0.5rem' }} />
          Dashboard
        </h1>
        
        {profile && (
          <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            marginBottom: '2rem',
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative' }}>
              {profile.profile_picture_url ? (
                <img
                  src={profile.profile_picture_url}
                  alt={profile.name}
                  style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #e5e7eb'
                  }}
                />
              ) : (
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  backgroundColor: '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  color: '#9ca3af'
                }}>
                  <FaUser />
                </div>
              )}
              <label
                style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: uploading ? 'not-allowed' : 'pointer',
                  opacity: uploading ? 0.6 : 1
                }}
                title="Upload profile picture"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePictureUpload}
                  disabled={uploading}
                  style={{ display: 'none' }}
                />
                <FaCamera size={14} />
              </label>
              {profile.profile_picture_url && (
                <button
                  onClick={handleDeletePicture}
                  style={{
                    position: 'absolute',
                    top: '0',
                    right: '0',
                    backgroundColor: '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '0.75rem'
                  }}
                  title="Remove profile picture"
                >
                  <FaTimes />
                </button>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ marginBottom: '0.5rem' }}>{profile.name}</h2>
              <p style={{ color: '#666', marginBottom: '0.5rem' }}>{profile.email}</p>
              <p style={{ color: '#888', fontSize: '0.9rem' }}>
                <FaFileAlt style={{ marginRight: '0.5rem' }} />
                {profile.postsCount} {profile.postsCount === 1 ? 'post' : 'posts'}
              </p>
            </div>
          </div>
        )}

        <Link
          to="/write"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: '#2563eb',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '4px',
            textDecoration: 'none',
            fontWeight: '500',
            marginBottom: '2rem'
          }}
        >
          <FaPlus /> Create New Post
        </Link>
      </div>

      <h2 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>My Posts</h2>
      
      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
          <p>You haven't written any posts yet.</p>
          <Link
            to="/write"
            style={{
              color: '#2563eb',
              textDecoration: 'none',
              fontWeight: '500'
            }}
          >
            Create your first post
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {posts.map((post) => (
            <div
              key={post.id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '1.5rem',
                backgroundColor: 'white',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>
                    <Link
                      to={`/post/${post.id}`}
                      style={{ color: '#2563eb', textDecoration: 'none' }}
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p style={{ color: '#666', marginBottom: '0.5rem' }}>
                    {post.summary || post.content.substring(0, 150) + '...'}
                  </p>
                  <p style={{ color: '#888', fontSize: '0.9rem' }}>
                    Updated: {new Date(post.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                  <button
                    onClick={() => navigate(`/write?edit=${post.id}`)}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      color: '#2563eb'
                    }}
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(post.id)}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: '#fee2e2',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      color: '#dc2626'
                    }}
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;

