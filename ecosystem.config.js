// PM2 configuration for production deployment
module.exports = {
  apps: [{
    name: 'workshop-song-chooser',
    script: 'server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 4000
    }
  }]
};