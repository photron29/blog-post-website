import express from 'express';
import multer from 'multer';
import { supabase, supabaseStorage } from '../config/supabase.js';
import { authenticateToken } from '../middleware/auth.js';

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

const router = express.Router();

// Get user profile (protected)
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, name, profile_picture_url, created_at')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's posts count
    const { count } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', req.user.id);

    res.json({
      ...user,
      postsCount: count || 0,
    });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update user profile (protected)
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({ 
        name: name.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('id', req.user.id)
      .select('id, email, name, profile_picture_url, created_at')
      .single();

    if (error) {
      console.error('Error updating profile:', error.message);
      return res.status(500).json({ 
        message: 'Error updating profile', 
        error: error.message 
      });
    }

    // Get user's posts count
    const { count } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', req.user.id);

    res.json({
      ...updatedUser,
      postsCount: count || 0,
    });
  } catch (error) {
    console.error('Update profile error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Upload profile picture (protected)
router.post('/profile/picture', authenticateToken, upload.single('picture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const file = req.file;
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${req.user.id}-${Date.now()}.${fileExt}`;
    const filePath = fileName;

    // Upload to Supabase Storage (using service role client to bypass RLS)
    const { data: uploadData, error: uploadError } = await supabaseStorage.storage
      .from('pfp')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError.message);
      return res.status(500).json({ 
        message: 'Error uploading file', 
        error: uploadError.message 
      });
    }

    // Get public URL
    const { data: urlData } = supabaseStorage.storage
      .from('pfp')
      .getPublicUrl(filePath);

    const profilePictureUrl = urlData.publicUrl;

    // Delete old profile picture if exists
    const { data: oldUser } = await supabase
      .from('users')
      .select('profile_picture_url')
      .eq('id', req.user.id)
      .single();

    if (oldUser?.profile_picture_url) {
      // Extract filename from URL
      const urlParts = oldUser.profile_picture_url.split('/');
      const oldFileName = urlParts[urlParts.length - 1];
      await supabaseStorage.storage.from('pfp').remove([oldFileName]);
    }

    // Update user profile with new picture URL
    const { data: updatedUser, error: updateError } = await supabase
      .from('users')
      .update({ profile_picture_url: profilePictureUrl })
      .eq('id', req.user.id)
      .select('id, email, name, profile_picture_url')
      .single();

    if (updateError) {
      // If update fails, delete the uploaded file
      await supabaseStorage.storage.from('pfp').remove([filePath]);
      return res.status(500).json({ 
        message: 'Error updating profile', 
        error: updateError.message 
      });
    }

    res.json({
      message: 'Profile picture uploaded successfully',
      profilePictureUrl,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Upload profile picture error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete profile picture (protected)
router.delete('/profile/picture', authenticateToken, async (req, res) => {
  try {
    // Get current profile picture URL
    const { data: user } = await supabase
      .from('users')
      .select('profile_picture_url')
      .eq('id', req.user.id)
      .single();

    if (user?.profile_picture_url) {
      // Extract filename from URL
      const urlParts = user.profile_picture_url.split('/');
      const fileName = urlParts[urlParts.length - 1];

      // Delete from storage (using service role client to bypass RLS)
      await supabaseStorage.storage.from('pfp').remove([fileName]);
    }

    // Update user to remove profile picture URL
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({ profile_picture_url: null })
      .eq('id', req.user.id)
      .select('id, email, name, profile_picture_url')
      .single();

    if (error) {
      return res.status(500).json({ 
        message: 'Error removing profile picture', 
        error: error.message 
      });
    }

    res.json({
      message: 'Profile picture removed successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Delete profile picture error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's posts (protected)
router.get('/posts', authenticateToken, async (req, res) => {
  try {
    const { data: posts, error } = await supabase
      .from('posts')
      .select(`
        id,
        title,
        content,
        summary,
        created_at,
        updated_at,
        author_id
      `)
      .eq('author_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user posts:', error.message);
      return res.status(500).json({ message: 'Error fetching posts', error: error.message });
    }

    res.json(posts);
  } catch (error) {
    console.error('Get user posts error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

