import { useMemo, type ReactNode } from "react";
import { MathUtils } from "three";
import { enPantalla, type Vista } from "../camara.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { avance } from "../guion.ts";
import { ACEITE, FRENO, TEMPERATURA } from "../objetos/dibujos.ts";
import { Ficha } from "../objetos/Ficha.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { entre, pasos } from "../objetos/tiempo.ts";
import type { Trazo } from "../objetos/trazos.ts";
import { Vapor } from "../objetos/Vapor.tsx";
import { Sello } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";
import { ESCENAS } from "./guion.ts";
import * as g from "./piezas.ts";

const grados = MathUtils.degToRad;

/** Encuadre de las escenas de aviso: la ficha atrás, en su escalón, y su pieza enfrente. */
const VISTA: Vista = {
  objetivo: [0, 1.35, 0],
  azimut: 70,
  elevacion: 20,
  distancia: 26,
  zoom: 1.79,
  dx: 0,
  dy: -120,
};
/** Se acerca muy despacio, para que la imagen no se quede quieta. */
const acercar = (s: number, desde: number): Vista => {
  const k = avance(s, [desde, desde + 6]);
  return { ...VISTA, azimut: VISTA.azimut + 3 * k, zoom: VISTA.zoom * (1 + 0.03 * k) };
};
const SOMBRA = { centro: [0, 1, 0], radio: 3.9 } as const;
const ESCALON = 0.62;

const Mesa: React.FC<{ dibujo: readonly Trazo[]; x: number; children: ReactNode }> = ({
  dibujo,
  x,
  children,
}) => (
  <>
    <Piso arriba={0} />
    <Base centro={[0, 0]} medida={[4.2, 3.1]} arriba={0} />
    <group position={[x, 0, -0.85]}>
      <Placa
        medida={[2.5, ESCALON]}
        radio={0.09}
        grueso={0.8}
        position={[0, ESCALON / 2, -0.62]}
        color={COLOR.bordeFuerte}
      />
      <group position-y={ESCALON - 0.01}>
        <Ficha dibujo={dibujo} foco="rojo" medida={2.3} />
      </group>
    </group>
    {children}
  </>
);

// ---- Temperatura ----

const LUGAR_DEPOSITO = [0.88, 0, 0.62] as const;
const ESCALA_DEPOSITO = 0.86;
const ALTURA_TAPON = g.DEPOSITO.alto + g.DEPOSITO.cuello;

const NUBES = [
  { sale: [0.6, ALTURA_TAPON, 0.3], lado: 1, turno: 0 },
  { sale: [-0.6, ALTURA_TAPON, 0.3], lado: -1, turno: 0.4 },
  { sale: [0.58, ALTURA_TAPON, 0.36], lado: 1, turno: 0.5 },
  { sale: [-0.56, ALTURA_TAPON, 0.36], lado: -1, turno: 0.86 },
] as const;

export const TomaTemperatura: Escena["Piezas"] = ({ s }) => {
  const deposito = useMemo(() => unir(...g.partesDeposito()), []);
  const tapon = useMemo(() => unir(...g.partesTapon()), []);
  return (
    <Toma vista={acercar(s, ESCENAS.temperatura)} sombra={SOMBRA}>
      <Mesa dibujo={TEMPERATURA} x={-0.72}>
        <group position={LUGAR_DEPOSITO} scale={ESCALA_DEPOSITO}>
          <Pieza geometry={deposito} color={COLOR.cal} aspereza={0.5} />
          <Pieza geometry={tapon} color={COLOR.principal} position-y={ALTURA_TAPON} />
          <Placa
            medida={[1.35, 0.3]}
            radio={0.15}
            color={COLOR.liquido}
            position={[0, 0.5, g.DEPOSITO.fondo / 2 + 0.004]}
          />
          <Vapor s={s} nubes={NUBES} />
        </group>
      </Mesa>
    </Toma>
  );
};

/** Tache sobre el tapón cerrado: no se abre. */
export const MarcasTemperatura: React.FC<{ s: number }> = ({ s }) => {
  const [x, y] = enPantalla(acercar(s, ESCENAS.temperatura), [
    LUGAR_DEPOSITO[0] + 0.3,
    (ALTURA_TAPON + 0.3) * ESCALA_DEPOSITO,
    LUGAR_DEPOSITO[2] + 0.5,
  ]);
  const aparece = avance(s, [24.4, 24.9]) * (1 - avance(s, [27.6, 28]));
  return <Sello tipo="peligro" centro={[x, y]} aparece={aparece} />;
};

// ---- Presión de aceite ----

/** Giro de la llave: de encendido a apagado. */
export const giroLlave = (s: number) => entre(grados(-55), 0, avance(s, [29.2, 30.4]));

export const TomaAceite: Escena["Piezas"] = ({ s }) => {
  const p = useMemo(
    () => ({
      chapa: unir(...g.partesChapa()),
      centro: g.geometriaCilindroChapa(),
      llave: unir(...g.partesLlave()),
      flecha: g.geometriaFlecha(1.08, grados(28), grados(76), 0.13),
    }),
    []
  );
  return (
    <Toma vista={acercar(s, ESCENAS.aceite)} sombra={SOMBRA}>
      <Mesa dibujo={ACEITE} x={-0.72}>
        <group position={[1.02, 0.98, 0.72]} rotation-y={grados(44)} scale={0.73}>
          <Placa
            medida={[2.3, 2.66]}
            radio={0.4}
            grueso={0.42}
            position-z={-0.42}
            color={COLOR.bordeFuerte}
          />
          <Pieza geometry={p.chapa} color={COLOR.cal} aspereza={0.5} />
          <Pieza geometry={p.flecha} color={COLOR.cal} position-z={0.006} />
          <group rotation-z={giroLlave(s)}>
            <Pieza geometry={p.centro} color={COLOR.campana} aspereza={0.5} />
            <Pieza geometry={p.llave} color={COLOR.principal} />
          </group>
        </group>
      </Mesa>
    </Toma>
  );
};

// ---- Freno de mano y líquido de frenos ----

/** Ángulo de la palanca: sube y se queda puesta. */
export const giroPalanca = (s: number) =>
  -grados(entre(g.PALANCA.abajo, g.PALANCA.arriba, avance(s, [32.4, 33.5])));

/** Altura del líquido dentro del vaso: baja de la marca de arriba hasta quedar debajo de la otra. */
export const nivel = (s: number) => pasos(s, 1.02, [[33.5, 35, 0.27]]);

export const TomaFrenoDeMano: Escena["Piezas"] = ({ s }) => {
  const p = useMemo(
    () => ({
      soporte: unir(...g.partesSoportePalanca()),
      brazo: unir(...g.partesBrazoPalanca()),
      puno: unir(...g.partesPuno()),
      boton: g.geometriaBoton(),
      vaso: unir(...g.partesVaso()),
      tapa: g.geometriaTapaVaso(),
      liquido: g.geometriaLiquido(),
    }),
    []
  );
  const { fondo } = g.VASO;
  return (
    <Toma vista={acercar(s, ESCENAS.freno)} sombra={SOMBRA}>
      <Mesa dibujo={FRENO} x={-0.55}>
        <group position={[0.02, 0, 1]} scale={0.8}>
          <Pieza geometry={p.soporte} color={COLOR.bordeFuerte} />
          <group position-y={g.PALANCA.eje} rotation-z={giroPalanca(s)}>
            <Pieza geometry={p.brazo} color={COLOR.campana} aspereza={0.5} />
            <Pieza geometry={p.puno} color={COLOR.principal} />
            <Pieza geometry={p.boton} color={COLOR.corte} />
          </group>
        </group>
        <group position={[1.2, 0, 0.42]}>
          <Pieza geometry={p.vaso} color={COLOR.cal} aspereza={0.5} />
          <Pieza geometry={p.tapa} color={COLOR.principal} />
          <group position-y={0.15} scale-y={nivel(s)}>
            <Pieza geometry={p.liquido} color={COLOR.liquido} />
          </group>
          {[1.16, 0.62].map((y) => (
            <Placa
              key={y}
              medida={[0.5, 0.08]}
              radio={0.035}
              grueso={0.04}
              color={COLOR.principalFuerte}
              position={[0.35, y, fondo / 2 - 0.03]}
            />
          ))}
        </group>
      </Mesa>
    </Toma>
  );
};
