import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMovie, getCredits, getVideos } from "../services/tmdb";
import FavoriteButton from "../components/FavoriteButton";
import type { MovieDetails, CastMember, Video } from "../types/movie";

const POSTER = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const PROFILE = "https://image.tmdb.org/t/p/w185";

function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [trailer, setTrailer] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(false);
    setCast([]);
    setTrailer(null);
    window.scrollTo(0, 0);

    getMovie(id)
      .then((res) => setMovie(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));

    // El reparto y el tráiler son extras: si fallan, la página sigue funcionando
    getCredits(id)
      .then((res) => setCast(res.data.cast.slice(0, 9)))
      .catch(() => {});

    getVideos(id)
      .then((res) => {
        const t = res.data.results.find(
          (v) => v.site === "YouTube" && v.type === "Trailer"
        );
        setTrailer(t || null);
      })
      .catch(() => {});
  }, [id]);

  if (loading) return <p>Cargando...</p>;
  if (error || !movie) return <p>No se pudo cargar la película.</p>;

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/" className="text-red-400 hover:underline">
        ← Volver
      </Link>

      {/* Cabecera con fondo */}
      <section className="relative mt-4 rounded-2xl overflow-hidden bg-gray-800">
        {movie.backdrop_path && (
           <img
           src={BACKDROP + movie.backdrop_path}
           alt=""
           className="absolute inset-0 w-full h-full object-cover opacity-40"
           />
           )}
           <div className="absolute inset-0 bg-gray-900/70" />
           
           <div className="relative flex flex-col md:flex-row gap-8 p-6 md:p-10">
          {movie.poster_path ? (
            <img
              src={POSTER + movie.poster_path}
              alt={movie.title}
              className="w-48 md:w-72 rounded-xl shadow-2xl self-center md:self-start shrink-0"
            />
          ) : (
            <div className="w-48 md:w-72 aspect-[2/3] bg-gray-700 rounded-xl flex items-center justify-center text-gray-400 self-center md:self-start shrink-0">
              Sin póster
            </div>
          )}

          <div className="flex-1">
            <h1 className="text-3xl md:text-5xl font-bold flex items-center gap-3 flex-wrap">
              {movie.title} <FavoriteButton movie={movie} />
            </h1>

            {movie.tagline && (
              <p className="italic text-gray-300 mt-2">{movie.tagline}</p>
            )}

            <p className="text-gray-300 mt-3">
              {year}
              {movie.runtime ? ` · ${movie.runtime} min` : ""} · ⭐{" "}
              {movie.vote_average ? movie.vote_average.toFixed(1) : "—"}
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              {movie.genres?.map((g) => (
                <span
                  key={g.id}
                  className="bg-gray-800/80 px-3 py-1 rounded-full text-sm"
                >
                  {g.name}
                </span>
              ))}
            </div>

            <h2 className="text-xl font-bold mt-6 mb-2">Sinopsis</h2>
            <p className="text-lg text-gray-200 max-w-3xl">
              {movie.overview || "Sin sinopsis disponible."}
            </p>
          </div>
        </div>
      </section>

      {/* Tráiler y reparto */}
      <div className="grid lg:grid-cols-3 gap-8 mt-8">
        <section className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-3">Tráiler</h2>
          {trailer ? (
            <iframe
              className="w-full aspect-video rounded-xl"
              src={`https://www.youtube.com/embed/${trailer.key}`}
              title="Tráiler"
              allowFullScreen
            />
          ) : (
            <p className="text-gray-400">No hay tráiler disponible.</p>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">Reparto</h2>
          {cast.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {cast.map((a) => (
                <div key={a.id} className="text-center">
                  {a.profile_path ? (
                    <img
                      src={PROFILE + a.profile_path}
                      alt={a.name}
                      className="w-full aspect-[3/4] object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full aspect-[3/4] bg-gray-700 rounded-lg" />
                  )}
                  <p className="text-xs mt-1">{a.name}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">Sin información del reparto.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default MovieDetail;