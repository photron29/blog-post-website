import express from 'express';
import { supabase } from '../config/supabase.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all posts
router.get('/', async (req, res) => {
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
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching posts:', error.message);
      return res.status(500).json({ message: 'Error fetching posts', error: error.message });
    }

    // Fetch author information for each post
    const formattedPosts = await Promise.all(
      (posts || []).map(async (post) => {
        let author = { name: 'Unknown', email: '' };
        
        if (post.author_id) {
          const { data: user } = await supabase
            .from('users')
            .select('id, name, email, profile_picture_url')
            .eq('id', post.author_id)
            .single();
          
          if (user) {
            author = user;
          }
        }

        return {
          id: post.id,
          title: post.title,
          content: post.content,
          summary: post.summary || post.content.substring(0, 150) + '...',
          createdAt: post.created_at,
          updatedAt: post.updated_at,
          author,
        };
      })
    );

    res.json(formattedPosts);
  } catch (error) {
    console.error('Get posts error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single post
router.get('/:id', async (req, res) => {
  try {
    const { data: post, error } = await supabase
      .from('posts')
      .select('id, title, content, summary, created_at, updated_at, author_id')
      .eq('id', req.params.id)
      .single();

    if (error || !post) {
      return res.status(404).json({ message: 'Post not found', error: error?.message });
    }

    // Fetch author information
    let author = { name: 'Unknown', email: '' };
    if (post.author_id) {
      const { data: user } = await supabase
        .from('users')
        .select('id, name, email, profile_picture_url')
        .eq('id', post.author_id)
        .single();
      
      if (user) {
        author = user;
      }
    }

    const formattedPost = {
      id: post.id,
      title: post.title,
      content: post.content,
      summary: post.summary || post.content.substring(0, 150) + '...',
      createdAt: post.created_at,
      updatedAt: post.updated_at,
      author,
    };

    res.json(formattedPost);
  } catch (error) {
    console.error('Get post error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create post (protected)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, content, summary } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const { data: newPost, error } = await supabase
      .from('posts')
      .insert([
        {
          title,
          content,
          summary: summary || content.substring(0, 150) + '...',
          author_id: req.user.id,
        },
      ])
      .select('id, title, content, summary, created_at, updated_at, author_id')
      .single();

    if (error) {
      console.error('Error creating post:', error.message);
      return res.status(500).json({ message: 'Error creating post', error: error.message });
    }

    // Fetch author information
    let author = { name: 'Unknown', email: '' };
    if (newPost.author_id) {
      const { data: user } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('id', newPost.author_id)
        .single();
      
      if (user) {
        author = user;
      }
    }

    const formattedPost = {
      id: newPost.id,
      title: newPost.title,
      content: newPost.content,
      summary: newPost.summary,
      createdAt: newPost.created_at,
      updatedAt: newPost.updated_at,
      author,
    };

    res.status(201).json(formattedPost);
  } catch (error) {
    console.error('Create post error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update post (protected - only author)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { title, content, summary } = req.body;

    // Check if post exists and user is author
    const { data: existingPost, error: fetchError } = await supabase
      .from('posts')
      .select('author_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !existingPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (existingPost.author_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (title) updateData.title = title;
    if (content) {
      updateData.content = content;
      updateData.summary = summary || content.substring(0, 150) + '...';
    }
    if (summary) updateData.summary = summary;

    const { data: updatedPost, error } = await supabase
      .from('posts')
      .update(updateData)
      .eq('id', req.params.id)
      .select('id, title, content, summary, created_at, updated_at, author_id')
      .single();

    if (error) {
      console.error('Error updating post:', error.message);
      return res.status(500).json({ message: 'Error updating post', error: error.message });
    }

    // Fetch author information
    let author = { name: 'Unknown', email: '' };
    if (updatedPost.author_id) {
      const { data: user } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('id', updatedPost.author_id)
        .single();
      
      if (user) {
        author = user;
      }
    }

    const formattedPost = {
      id: updatedPost.id,
      title: updatedPost.title,
      content: updatedPost.content,
      summary: updatedPost.summary,
      createdAt: updatedPost.created_at,
      updatedAt: updatedPost.updated_at,
      author,
    };

    res.json(formattedPost);
  } catch (error) {
    console.error('Update post error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete post (protected - only author)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if post exists and user is author
    const { data: existingPost, error: fetchError } = await supabase
      .from('posts')
      .select('author_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !existingPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (existingPost.author_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    const { error } = await supabase.from('posts').delete().eq('id', req.params.id);

    if (error) {
      console.error('Error deleting post:', error.message);
      return res.status(500).json({ message: 'Error deleting post', error: error.message });
    }

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;

