import axios from 'axios';
import express from 'express';

const router = express.Router();

function pickBestSense(candidates) {
  if (!candidates.length) {
    return { definition: '', example: '' };
  }

  const commonHints = ['food', 'eat', 'meal', 'kitchen', 'prepare'];
  const nicheHints = ['military', 'army', 'navy', 'naval', 'ship', 'squadron'];

  const scored = candidates.map((candidate) => {
    const text = `${candidate.partOfSpeech} ${candidate.definition}`.toLowerCase();
    let score = 0;

    if (candidate.partOfSpeech === 'verb') score += 3;
    if (candidate.partOfSpeech === 'noun') score += 2;

    for (const hint of commonHints) {
      if (text.includes(hint)) score += 2;
    }

    for (const hint of nicheHints) {
      if (text.includes(hint)) score -= 3;
    }

    return { ...candidate, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.definition.length - b.definition.length;
  });

  return scored[0];
}

function pickBestDefinition(item) {
  const candidates = (item.meanings || []).flatMap((meaning) => {
    return (meaning.definitions || []).map((definition) => ({
      partOfSpeech: meaning.partOfSpeech || '',
      definition: definition.definition || '',
      example: definition.example || '',
    }));
  });

  return pickBestSense(candidates);
}

function pickBestOxfordDefinition(payload) {
  const candidates = (payload.results || []).flatMap((result) => {
    return (result.lexicalEntries || []).flatMap((lexicalEntry) => {
      const partOfSpeech = lexicalEntry.lexicalCategory?.text || '';

      return (lexicalEntry.entries || []).flatMap((entry) => {
        return (entry.senses || []).map((sense) => ({
          partOfSpeech,
          definition: sense.definitions?.[0] || sense.shortDefinitions?.[0] || '',
          example: sense.examples?.[0]?.text || '',
        }));
      });
    });
  });

  return pickBestSense(candidates);
}

function pickOxfordPhonetic(payload) {
  for (const result of payload.results || []) {
    for (const lexicalEntry of result.lexicalEntries || []) {
      const fromLexical = lexicalEntry.pronunciations?.[0]?.phoneticSpelling;
      if (fromLexical) return fromLexical;

      for (const entry of lexicalEntry.entries || []) {
        const fromEntry = entry.pronunciations?.[0]?.phoneticSpelling;
        if (fromEntry) return fromEntry;
      }
    }
  }

  return '';
}

async function lookupWithOxford(term) {
  const appId = process.env.OXFORD_APP_ID;
  const appKey = process.env.OXFORD_APP_KEY;

  if (!appId || !appKey) {
    return null;
  }

  const baseUrl =
    process.env.OXFORD_BASE_URL || 'https://od-api-sandbox.oxforddictionaries.com/api/v2';
  const endpoint = `${baseUrl}/entries/en-gb/${encodeURIComponent(term.toLowerCase())}`;

  try {
    const response = await axios.get(endpoint, {
      headers: {
        app_id: appId,
        app_key: appKey,
      },
      params: {
        fields: 'definitions,examples,pronunciations',
        strictMatch: false,
      },
    });

    const payload = response.data;
    const selectedMeaning = pickBestOxfordDefinition(payload);

    if (!selectedMeaning.definition) {
      return null;
    }

    return {
      term: payload.word || term,
      phonetic: pickOxfordPhonetic(payload),
      meaningEn: selectedMeaning.definition,
      exampleEn: selectedMeaning.example,
      audio: '',
      source: 'oxford',
    };
  } catch {
    return null;
  }
}

async function lookupWithFreeDictionary(term) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(term)}`;
  const response = await axios.get(url);
  const item = response.data?.[0];

  if (!item) {
    return null;
  }

  const selectedMeaning = pickBestDefinition(item);

  return {
    term: item.word || term,
    phonetic: item.phonetic || item.phonetics?.[0]?.text || '',
    meaningEn: selectedMeaning.definition || '',
    exampleEn: selectedMeaning.example || '',
    audio:
      item.phonetics?.find((p) => p.audio)?.audio ||
      item.phonetics?.[0]?.audio ||
      '',
    source: 'dictionaryapi',
  };
}

async function translateToVietnamese(text) {
  if (!text?.trim()) {
    return '';
  }

  try {
    const response = await axios.get('https://translate.googleapis.com/translate_a/single', {
      params: {
        client: 'gtx',
        sl: 'en',
        tl: 'vi',
        dt: 't',
        q: text,
      },
    });

    const segments = response.data?.[0];
    if (!Array.isArray(segments)) {
      return '';
    }

    return segments
      .map((part) => part?.[0] || '')
      .join('')
      .trim();
  } catch {
    return '';
  }
}

function normalizeText(value) {
  return (value || '').trim().toLowerCase();
}

function isUsefulVietnameseTerm(term, original) {
  const vi = normalizeText(term);
  const en = normalizeText(original);

  if (!vi || vi === en) {
    return false;
  }

  if (vi.length > 60) {
    return false;
  }

  if (vi.includes('chiếc') && vi.includes('hạt nhân')) {
    return false;
  }

  return true;
}

router.get('/:term', async (req, res) => {
  const term = req.params.term?.trim();

  if (!term) {
    return res.status(400).json({ message: 'Term is required.' });
  }

  try {
    const normalizedTerm = term.toLowerCase();
    const oxfordResult = await lookupWithOxford(normalizedTerm);
    const dictionaryResult = oxfordResult || (await lookupWithFreeDictionary(normalizedTerm));

    if (!dictionaryResult || !dictionaryResult.meaningEn) {
      return res.status(404).json({ message: 'Word not found.' });
    }

    const meaningEn = dictionaryResult.meaningEn;
    const exampleEn = dictionaryResult.exampleEn;
    const [termVi, meaningViRaw, exampleVi] = await Promise.all([
      translateToVietnamese(dictionaryResult.term),
      translateToVietnamese(meaningEn),
      translateToVietnamese(exampleEn),
    ]);

    const meaningVi = isUsefulVietnameseTerm(termVi, dictionaryResult.term)
      ? termVi
      : meaningViRaw;

    return res.json({
      term: dictionaryResult.term,
      phonetic: dictionaryResult.phonetic,
      meaning: meaningVi || meaningEn,
      meaningEn,
      meaningVi,
      example: exampleVi || exampleEn,
      exampleEn,
      exampleVi,
      audio: dictionaryResult.audio,
      source: dictionaryResult.source,
    });
  } catch (error) {
    const status = error.response?.status || 500;
    return res.status(status).json({ message: 'Dictionary lookup failed.' });
  }
});

export default router;
