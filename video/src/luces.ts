import { DirectionalLight, HemisphereLight, Object3D, OrthographicCamera, Vector3 } from "three";
import { haciaCamara, mirar, VISTA_FRENO } from "./camara.ts";

/**
 * Luces de estudio. Cada cuadro se dibuja varias veces moviendo un poco las luces y
 * se promedia (ver revelado.ts): así las sombras salen suaves, sin grano ni escalones.
 */
const APERTURA = 0.15; // qué tan suave es la orilla de la sombra

/** Zona que recibe sombras: mientras más chica, más nítidas. */
export type Sombra = { centro: readonly [number, number, number]; radio: number };
export const SOMBRA_FRENO: Sombra = { centro: [0.35, -0.7, 0.1], radio: 3.2 };

// La luz se queda fija en la escena aunque la cámara se mueva
const { matrixWorld } = mirar(VISTA_FRENO);
const PRINCIPAL = new Vector3()
  .addScaledVector(new Vector3().setFromMatrixColumn(matrixWorld, 0), 0.38)
  .addScaledVector(new Vector3().setFromMatrixColumn(matrixWorld, 1), 0.8)
  .addScaledVector(haciaCamara(VISTA_FRENO), 1)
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
  luz.shadow.camera = new OrthographicCamera();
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
export const acomodarLuces = (i: number, total: number, { centro, radio }: Sombra) => {
  const colocar = (luz: DirectionalLight, hacia: Vector3) => {
    const lente = luz.shadow.camera;
    luz.target.position.set(...centro);
    luz.position.copy(luz.target.position).addScaledVector(hacia.normalize(), radio * 3);
    [lente.left, lente.right, lente.top, lente.bottom] = [-radio, radio, radio, -radio];
    [lente.near, lente.far] = [radio, radio * 5.5];
    lente.updateProjectionMatrix();
    luz.shadow.normalBias = 0.0025 * radio;
    luz.shadow.bias = -0.0004;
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
