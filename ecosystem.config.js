// PM2 process config for CMO-OneView.
// Caddy routes public traffic to these local ports; PM2 keeps them alive.
// Start:   pm2 start ecosystem.config.js
// Reload:  pm2 reload ecosystem.config.js
// Status:  pm2 status

module.exports = {
  apps: [
    {
      name: 'cmo-oneview-web',
      cwd: './apps/web',
      script: 'npx',
      args: 'vite preview --port=4000 --host=0.0.0.0',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'cmo-oneview-api',
      cwd: './apps/api',
      script: './dist/index.js',
      env: {
        NODE_ENV: 'production',
        PORT: 4001,
      },
    },
    {
      name: 'cmo-oneview-webhook',
      cwd: './scripts',
      script: './webhook-server.js',
      env: {
        NODE_ENV: 'production',
        PORT: 9000,
      },
    },
  ],
};
