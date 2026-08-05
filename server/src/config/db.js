import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required');

  if (!uri.includes('mongodb+srv://') && !uri.includes('mongodb.net')) {
    console.warn('[DB] Warning: MONGO_URI does not look like Atlas. Expected mongodb+srv://...');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    // Force IPv4 — fixes intermittent Atlas TLS errors on Windows
    family: 4,
  });

  const { host, name } = mongoose.connection;
  console.log(`MongoDB Atlas connected: ${host}/${name}`);

  mongoose.connection.on('error', (err) => {
    console.error('[DB] connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] disconnected from Atlas');
  });
}
