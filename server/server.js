import dotenv from 'dotenv';
import app, { ensureDbConnected } from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

if (!process.env.MONGODB_URI) {
  console.error('FATAL ERROR: MONGODB_URI environment variable is missing.');
  process.exit(1);
}

ensureDbConnected().catch((err) => {
  console.error('MongoDB connection error:', err);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
