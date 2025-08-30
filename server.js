const { app } = require('./src/app');
const { connectDB } = require('./src/db/connect');
const { PORT, MONGODB_URI } = require('./src/config/env');

(async () => {
  await connectDB(MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})();
