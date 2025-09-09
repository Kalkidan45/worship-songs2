#!/bin/bash
# Simple deployment script for cPanel

echo "Workshop Song Chooser - cPanel Deployment"
echo "========================================="

# Install dependencies
echo "Installing dependencies..."
npm install --production

# Set proper permissions
echo "Setting file permissions..."
chmod 644 *.js *.json *.md
chmod 755 public/
chmod 644 public/*
chmod 600 songs.db 2>/dev/null || echo "Database will be created on first run"

# Create logs directory
mkdir -p logs
chmod 755 logs

echo "Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Configure Node.js app in cPanel"
echo "2. Set startup file to: server.js"
echo "3. Set environment to: production"
echo "4. Start the application"
echo ""
echo "Default admin login:"
echo "Username: admin"
echo "Password: admin123"
echo ""
echo "Remember to change the admin password after first login!"