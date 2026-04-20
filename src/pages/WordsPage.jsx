import { useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';

export default function WordsPage() {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ term: '', meaning: '', example: '', phonetic: '' });
  const [error, setError] = useState('');

  const totalFavorites = useMemo(
    () => words.filter((item) => item.isFavorite).length,
    [words],
  );

  async function fetchWords(nextQuery = query) {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/words', {
        params: {
          q: nextQuery.trim(),
        },
      });
      setWords(response.data);
    } catch (err) {
      if (!err.response) {
        setError('Khong ket noi duoc backend. Hay chay server va MongoDB.');
      } else {
        setError(err.response?.data?.message || 'Khong tai duoc danh sach tu vung.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWords('');
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.term.trim() || !form.meaning.trim()) {
      setError('Can nhap word va meaning.');
      return;
    }

    try {
      await api.post('/words', {
        term: form.term,
        meaning: form.meaning,
        example: form.example,
        phonetic: form.phonetic,
      });

      setForm({ term: '', meaning: '', example: '', phonetic: '' });
      await fetchWords();
    } catch {
      setError('Khong them duoc tu vung.');
    }
  }

  async function handleLookup() {
    const term = form.term.trim();
    if (!term) {
      setError('Nhap tu o o Word roi bam Tra API. O Tim chi de loc danh sach da luu.');
      return;
    }

    try {
      const response = await api.get(`/dictionary/${encodeURIComponent(term)}`);
      const data = response.data;
      setForm((prev) => ({
        ...prev,
        meaning: data.meaningVi || data.meaning || '',
        example: data.exampleEn || data.example || '',
        phonetic: data.phonetic || '',
      }));
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tra duoc nghia tu API.');
    }
  }

  async function handleFavorite(item) {
    try {
      await api.patch(`/words/${item._id}/favorite`, {
        isFavorite: !item.isFavorite,
      });
      await fetchWords();
    } catch {
      setError('Khong cap nhat duoc yeu thich.');
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/words/${id}`);
      await fetchWords();
    } catch {
      setError('Khong xoa duoc tu vung.');
    }
  }

  function speak(term) {
    if (!('speechSynthesis' in window)) {
      setError('Trinh duyet khong ho tro text-to-speech.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(term);
    utterance.lang = 'en-US';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="row g-4 page-enter">
      <div className="col-12 col-lg-5">
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <h2 className="h4">Them tu vung</h2>
            <p className="text-muted">Nhap tu o Word va bam Tra API de lay nghia tieng Viet.</p>

            <form onSubmit={handleSubmit} className="d-grid gap-2">
              <input
                className="form-control"
                placeholder="Word"
                value={form.term}
                onChange={(e) => setForm((prev) => ({ ...prev, term: e.target.value }))}
                required
              />
              <input
                className="form-control"
                placeholder="Meaning"
                value={form.meaning}
                onChange={(e) => setForm((prev) => ({ ...prev, meaning: e.target.value }))}
                required
              />
              <input
                className="form-control"
                placeholder="Example"
                value={form.example}
                onChange={(e) => setForm((prev) => ({ ...prev, example: e.target.value }))}
              />
              <input
                className="form-control"
                placeholder="Phonetic"
                value={form.phonetic}
                onChange={(e) => setForm((prev) => ({ ...prev, phonetic: e.target.value }))}
              />

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-primary w-50" onClick={handleLookup}>
                  Tra API
                </button>
                <button type="submit" className="btn btn-primary w-50">
                  Luu tu
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-7">
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 className="h4 m-0">Danh sach tu vung</h2>
              <span className="badge floating-pill">
                Tong: {words.length} | Yeu thich: {totalFavorites}
              </span>
            </div>

            <div className="input-group mb-3">
              <input
                className="form-control"
                placeholder="Tim trong danh sach da luu"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button className="btn btn-outline-secondary" onClick={() => fetchWords(query)}>
                Tim
              </button>
            </div>

            {error ? <div className="alert alert-danger py-2">{error}</div> : null}
            {loading ? <p className="text-muted">Dang tai...</p> : null}

            <div className="vocab-list">
              {words.map((item) => (
                <article key={item._id} className="vocab-item border rounded p-3 mb-2 bg-white">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h3 className="h5 mb-1">{item.term}</h3>
                      {item.phonetic ? <div className="text-muted small">{item.phonetic}</div> : null}
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        className={`btn btn-sm ${item.isFavorite ? 'btn-warning' : 'btn-outline-warning'}`}
                        onClick={() => handleFavorite(item)}
                      >
                        ♥
                      </button>
                      <button className="btn btn-sm btn-outline-info" onClick={() => speak(item.term)}>
                        🔊
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item._id)}>
                        Xoa
                      </button>
                    </div>
                  </div>
                  <p className="mb-1 mt-2">{item.meaning}</p>
                  {item.example ? <p className="small text-muted mb-0">Vi du: {item.example}</p> : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
