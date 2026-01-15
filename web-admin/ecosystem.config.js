module.exports = {
  apps: [{
    name: 'actra-admin',
    script: 'node_modules/.bin/next',
    args: 'start',
    cwd: '/home/nick/projects/abacus/web-admin',
    instances: 1,
    exec_mode: 'fork',
    watch: false,
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production',
      PORT: 3001,
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000,
  }],
};
