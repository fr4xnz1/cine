import { useEffect, useState } from "react";

function Splash() {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSaliendo(true), 2000);
    const t2 = setTimeout(() => setVisible(false), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gray-900 transition-opacity duration-500 ${
        saliendo ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="anim-splash text-center">
        <div className="text-6xl">🎬</div>
        <h1 className="text-4xl md:text-6xl font-bold text-red-500 mt-3 tracking-wide">
          CineXD
        </h1>
        <p className="text-gray-400 mt-2">Tu cartelera, en un solo lugar</p>
      </div>

      <div className="mt-8 w-48 h-1 bg-gray-700 rounded-full overflow-hidden">
        <div className="anim-bar h-full bg-red-500 rounded-full" />
      </div>
    </div>
  );
}

export default Splash;