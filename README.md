# Workshop Song Chooser App

A web application for managing and choosing workshop songs with role-based access control.

## Features

### User Role
- View all songs with their categories (rhythm, key, song type)
- Click on any song to see similar songs based on matching categories
- Clean, intuitive interface for browsing songs

### Admin Role
- All user features plus:
- Create, edit, and delete song categories
- Add and remove songs
- Manage rhythm, key, and song type categories
- Full administrative control over the song database

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and go to `http://localhost:3000`

4. Login with default admin credentials:
   - Username: `admin`
   - Password: `admin123`

## Technology Stack

- **Backend**: Node.js, Express.js, SQLite3
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Authentication**: JWT tokens
- **Database**: SQLite (file-based, no setup required)

## API Endpoints

### Authentication
- `POST /api/login` - User login

### Categories (Admin only)
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Songs
- `GET /api/songs` - Get all songs
- `GET /api/songs/:id/similar` - Get similar songs
- `POST /api/songs` - Create new song (Admin only)
- `PUT /api/songs/:id` - Update song (Admin only)
- `DELETE /api/songs/:id` - Delete song (Admin only)

## Database Schema

The app uses SQLite with the following tables:
- `users` - User accounts and roles
- `categories` - Song categories (rhythm, key, song_type)
- `songs` - Song records with category references

## Usage

1. **Login**: Use the provided credentials or create new users via database
2. **Browse Songs**: View all songs with their categories
3. **Find Similar**: Click any song to see songs with matching categories
4. **Admin Panel**: Admins can manage categories and songs through the admin interface

The app automatically creates the database and tables on first run.