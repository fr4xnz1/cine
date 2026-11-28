import { useEffect, useState } from "react";
import { getPopular, getGenres, getByGenre } from "../services/tmdb";
import MovieCard from "../components/MovieCard";

function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getPopular()
      .then((res) => setMovies(res.data.results))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

    useEffect(() => {
    getGenres()
      .then((res) => setGenres(res.data.genres))
      .catch(() => {});
  }, []);

    const handleGenre = (id) => {
    setSelectedGenre(id);
    setPage(1);
    getByGenre(id)
      .then((res) => setMovies(res.data.results))
      .catch(() => setError(true));
  };

    const handleAll = () => {
    setSelectedGenre(null);
    setPage(1);
    getPopular()
      .then((res) => setMovies(res.data.results))
      .catch(() => setError(true));
  };

  const handleLoadMore = () => {
  const next = page + 1;
  const request =
    selectedGenre === null ? getPopular(next) : getByGenre(selectedGenre, next);
  request
    .then((res) => {
      setMovies((prev) => [...prev, ...res.data.results]);
      setPage(next);
    })
    .catch(() => setError(true));
};

  if (loading) return <p>Cargando películas...</p>;
  if (error) return <p>Error al cargar las películas</p>;

  return (
    <div>
      <h1 className="text-2xl mb-4">{selectedGenre === null ? "Películas populares" : genres.find((g) => g.id === selectedGenre)?.name}</h1>
            <div className="flex flex-wrap gap-2 mb-4">
                      <button
          onClick={handleAll}
          className={`px-3 py-1 rounded-full text-sm ${selectedGenre === null ? "bg-red-600" : "bg-slate-700 hover:bg-slate-600"}`}
        >
          Todas
        </button>
        {genres.map((g) => (
          <button
            key={g.id}
            onClick={() => handleGenre(g.id)}
            className={`px-3 py-1 rounded-full text-sm ${selectedGenre === g.id ? "bg-red-600" : "bg-slate-700 hover:bg-slate-600"}`}
          >
            {g.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {movies.map((m) => (
          <MovieCard key={m.id} movie={m} />
        ))}
      </div>
            <div className="flex justify-center mt-6">
        <button
          onClick={handleLoadMore}
          className="px-6 py-2 rounded-full bg-red-600 hover:bg-red-500 font-semibold"
        >
          Cargar más
        </button>
      </div>
    </div>
  );
}

export default Home;