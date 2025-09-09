# Vercel Deployment Guide for Workshop Song Chooser

## 🚀 Quick Deployment

### Method 1: Deploy from GitHub (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/workshop-song-chooser.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect it's a Node.js app
   - Click "Deploy"

### Method 2: Deploy with Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

## ⚙️ Configuration

### Environment Variables
Set these in your Vercel dashboard (Settings → Environment Variables):

```
JWT_SECRET=your-super-secure-jwt-secret-key-here
NODE_ENV=production
```

### Domain Setup
- Vercel provides a free `.vercel.app` domain
- Add custom domain in Project Settings → Domains
- SSL is automatically configured

## 🗄️ Database Considerations

### Current Setup (SQLite)
- **Development**: Works perfectly for testing
- **Production**: Limited on Vercel (serverless functions are stateless)
- **Data**: Resets on each deployment

### Recommended Production Databases

#### Option 1: Vercel Postgres (Recommended)
```bash
# Install Vercel Postgres
vercel postgres create
```

#### Option 2: PlanetScale (MySQL)
- Free tier available
- Excellent for small to medium apps
- Easy integration

#### Option 3: Supabase (PostgreSQL)
- Free tier with generous limits
- Built-in authentication
- Real-time features

#### Option 4: MongoDB Atlas
- Free tier available
- NoSQL flexibility
- Global distribution

## 🔄 Database Migration (If Needed)

If you want to use a cloud database instead of SQLite:

1. **Install database client**
   ```bash
   npm install pg  # for PostgreSQL
   # or
   npm install mysql2  # for MySQL
   ```

2. **Update server.js** to use connection string from environment variables

3. **Set DATABASE_URL** in Vercel environment variables

## 📁 Project Structure for Vercel

```
workshop-song-chooser/
├── api/
│   └── index.js          # Vercel serverless entry point
├── public/               # Static files (auto-served)
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   └── ...
├── server.js            # Main application
├── vercel.json          # Vercel configuration
├── package.json
└── README.md
```

## 🔧 Vercel Configuration Explained

The `vercel.json` file configures:
- **Builds**: How to build your Node.js app
- **Routes**: API routes go to server.js, static files to public/
- **Functions**: Serverless function settings
- **Environment**: Production environment variables

## 🚦 Testing Your Deployment

1. **Check the deployment URL** (provided after deployment)
2. **Test song browsing** (should work without login)
3. **Test admin login**: `admin` / `admin123`
4. **Verify all features** work in production

## 🔒 Security for Production

1. **Change default admin password** immediately
2. **Set strong JWT_SECRET** in environment variables
3. **Enable domain restrictions** if needed
4. **Monitor usage** in Vercel dashboard

## 🐛 Troubleshooting

### Common Issues:

1. **Database resets on deployment**
   - Expected with SQLite on Vercel
   - Migrate to cloud database for persistence

2. **API routes not working**
   - Check `vercel.json` routing configuration
   - Ensure `/api/*` routes are properly configured

3. **Environment variables not loading**
   - Set in Vercel dashboard, not `.env` files
   - Redeploy after adding environment variables

4. **Build failures**
   - Check Node.js version compatibility
   - Verify all dependencies are in `package.json`

### Performance Tips:

1. **Enable caching** for static assets
2. **Optimize images** in the public folder
3. **Use Vercel Analytics** to monitor performance
4. **Consider Edge Functions** for better global performance

## 📊 Monitoring

Vercel provides built-in:
- **Analytics**: Page views, performance metrics
- **Logs**: Function execution logs
- **Error tracking**: Runtime error monitoring

## 💰 Pricing

- **Hobby Plan**: Free for personal projects
- **Pro Plan**: $20/month for commercial use
- **Enterprise**: Custom pricing for large applications

## 🔄 Continuous Deployment

Once connected to GitHub:
- **Auto-deploy** on every push to main branch
- **Preview deployments** for pull requests
- **Rollback** to previous deployments easily

## 📞 Support

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **Community**: [github.com/vercel/vercel/discussions](https://github.com/vercel/vercel/discussions)
- **Status**: [vercel-status.com](https://vercel-status.com)

---

## 🎉 You're Ready!

Your Workshop Song Chooser app is now ready for Vercel deployment. The serverless architecture will scale automatically and provide excellent performance worldwide!