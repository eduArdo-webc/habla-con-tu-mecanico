/** Avance por tramos: dice cuántos van llenos, de izquierda a derecha. */
export function Tramos({
  total,
  llenos,
  valor,
  etiqueta,
}: {
  total: number;
  llenos: number;
  /** Porcentaje de 0 a 100 para lectores de pantalla. */
  valor: number;
  etiqueta: string;
}) {
  return (
    <div
      className="flex gap-[5px]"
      role="progressbar"
      aria-valuenow={valor}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={etiqueta}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-3.5 min-w-0 flex-1 rounded-tramo border-2 border-principal transition-colors duration-300 first:rounded-l-etiqueta last:rounded-r-etiqueta ${
            i < llenos ? "bg-principal" : "bg-superficie"
          }`}
        />
      ))}
    </div>
  );
}
