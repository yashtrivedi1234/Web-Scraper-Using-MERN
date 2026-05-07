import 'dotenv/config';
import mongoose from 'mongoose';

const main = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set in .env');
    process.exit(1);
  }

  const masked = uri.replace(/:\/\/([^:]+):[^@]+@/, '://$1:***@');
  console.log(`Connecting to ${masked} ...`);

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected:', mongoose.connection.host, '/', mongoose.connection.name);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Failed:', err.name, '-', err.message);
    if (err.reason) console.error('Reason:', err.reason);
    process.exit(1);
  }
};

main();
