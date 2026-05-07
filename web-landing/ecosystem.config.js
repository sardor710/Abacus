module.exports = {
    apps: [
        {
            name: 'actra-landing',
            script: 'node_modules/.bin/next',
            args: 'start',
            cwd: '/home/nick/projects/abacus/web-landing',
            instances: 'max',
            exec_mode: 'cluster',
            watch: false,
            max_memory_restart: '500M',
            env: {
                NODE_ENV: 'production',
                PORT: 3000,
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: 3000,
            },
            error_file: './logs/err.log',
            out_file: './logs/out.log',
            log_file: './logs/combined.log',
            time: true,
            // Graceful shutdown
            kill_timeout: 5000,
            wait_ready: false,
            listen_timeout: 10000,
        },
    ],

    deploy: {
        production: {
            user: 'deploy',
            host: ['actra.uz'],
            ref: 'origin/main',
            repo: 'git@github.com:actra/web-landing.git',
            path: '/var/www/actra-landing',
            'pre-deploy-local': '',
            'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env production',
            'pre-setup': '',
            env: {
                NODE_ENV: 'production',
            },
        },
    },
};
