import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPopular } from "../services/tmdb";
import FavoriteButton from "./FavoriteButton";

const BACKDROP = "https://image.tmdb.org/t/p/w1280";

function Hero() {
  const [movies, setMovies] = useState([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPopular(1)
      .then((res) => {
        setMovies(res.data.results.filter((m) => m.backdrop_path).slice(0, 6));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total = movies.length;
  const next = () => setIndex((i) => (i + 1) % total);
  const prev = () => setIndex((i) => (i - 1 + total) % total);

  // Avanza solo cada 8 segundos, y se detiene mientras el mouse está encima
  useEffect(() => {
    if (total < 2 || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % total), 8000);
    return () => clearInterval(t);
  }, [total, paused]);

  if (loading) {
    return <div className="h-64 md:h-96 rounded-2xl bg-gray-800 animate-pulse mb-8" />;
  }
  if (total === 0) return null;

  const movie = movies[index];
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";

  return (
    <section
      className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8 bg-gray-800"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <img
        key={movie.id}
        src={BACKDROP + movie.backdrop_path}
        alt=""
        className="anim-kenburns absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(17,24,39,0.95) 0%, rgba(17,24,39,0.7) 40%, rgba(17,24,39,0.1) 100%)",
        }}
      />

      <div
        key={"info-" + movie.id}
        className="anim-fade-up relative h-full flex flex-col justify-end md:justify-center py-6 px-14 md:px-20 max-w-3xl"
      >
        <span className="text-red-400 text-sm font-semibold uppercase tracking-wider">
          En tendencia
        </span>

        <h1 className="text-3xl md:text-5xl font-bold mt-1 flex items-center gap-3 flex-wrap">
          {movie.title} <FavoriteButton movie={movie} />
        </h1>

        <p className="text-gray-300 text-sm mt-2">
          {year}
          {movie.vote_average ? ` · ⭐ ${movie.vote_average.toFixed(1)}` : ""}
        </p>

        <p className="hidden md:block text-gray-200 mt-3 line-clamp-3">
          {movie.overview}
        </p>

        <Link
          to={`/pelicula/${movie.id}`}
          className="mt-4 self-start bg-red-500 hover:bg-red-600 px-5 py-2 rounded-full font-semibold"
        >
          Ver detalle
        </Link>
      </div>

      {total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Película anterior"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-3xl leading-none flex items-center justify-center cursor-pointer"
          >
            ‹
          </button>
          <button
            onClick={next}
            aria-label="Película siguiente"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-3xl leading-none flex items-center justify-center cursor-pointer"
          >
            ›
          </button>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-2">
            {movies.map((m, i) => (
              <button
                key={m.id}
                onClick={() => setIndex(i)}
                aria-label={`Ir a la película ${i + 1}`}
                className={`w-2.5 h-2.5 rounded-full cursor-pointer ${
                  i === index ? "bg-red-500" : "bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default Hero;