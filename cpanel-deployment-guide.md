# cPanel Deployment Guide for Workshop Song Chooser

## Prerequisites
- cPanel hosting account with Node.js support
- SSH access (recommended) or File Manager access
- Node.js version 14+ supported by your host

## Deployment Steps

### 1. Upload Files
Upload all project files to your cPanel account:
- Via File Manager: Compress the project folder and upload/extract
- Via SSH/FTP: Upload the entire project directory

### 2. Install Dependencies
In cPanel Node.js interface or via SSH:
```bash
npm install
```

### 3. Configure Node.js App in cPanel
1. Go to **Node.js** section in cPanel
2. Click **Create Application**
3. Set these values:
   - **Node.js Version**: Latest available (14+ recommended)
   - **Application Mode**: Production
   - **Application Root**: Your project folder path
   - **Application URL**: Your desired subdomain/path
   - **Application Startup File**: `server.js`
   - **Environment Variables** (if needed):
     - `NODE_ENV=production`
     - `JWT_SECRET=your-secure-secret-key`

### 4. Database Considerations
The app uses SQLite which should work on most cPanel hosts. The database file (`songs.db`) will be created automatically.

**For better performance on shared hosting, consider:**
- Moving to MySQL if your host provides it
- Ensuring the database file has proper permissions

### 5. Domain/Subdomain Setup
- **Subdomain**: Create a subdomain pointing to your app
- **Main Domain**: Use .htaccess redirects if needed
- **Custom Domain**: Point DNS to your cPanel server

### 6. SSL Certificate
Enable SSL in cPanel for secure HTTPS access (recommended for login functionality).

## Alternative Deployment Methods

### Method 1: Static Files Only (Limited Functionality)
If Node.js isn't available, you can deploy just the frontend:
1. Upload only the `public/` folder contents
2. Remove admin functionality
3. Use a static JSON file for songs data

### Method 2: Subdirectory Installation
1. Create a subdirectory (e.g., `/songs/`)
2. Upload files there
3. Configure Node.js app for that path

## Troubleshooting

### Common Issues:
1. **Port conflicts**: cPanel assigns ports automatically
2. **File permissions**: Ensure proper read/write permissions
3. **Node modules**: Some hosts require rebuilding native modules
4. **Memory limits**: Shared hosting may have memory restrictions

### Performance Tips:
1. Enable gzip compression (included in .htaccess)
2. Use cPanel's caching features
3. Optimize images and static assets
4. Consider CDN for static files

## Testing
1. Access your app URL
2. Test song browsing (should work without login)
3. Test admin login with: `admin` / `admin123`
4. Verify all admin functions work

## Security Notes
- Change the default admin password immediately
- Update JWT_SECRET in production
- Enable HTTPS/SSL
- Regular backups of the database file

## Support
If you encounter issues:
1. Check cPanel error logs
2. Verify Node.js version compatibility
3. Contact your hosting provider for Node.js specific support
4. Consider upgrading to a VPS if shared hosting limitations are too restrictive