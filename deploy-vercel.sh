#!/bin/bash
# Vercel deployment script for Workshop Song Chooser

echo "🎵 Workshop Song Chooser - Vercel Deployment"
echo "============================================="

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

# Check if user is logged in
echo "🔐 Checking Vercel authentication..."
if ! vercel whoami &> /dev/null; then
    echo "Please login to Vercel:"
    vercel login
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
vercel --prod

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🔧 Next steps:"
echo "1. Set environment variables in Vercel dashboard:"
echo "   - JWT_SECRET=your-secure-secret-key"
echo "   - NODE_ENV=production"
echo ""
echo "2. Test your deployment:"
echo "   - Browse songs (no login required)"
echo "   - Admin login: admin / admin123"
echo ""
echo "3. Security reminders:"
echo "   - Change the default admin password"
echo "   - Set a strong JWT_SECRET"
echo "   - Consider migrating to a cloud database for production"
echo ""
echo "📚 For detailed instructions, see: vercel-deployment-guide.md"