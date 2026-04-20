import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchFavorites() {
    setLoading(true);
    try {
      const response = await api.get('/words', {
        params: {
          favorite: true,
        },
      });
      setFavorites(response.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFavorites();
  }, []);

  async function removeFavorite(item) {
    await api.patch(`/words/${item._id}/favorite`, {
      isFavorite: false,
    });
    await fetchFavorites();
  }

  return (
    <div className="card border-0 shadow-sm page-enter">
      <div className="card-body">
        <h1 className="h4 mb-3">Tu vung yeu thich</h1>
        {loading ? <p className="text-muted">Dang tai...</p> : null}

        {!loading && !favorites.length ? (
          <div className="alert alert-light border">Chua co tu yeu thich nao.</div>
        ) : null}

        {favorites.map((item) => (
          <article key={item._id} className="vocab-item border rounded p-3 mb-2 bg-white">
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div>
                <h2 className="h5 mb-1">{item.term}</h2>
                <p className="mb-1">{item.meaning}</p>
                {item.example ? <p className="small text-muted mb-0">Vi du: {item.example}</p> : null}
              </div>
              <button className="btn btn-sm btn-outline-warning" onClick={() => removeFavorite(item)}>
                Bo yeu thich
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
