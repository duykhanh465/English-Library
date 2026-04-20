import express from 'express';
import Word from '../models/Word.js';
import { buildQuizQuestions } from '../utils/buildQuiz.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const { q = '', favorite } = req.query;
  const filter = {};

  if (q.trim()) {
    filter.$text = { $search: q.trim() };
  }

  if (favorite === 'true') {
    filter.isFavorite = true;
  }

  const words = await Word.find(filter).sort({ createdAt: -1 });
  res.json(words);
});

router.post('/', async (req, res) => {
  const { term, meaning, example = '', phonetic = '' } = req.body;

  if (!term?.trim() || !meaning?.trim()) {
    return res.status(400).json({ message: 'Term and meaning are required.' });
  }

  const created = await Word.create({
    term: term.trim(),
    meaning: meaning.trim(),
    example: example.trim(),
    phonetic: phonetic.trim(),
  });

  return res.status(201).json(created);
});

router.patch('/:id/favorite', async (req, res) => {
  const { id } = req.params;
  const { isFavorite } = req.body;

  const updated = await Word.findByIdAndUpdate(
    id,
    { isFavorite: Boolean(isFavorite) },
    { new: true },
  );

  if (!updated) {
    return res.status(404).json({ message: 'Word not found.' });
  }

  return res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const deleted = await Word.findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({ message: 'Word not found.' });
  }

  return res.status(204).send();
});

router.get('/quiz/questions', async (req, res) => {
  const count = Number(req.query.count || 5);
  const words = await Word.find({}).select('term meaning').lean();

  if (words.length < 2) {
    return res.status(400).json({
      message: 'Need at least 2 words in database to generate quiz.',
    });
  }

  const questions = buildQuizQuestions(words, count).map((item) => ({
    id: item.id,
    term: item.term,
    options: item.options,
  }));

  return res.json(questions);
});

router.post('/quiz/check', async (req, res) => {
  const { answers = [] } = req.body;

  if (!Array.isArray(answers) || !answers.length) {
    return res.status(400).json({ message: 'Answers payload is required.' });
  }

  const ids = answers.map((item) => item.id);
  const words = await Word.find({ _id: { $in: ids } }).select('meaning').lean();
  const answerMap = new Map(words.map((item) => [item._id.toString(), item.meaning]));

  const result = answers.map((item) => {
    const correctAnswer = answerMap.get(item.id);
    const isCorrect = correctAnswer === item.selected;

    return {
      id: item.id,
      selected: item.selected,
      correctAnswer,
      isCorrect,
    };
  });

  const score = result.filter((item) => item.isCorrect).length;

  return res.json({
    total: result.length,
    score,
    result,
  });
});

export default router;
