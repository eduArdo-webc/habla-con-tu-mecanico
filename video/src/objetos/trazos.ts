import { BufferGeometry, Float32BufferAttribute, ShapeGeometry, Vector2 } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { unir } from "../frenos/formas.ts";

/** Parte de un dibujo plano en un cuadro de 100 × 100. Con `grueso` es una línea; sin él va relleno. */
export type Trazo = { d: string; grueso?: number };

const lector = new SVGLoader();

/** Deja todos los triángulos mirando hacia +Z, vengan en el orden que vengan. */
const alFrente = (geometria: BufferGeometry) => {
  const suelta = geometria.index ? geometria.toNonIndexed() : geometria;
  const p = suelta.getAttribute("position");
  const posiciones: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [i, i + 1, i + 2].map(
      (k) => new Vector2(p.getX(k) / 100 - 0.5, 0.5 - p.getY(k) / 100)
    );
    const area = b.clone().sub(a).cross(c.clone().sub(a));
    if (Math.abs(area) < 1e-9) continue;
    for (const { x, y } of area > 0 ? [a, b, c] : [a, c, b]) posiciones.push(x, y, 0);
  }
  const normales = posiciones.map((_, i) => (i % 3 === 2 ? 1 : 0));
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(posiciones, 3))
    .setAttribute("normal", new Float32BufferAttribute(normales, 3));
};

/** Convierte un dibujo en una calcomanía de 1 × 1, centrada en el origen y mirando hacia +Z. */
export const calcomania = (trazos: readonly Trazo[]) =>
  unir(
    ...trazos.flatMap(({ d, grueso }) => {
      const { paths } = lector.parse(
        `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`
      );
      if (!grueso) {
        return paths.flatMap((path) =>
          SVGLoader.createShapes(path).map((forma) => alFrente(new ShapeGeometry(forma, 24)))
        );
      }
      const estilo = SVGLoader.getStrokeStyle(grueso, "#000", "round", "round", 4);
      return paths
        .flatMap((path) => path.subPaths)
        .map((linea) => alFrente(SVGLoader.pointsToStroke(linea.getPoints(24), estilo, 12, 0.001)));
    })
  );
