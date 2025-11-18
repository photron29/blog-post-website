import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usersAPI } from '../services/api';
import { FaUser, FaCamera, FaTimes, FaSave, FaArrowLeft, FaEnvelope, FaFileAlt } from 'react-icons/fa';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const Profile = () => {
  const { verifyAuth } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [name, setName] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await usersAPI.getProfile();
      setProfile(data);
      setName(data.name || '');
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name cannot be empty');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      const updatedProfile = await usersAPI.updateProfile(name.trim());
      setProfile(updatedProfile);
      // Update auth context to reflect changes
      await verifyAuth();
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      const result = await usersAPI.uploadProfilePicture(file);
      setProfile({ ...profile, profile_picture_url: result.profilePictureUrl });
      // Update auth context to reflect changes
      await verifyAuth();
      alert('Profile picture updated successfully!');
    } catch (err) {
      setError('Error uploading picture: ' + err.message);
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
      setError(null);
      await usersAPI.deleteProfilePicture();
      setProfile({ ...profile, profile_picture_url: null });
      // Update auth context to reflect changes
      await verifyAuth();
      alert('Profile picture removed successfully!');
    } catch (err) {
      setError('Error removing picture: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div>Loading profile...</div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ color: 'red', marginBottom: '1rem' }}>Error: {error}</div>
        <Button onClick={() => navigate('/dashboard')} variant="secondary">
          <FaArrowLeft style={{ marginRight: '0.5rem' }} />
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Button
          onClick={() => navigate('/dashboard')}
          variant="secondary"
          size="small"
        >
          <FaArrowLeft style={{ marginRight: '0.5rem' }} />
          Back
        </Button>
        <h1 style={{ fontSize: '2.5rem', margin: 0 }}>
          <FaUser style={{ marginRight: '0.5rem' }} />
          Edit Profile
        </h1>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          padding: '0.75rem',
          borderRadius: '4px',
          marginBottom: '1.5rem'
        }}>
          {error}
        </div>
      )}

      <Card>
        <div style={{ padding: '2rem' }}>
          {/* Profile Picture Section */}
          <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              {profile?.profile_picture_url ? (
                <img
                  src={profile.profile_picture_url}
                  alt={profile.name}
                  style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '4px solid #e5e7eb',
                    marginBottom: '1rem'
                  }}
                />
              ) : (
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  backgroundColor: '#e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem',
                  color: '#9ca3af',
                  margin: '0 auto 1rem'
                }}>
                  <FaUser />
                </div>
              )}
              <label
                style={{
                  position: 'absolute',
                  bottom: '0',
                  right: 'calc(50% - 60px)',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: uploading ? 'not-allowed' : 'pointer',
                  opacity: uploading ? 0.6 : 1,
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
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
                <FaCamera size={18} />
              </label>
              {profile?.profile_picture_url && (
                <button
                  onClick={handleDeletePicture}
                  style={{
                    position: 'absolute',
                    top: '0',
                    right: 'calc(50% - 60px)',
                    backgroundColor: '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}
                  title="Remove profile picture"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSave}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                <FaEnvelope style={{ marginRight: '0.5rem' }} />
                Email
              </label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  backgroundColor: '#f3f4f6',
                  color: '#6b7280',
                  boxSizing: 'border-box'
                }}
              />
              <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>
                Email cannot be changed
              </p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                <FaUser style={{ marginRight: '0.5rem' }} />
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your name"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {profile && (
              <div style={{
                marginBottom: '1.5rem',
                padding: '1rem',
                backgroundColor: '#f9fafb',
                borderRadius: '4px'
              }}>
                <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
                  <FaFileAlt style={{ marginRight: '0.5rem' }} />
                  {profile.postsCount || 0} {profile.postsCount === 1 ? 'post' : 'posts'} published
                </p>
                <p style={{ margin: '0.5rem 0 0 0', color: '#888', fontSize: '0.85rem' }}>
                  Member since {new Date(profile.created_at).toLocaleDateString()}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <Button
                type="submit"
                disabled={saving}
                variant="primary"
                size="medium"
              >
                <FaSave style={{ marginRight: '0.5rem' }} />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                type="button"
                onClick={() => navigate('/dashboard')}
                variant="secondary"
                size="medium"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default Profile;

