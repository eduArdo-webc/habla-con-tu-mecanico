import { DirectionalLight, HemisphereLight, Object3D, OrthographicCamera, Vector3 } from "three";
import { camara, HACIA_CAMARA } from "./camara.ts";

/**
 * Luces de estudio. Cada cuadro se dibuja varias veces moviendo un poco las luces y
 * se promedia (ver revelado.ts): así las sombras salen suaves, sin grano ni escalones.
 */
const CENTRO = new Vector3(0.35, -0.7, 0.1);
const DISTANCIA = 9;
const APERTURA = 0.15; // qué tan suave es la orilla de la sombra

const derecha = new Vector3().setFromMatrixColumn(camara.matrixWorld, 0);
const arriba = new Vector3().setFromMatrixColumn(camara.matrixWorld, 1);
const PRINCIPAL = new Vector3()
  .addScaledVector(derecha, 0.38)
  .addScaledVector(arriba, 0.8)
  .addScaledVector(HACIA_CAMARA, 1)
  .normalize();
const LADO = new Vector3(0, 1, 0).cross(PRINCIPAL).normalize();
const FRENTE = PRINCIPAL.clone().cross(LADO);

// Reparto: juntas dan justo 1 sobre el piso, para que el fondo sea exactamente el color de la paleta.
const AMBIENTE = 0.13;
const CIELO = 0.24;
const RELLENO = 0.2; // luz suave y sin sombra desde el lado de la llanta
const HACIA_RELLENO = new Vector3(1, 0.35, 0.5).normalize();
const LUZ = (1 - AMBIENTE - CIELO - RELLENO * HACIA_RELLENO.y) / PRINCIPAL.y;

const crearLuz = (parte: number) => {
  const luz = new DirectionalLight("#FFFFFF", parte * Math.PI);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  luz.shadow.camera = new OrthographicCamera(-3.2, 3.2, 3.2, -3.2, 3, 16);
  luz.shadow.normalBias = 0.008;
  luz.shadow.bias = -0.0004;
  luz.shadow.radius = 1;
  return luz;
};

const principales = [crearLuz(LUZ / 2), crearLuz(LUZ / 2)];
const cielo = [crearLuz(CIELO / 2), crearLuz(CIELO / 2)];

const relleno = new DirectionalLight("#FFFFFF", RELLENO * Math.PI);
relleno.position.copy(HACIA_RELLENO);

export const luces = new Object3D().add(
  new HemisphereLight("#FFFFFF", "#BFA8D6", AMBIENTE * Math.PI),
  relleno,
  ...[...principales, ...cielo].flatMap((luz) => [luz, luz.target])
);

const AUREO = Math.PI * (3 - Math.sqrt(5)); // reparte puntos parejos en un círculo

/** Pone las luces en el lugar que les toca en la pasada `i` de `total`. */
export const acomodarLuces = (i: number, total: number) => {
  const colocar = (luz: DirectionalLight, hacia: Vector3) => {
    luz.target.position.copy(CENTRO);
    luz.position.copy(CENTRO).addScaledVector(hacia.normalize(), DISTANCIA);
  };
  principales.forEach((luz, k) => {
    const n = i * 2 + k;
    const r = APERTURA * Math.sqrt((n + 0.5) / (total * 2));
    colocar(
      luz,
      PRINCIPAL.clone()
        .addScaledVector(LADO, r * Math.cos(n * AUREO))
        .addScaledVector(FRENTE, r * Math.sin(n * AUREO))
    );
  });
  cielo.forEach((luz, k) => {
    const n = i * 2 + k;
    const r = 0.94 * Math.sqrt((n + 0.5) / (total * 2));
    const y = Math.sqrt(1 - r * r);
    colocar(luz, new Vector3(r * Math.cos(n * AUREO), y, r * Math.sin(n * AUREO)));
    luz.intensity = ((CIELO / 2) * Math.PI) / y;
  });
};
