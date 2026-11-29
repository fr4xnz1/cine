import { useEffect, useState } from "react";
import { getPopular, getGenres, getByGenre } from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import Hero from "../components/Hero";

const fetchMovies = (genreId, page) =>
  genreId ? getByGenre(genreId, page) : getPopular(page);

function Home() {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // 1) Cargar la lista de géneros una sola vez
  useEffect(() => {
    getGenres()
      .then((res) => setGenres(res.data.genres))
      .catch(() => {});
  }, []);

  // 2) Cargar películas cada vez que cambia el género
  useEffect(() => {
    setLoading(true);
    setError(false);
    setPage(1);
    fetchMovies(selectedGenre, 1)
      .then((res) => {
        setMovies(res.data.results);
        setTotalPages(res.data.total_pages);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [selectedGenre]);

  const handleAll = () => setSelectedGenre(null);
  const handleGenre = (id) => setSelectedGenre(id);

  // 3) Cargar la página siguiente sin repetir películas
  const handleLoadMore = () => {
    const next = page + 1;
    fetchMovies(selectedGenre, next)
      .then((res) => {
        setMovies((prev) => {
          const ids = new Set(prev.map((m) => m.id));
          return [...prev, ...res.data.results.filter((m) => !ids.has(m.id))];
        });
        setPage(next);
      })
      .catch(() => setError(true));
  };

  return (
    <div>
      <Hero />

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Barra lateral de géneros */}
        <aside className="lg:w-56 shrink-0">
          <div className="lg:sticky lg:top-20">
            <h2 className="hidden lg:block text-xs uppercase tracking-wider text-gray-400 mb-3 px-3">
              Géneros
            </h2>

            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto lg:max-h-[calc(100vh-9rem)] pb-2 scroll-thin">
              <button
                onClick={handleAll}
                className={`shrink-0 whitespace-nowrap px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                  selectedGenre === null
                    ? "bg-red-600 text-white"
                    : "bg-slate-800 hover:bg-slate-700 text-gray-300"
                }`}
              >
                Todas
              </button>

              {genres.map((g) => (
                <button
                  key={g.id}
                  onClick={() => handleGenre(g.id)}
                  className={`shrink-0 whitespace-nowrap px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                    selectedGenre === g.id
                      ? "bg-red-600 text-white"
                      : "bg-slate-800 hover:bg-slate-700 text-gray-300"
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Películas */}
        <section className="flex-1 min-w-0">
          <h1 className="text-2xl mb-4">
            {selectedGenre === null
              ? "Películas populares"
              : genres.find((g) => g.id === selectedGenre)?.name}
          </h1>

          {loading ? (
            <p>Cargando películas...</p>
          ) : error ? (
            <p>Error al cargar las películas</p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {movies.map((m) => (
                  <MovieCard key={m.id} movie={m} />
                ))}
              </div>

              {page < totalPages && (
                <div className="flex justify-center mt-6">
                  <button
                    onClick={handleLoadMore}
                    className="px-6 py-2 rounded-full bg-red-600 hover:bg-red-500 font-semibold"
                  >
                    Cargar más
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Home;