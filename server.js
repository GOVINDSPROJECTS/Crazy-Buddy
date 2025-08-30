const http = require('http');
const path = require('path');
const { app } = require('./src/app');
const { connectDB } = require('./src/db/connect');
const { PORT, MONGODB_URI } = require('./src/config/env');
const { createSocket } = require('./src/realtime/socket');

(async () => {
  await connectDB(MONGODB_URI);
  app.use('/uploads', require('express').static(path.join(__dirname, 'uploads')));
  const server = http.createServer(app);
  createSocket(server);
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})();
