import { Link, NavLink } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { favorites } = useFavorites();
  const { logueado, usuario, cerrarSesion } = useAuth();

  const link = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-sm transition-colors ${
      isActive
        ? "bg-red-500/20 text-red-400"
        : "text-gray-300 hover:text-white hover:bg-gray-700/60"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur border-b border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-2 sm:gap-4">
        <Link
          to="/"
          className="text-xl font-bold text-red-500 mr-2 flex items-center gap-2"
        >
          <span>🎬</span> Movies
        </Link>

        <NavLink to="/buscar" className={link}>
          Buscar
        </NavLink>
        <NavLink to="/favoritos" className={link}>
          Favoritos
          <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
            {favorites.length}
          </span>
        </NavLink>

        <div className="ml-auto flex items-center gap-3">
          {logueado ? (
            <>
              <span className="hidden sm:flex items-center gap-2 text-sm text-gray-300">
                <span className="w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center font-bold uppercase">
                  {usuario?.charAt(0)}
                </span>
                {usuario}
              </span>
              <button
                onClick={cerrarSesion}
                className="px-3 py-1.5 rounded-full text-sm border border-gray-600 hover:border-red-400 hover:text-red-400 cursor-pointer"
              >
                Salir
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="px-4 py-1.5 rounded-full text-sm bg-red-500 hover:bg-red-600 text-white"
            >
              Iniciar sesión
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;