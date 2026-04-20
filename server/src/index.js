import 'dotenv/config';
import 'express-async-errors';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import wordsRouter from './routes/words.js';
import dictionaryRouter from './routes/dictionary.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const mongodbUri =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/english_library';

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'english-library-api' });
});

app.use('/api/words', wordsRouter);
app.use('/api/dictionary', dictionaryRouter);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: error.message || 'Internal server error.' });
});

async function startServer() {
  await mongoose.connect(mongodbUri);

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
