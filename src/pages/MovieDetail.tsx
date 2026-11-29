import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMovie, getCredits, getVideos } from "../services/tmdb";
import FavoriteButton from "../components/FavoriteButton";
import type { MovieDetails, CastMember, Video } from "../types/movie";

const POSTER = "https://image.tmdb.org/t/p/w342";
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
      .then((res) => setCast(res.data.cast.slice(0, 12)))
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

  return (
    <div className="relative -mx-6 -mt-6 min-h-screen overflow-hidden">
      {/* Fondo animado a toda la página */}
      {movie.backdrop_path && (
        <img
          src={BACKDROP + movie.backdrop_path}
          alt=""
          className="anim-kenburns absolute inset-0 w-full h-full object-cover"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(17,24,39,0.55) 0%, rgba(17,24,39,0.85) 55%, rgb(17,24,39) 100%)",
        }}
      />

      {/* Contenido en el centro */}
      <div className="anim-fade-up relative max-w-6xl mx-auto px-6 pt-6 pb-12">
        <Link to="/" className="text-red-400 hover:underline">
          ← Volver
        </Link>

        <div className="mt-3 flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl md:text-5xl font-bold">{movie.title}</h1>
          <FavoriteButton movie={movie} />
        </div>
        {movie.tagline && (
          <p className="italic text-gray-300 mt-1">{movie.tagline}</p>
        )}

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          {/* Izquierda: tráiler grande y reparto */}
          <div className="lg:col-span-2">
            {trailer ? (
              <iframe
                className="w-full aspect-video rounded-xl shadow-2xl"
                src={`https://www.youtube.com/embed/${trailer.key}`}
                title="Tráiler"
                allowFullScreen
              />
            ) : movie.backdrop_path ? (
              <img
                src={BACKDROP + movie.backdrop_path}
                alt={movie.title}
                className="w-full aspect-video object-cover rounded-xl shadow-2xl"
              />
            ) : (
              <div className="w-full aspect-video bg-gray-800 rounded-xl flex items-center justify-center text-gray-400">
                Sin tráiler disponible
              </div>
            )}

            {cast.length > 0 && (
              <>
                <h2 className="text-xl font-bold mt-6 mb-3">Reparto</h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {cast.map((a) => (
                    <div key={a.id} className="w-24 shrink-0 text-center">
                      {a.profile_path ? (
                        <img
                          src={PROFILE + a.profile_path}
                          alt={a.name}
                          className="w-24 h-32 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-24 h-32 bg-gray-700 rounded-lg" />
                      )}
                      <p className="text-xs mt-1">{a.name}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Derecha: panel de información */}
          <aside className="bg-gray-900/70 backdrop-blur rounded-xl p-5 self-start">
            <div className="flex gap-4">
              {movie.poster_path ? (
                <img
                  src={POSTER + movie.poster_path}
                  alt={movie.title}
                  className="w-28 rounded-lg shadow-lg self-start"
                />
              ) : (
                <div className="w-28 aspect-[2/3] bg-gray-700 rounded-lg" />
              )}

              <dl className="text-sm space-y-2">
                <div>
                  <dt className="text-gray-400 text-xs uppercase">Estreno</dt>
                  <dd>{movie.release_date || "—"}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 text-xs uppercase">Duración</dt>
                  <dd>{movie.runtime ? `${movie.runtime} min` : "—"}</dd>
                </div>
                <div>
                  <dt className="text-gray-400 text-xs uppercase">Nota</dt>
                  <dd>⭐ {movie.vote_average ? movie.vote_average.toFixed(1) : "—"}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {movie.genres?.map((g) => (
                <span key={g.id} className="bg-gray-800 px-3 py-1 rounded-full text-xs">
                  {g.name}
                </span>
              ))}
            </div>

            <h2 className="text-lg font-bold mt-5 mb-2">Sinopsis</h2>
            <p className="text-sm text-gray-200">
              {movie.overview || "Sin sinopsis disponible."}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default MovieDetail;