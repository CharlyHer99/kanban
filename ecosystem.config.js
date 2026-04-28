module.exports = {
  apps : [{
    name   : "app1",
    script : "./backend/server.js",
    autorestart: true,
    watch: false,
    max_memory_restart: "300M",
    env: {
      NODE_ENV: "production",
      PORT: 3000
    }
  }]
}
