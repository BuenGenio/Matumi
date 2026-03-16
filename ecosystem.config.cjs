module.exports = {
  apps: [
    {
      name: 'matumi-api',
      cwd: './server',
      script: 'dist/index.js',
      interpreter: 'node',
      node_args: '--experimental-specifier-resolution=node',
      env: {
        NODE_ENV: 'production',
      },
      instances: 1,
      autorestart: true,
      max_memory_restart: '256M',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      error_file: './logs/matumi-api-error.log',
      out_file: './logs/matumi-api-out.log',
      merge_logs: true,
    },
  ],
};
