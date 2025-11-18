# Full-Stack Blogging Website

A modern full-stack blogging application built with React (Vite), Express.js, JWT authentication, and Supabase.

## Features

- 🔐 **JWT Authentication** - Secure user registration and login
- ✍️ **Blog Post Management** - Create, read, update, and delete blog posts
- 👤 **User Dashboard** - Manage your posts and profile
- 🎨 **Modern UI** - Clean and responsive design with React Icons
- 🛡️ **Protected Routes** - Secure access to dashboard and editor
- 📱 **Responsive Design** - Works on all devices

## Tech Stack

### Frontend
- **React 19** with Vite
- **React Router DOM** - Client-side routing
- **React Icons** - Icon library
- **Custom UI Components** - Button and Card components (reactbits.dev style)

### Backend
- **Express.js** - RESTful API server
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing
- **Supabase** - PostgreSQL database

## Project Structure

```
blog-site/
├── server/                 # Backend Express server
│   ├── config/
│   │   └── supabase.js    # Supabase client configuration
│   ├── middleware/
│   │   └── auth.js        # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js        # Authentication routes
│   │   ├── posts.js       # Blog post routes
│   │   └── users.js       # User routes
│   └── server.js          # Express server entry point
├── src/                   # Frontend React application
│   ├── components/
│   │   ├── ui/            # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   └── Card.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── hooks/
│   │   └── useAuth.js     # Authentication context and hook
│   ├── pages/
│   │   ├── Home.jsx       # Blog feed
│   │   ├── Login.jsx      # Login page
│   │   ├── Register.jsx   # Registration page
│   │   ├── Dashboard.jsx  # User dashboard
│   │   ├── Write.jsx      # Post editor
│   │   └── PostDetail.jsx # Single post view
│   ├── services/
│   │   └── api.js         # API service layer
│   ├── App.jsx            # Main app component
│   └── main.jsx           # React entry point

```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account (free tier works)

### 1. Clone and Install Dependencies

```bash
# Install all dependencies
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor in your Supabase dashboard
3. Create the following tables:
   - `users` table with columns: `id` (UUID, primary key), `email` (VARCHAR, unique), `password` (VARCHAR), `name` (VARCHAR), `profile_picture_url` (TEXT, nullable), `created_at` (TIMESTAMP), `updated_at` (TIMESTAMP)
   - `posts` table with columns: `id` (UUID, primary key), `title` (VARCHAR), `content` (TEXT), `summary` (TEXT), `author_id` (UUID, foreign key to users), `created_at` (TIMESTAMP), `updated_at` (TIMESTAMP)
4. Disable Row Level Security (RLS) on both tables for development
5. Create a storage bucket named `pfp` for profile pictures
6. Copy your Supabase URL and Anon Key from Settings > API

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# JWT Secret (generate a random string)
JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_random

# Server Port
PORT=5000
```

Create a `.env` file in the root for frontend (optional, uses proxy by default):

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start the Development Servers

#### Terminal 1 - Backend Server
```bash
npm run dev:server
# or
npm run server
```

#### Terminal 2 - Frontend Development Server
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post (protected)
- `PUT /api/posts/:id` - Update post (protected)
- `DELETE /api/posts/:id` - Delete post (protected)

### Users
- `GET /api/users/profile` - Get user profile (protected)
- `GET /api/users/posts` - Get user's posts (protected)

## Routes

- `/` - Home page (blog feed)
- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - User dashboard (protected)
- `/write` - Post editor (protected)
- `/post/:id` - Single post view

## React Icons Usage Examples

The app uses `react-icons` throughout:

```jsx
import { FaHome, FaUser, FaEdit } from 'react-icons/fa';

<FaHome /> // Home icon
<FaUser /> // User icon
<FaEdit /> // Edit icon
```

## ReactBits.dev Components

The app includes custom UI components styled in the reactbits.dev pattern:

### Button Component
```jsx
import Button from './components/ui/Button';

<Button variant="primary" size="medium" onClick={handleClick}>
  Click Me
</Button>
```

Variants: `primary`, `secondary`, `danger`
Sizes: `small`, `medium`, `large`

### Card Component
```jsx
import Card from './components/ui/Card';

<Card title="Card Title" footer={<div>Footer content</div>}>
  Card content here
</Card>
```

## Authentication Flow

1. User registers/logs in through frontend
2. Backend validates credentials and returns JWT token
3. Frontend stores token in localStorage
4. Token is included in Authorization header for protected routes
5. Backend middleware verifies token on each request

## Database Schema

### Users Table
- `id` (UUID) - Primary key
- `email` (VARCHAR) - Unique email
- `password` (VARCHAR) - Hashed password
- `name` (VARCHAR) - User display name
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Posts Table
- `id` (UUID) - Primary key
- `title` (VARCHAR) - Post title
- `content` (TEXT) - Post content
- `summary` (TEXT) - Post summary
- `author_id` (UUID) - Foreign key to users
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Security Notes

- Passwords are hashed using bcryptjs
- JWT tokens expire after 7 days
- Protected routes require valid JWT token
- Only post authors can edit/delete their posts
- CORS is enabled for development (configure for production)

## Production Deployment

1. Set environment variables in your hosting platform
2. Update CORS settings in `server/server.js` for production domain
3. Build frontend: `npm run build`
4. Serve frontend build files (Vite outputs to `dist/`)
5. Deploy backend to a Node.js hosting service (Railway, Render, etc.)
6. Update `VITE_API_URL` to point to production backend

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
