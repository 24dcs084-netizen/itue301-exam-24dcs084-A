require('dotenv').config();
const app = require('./app');
const connectToDatabase = require('./config/db');
require('./listeners/reminderListener');

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
  }
  await connectToDatabase();
  app.listen(port, () => console.log(`MediSlot API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Unable to start MediSlot API:', error.message);
  process.exitCode = 1;
});
