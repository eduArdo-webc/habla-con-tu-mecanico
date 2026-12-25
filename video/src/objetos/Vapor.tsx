import { SphereGeometry } from "three";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";
import { Fundido } from "../Toma.tsx";

const bola = new SphereGeometry(1, 32, 20);

type Nube = { sale: readonly [x: number, y: number, z: number]; lado: number; turno: number };

/** Bolitas pegadas a la principal, para que parezca nube: lugar y tamaño. */
const VOLUTAS = [
  [0.95, 0.25, 0.7],
  [-0.85, -0.05, 0.62],
  [0.25, 0.75, 0.72],
] as const;

const VIDA = 2.6; // segundos que dura cada nubecita

/** Vapor: nubecitas que nacen, suben, crecen y se desvanecen. `s` es el segundo; `cuanto`, de 0 a 1. */
export const Vapor: React.FC<{
  s: number;
  nubes: readonly Nube[];
  cuanto?: number;
  alto?: number;
}> = ({ s, nubes, cuanto = 1, alto = 1.3 }) => (
  <>
    {nubes.map(({ sale: [x, y, z], lado, turno }, i) => {
      const k = (((s / VIDA + turno) % 1) + 1) % 1;
      const visible = Math.min(1, k * 5) * (1 - Math.max(0, (k - 0.45) / 0.55)) * cuanto;
      const radio = 0.06 + 0.15 * Math.sqrt(k);
      return (
        <Fundido key={i} cuanto={visible * 0.92}>
          <group
            position={[
              x + lado * (0.25 * Math.sqrt(k) + 0.05 * Math.sin(k * 5 + i)),
              y + alto * k,
              z,
            ]}
          >
            <Pieza geometry={bola} color={COLOR.blanco} scale={radio} castShadow={false} />
            {VOLUTAS.map(([dx, dy, r]) => (
              <Pieza
                key={dx}
                geometry={bola}
                color={COLOR.blanco}
                scale={radio * r}
                position={[lado * radio * dx, radio * dy, 0.02]}
                castShadow={false}
              />
            ))}
          </group>
        </Fundido>
      );
    })}
  </>
);
