import { useMemo } from "react";
import { MathUtils } from "three";
import { enPantalla, type Vista } from "../camara.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { avance } from "../guion.ts";
import { Amortiguador } from "../objetos/Amortiguador.tsx";
import { AMORTIGUADOR } from "../objetos/amortiguador.ts";
import { Calcomania } from "../objetos/Calcomania.tsx";
import { Celular } from "../objetos/Celular.tsx";
import * as d from "../objetos/dibujos.ts";
import { Barra, BloqueHoja, GRUESO_PAPEL } from "../objetos/Hoja.tsx";
import { acercar, Cuna, HACIA_LUZ, Mesa } from "../objetos/Mesa.tsx";
import { Palabra } from "../objetos/Palabra.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { entre } from "../objetos/tiempo.ts";
import { Etiqueta } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import * as g from "./guion.ts";
import * as p from "./piezas.ts";
import { Escrita, HOJA, Icono, LUGAR, VISTA_HOJA } from "./TomaHoja.tsx";

const grados = MathUtils.degToRad;

// ---- Dos piezas que salen juntas ----

export const VISTA_JUNTAS: Vista = {
  objetivo: [0, 1.8, 0],
  azimut: 70 - HACIA_LUZ,
  elevacion: 15,
  distancia: 32,
  zoom: 2.09,
  dx: -17,
  dy: -90,
};
const ESCALA = 1.24;
/** Lugar del ojo de abajo del amortiguador: sale derecho por el frente del hueco. */
export const lugarAmortiguador = (s: number) => {
  const k = g.salida(s);
  // Baja a la mesa cuando ya libró el hueco
  return [-0.72, entre(0.42, 0.1, avance(k, [0.65, 1])), entre(-0.5, 1.08, k)] as const;
};
export const LUGAR_HUECO = [-0.72, 0, -0.62] as const;
export const ESCALA_JUNTAS = ESCALA;

const vistaJuntas = (s: number) => acercar(VISTA_JUNTAS, s, g.ESCENAS.juntas);

export const TomaJuntas: Escena["Piezas"] = ({ s }) => {
  const hueco = useMemo(() => unir(...p.partesHueco()), []);
  return (
    <Toma vista={vistaJuntas(s)} sombra={{ centro: [0, 1.7, 0], radio: 3.7 }}>
      <Mesa>
        <Base centro={[0, 0.1]} medida={[4.2, 3.2]} arriba={0} />
        <group position={[...LUGAR_HUECO]}>
          <Pieza geometry={hueco} color={COLOR.bordeFuerte} />
        </group>
        <group position={[...lugarAmortiguador(s)]} rotation-z={Math.PI / 2} scale={ESCALA}>
          <Amortiguador />
        </group>
      </Mesa>
    </Toma>
  );
};

export const EtiquetasJuntas: React.FC<{ s: number }> = ({ s }) => {
  const [x, y, z] = lugarAmortiguador(s);
  const giro = grados(HACIA_LUZ);
  const en = (alto: number, lado: number) =>
    enPantalla(vistaJuntas(s), [
      (x + lado) * Math.cos(giro) + z * Math.sin(giro),
      y + alto * ESCALA,
      z * Math.cos(giro) - (x + lado) * Math.sin(giro),
    ]);
  const seVan = 1 - avance(s, [33.55, 33.9]);
  return (
    <>
      <Etiqueta
        texto="Su base"
        opacidad={g.entra(s, g.ETIQUETAS_JUNTAS[1], 0.4) * seVan}
        x={690}
        y={440}
        ancho={300}
        salida={[700, 484]}
        llegadas={[en(1.98, 0.34)]}
      />
      <Etiqueta
        texto="Amortiguador"
        opacidad={g.entra(s, g.ETIQUETAS_JUNTAS[0], 0.4) * seVan}
        x={594}
        y={886}
        ancho={436}
        salida={[604, 930]}
        llegadas={[en(0.5, 0.06)]}
      />
    </>
  );
};

// ---- Dos cobros que se vuelven uno ----

const COBRO = { ancho: HOJA, alto: 1.5, arriba: -0.05, abajo: 1.75 } as const;

const Cobro: React.FC<{ realce?: number }> = ({ realce = 0 }) => (
  <>
    <Icono dibujo={d.LLAVE} en={[-1.86, COBRO.alto / 2]} medida={0.68} />
    <Escrita texto="Mano de obra" en={[-1.4, COBRO.alto / 2 + 0.15]} alto={0.4} />
    <Barra
      en={[1.32 - 0.03 * realce, COBRO.alto / 2]}
      largo={0.78 + 0.06 * realce}
      alto={0.34 + 0.06 * realce}
      radio={0.1}
      color={COLOR.principal}
    />
  </>
);

export const TomaCobros: Escena["Piezas"] = ({ s }) => {
  const encimado = g.encimado(s);
  const alza = 0.2 * g.levantado(s);
  const escala = 1.42;
  // Al final los dos cobros ocupan el mismo lugar, un poco más abajo que el primero
  const baja = 0.75 * encimado;
  return (
    <Toma
      vista={{ ...VISTA_HOJA, azimut: 84 + 2 * avance(s, [33.7, 40.5]) }}
      sombra={{ centro: [0, 0, 0], radio: 4.6 }}
    >
      <Piso arriba={0} />
      <Base centro={[0, 0]} medida={[HOJA + 0.36, 6.64]} arriba={0} />
      <BloqueHoja tramo={[-3.14, -0.42]} ancho={HOJA} color={LUGAR}>
        <group
          position={[
            (-AMORTIGUADOR.largo / 2) * escala,
            AMORTIGUADOR.radio * escala,
            1.52, // su grueso lo hace verse más arriba
          ]}
          scale={escala}
        >
          <Amortiguador />
        </group>
      </BloqueHoja>
      <group position-y={alza}>
        <BloqueHoja
          tramo={[COBRO.arriba + baja, COBRO.arriba + baja + COBRO.alto]}
          ancho={COBRO.ancho}
        >
          <Cobro realce={g.unoSolo(s)} />
        </BloqueHoja>
      </group>
      {encimado < 1 ? (
        <BloqueHoja
          tramo={[
            entre(COBRO.abajo, COBRO.arriba + 0.75, encimado),
            entre(COBRO.abajo, COBRO.arriba + 0.75, encimado) + COBRO.alto,
          ]}
          ancho={COBRO.ancho}
        >
          <Cobro />
        </BloqueHoja>
      ) : null}
    </Toma>
  );
};

// ---- Lupa sobre "Varios" ----

const RENGLONES = [0.55, 1.6, 3.35, 5.1, 5.85] as const; // el de en medio dice "Varios"
const LARGO = 6.28;
const CENTRO_LUPA = [-0.72, 0.21] as const;
export const lugarLupa = (s: number) => {
  const k = g.lupa(s);
  return [
    entre(3.9, CENTRO_LUPA[0], k),
    GRUESO_PAPEL + 0.24,
    entre(2.7, CENTRO_LUPA[1], k),
  ] as const;
};

export const TomaVarios: Escena["Piezas"] = ({ s }) => {
  const [aro, vidrio] = useMemo(() => [unir(...p.partesLupa()), p.geometriaVidrio()], []);
  return (
    <Toma
      vista={{ ...VISTA_HOJA, azimut: 84 + 2 * avance(s, [39.7, 46.5]) }}
      sombra={{ centro: [0, 0, 0], radio: 4.6 }}
    >
      <Piso arriba={0} />
      <Base centro={[0, 0]} medida={[HOJA + 0.36, LARGO + 0.36]} arriba={0} />
      <BloqueHoja tramo={[-LARGO / 2, LARGO / 2]} ancho={HOJA}>
        {RENGLONES.map((z, i) =>
          i === 2 ? (
            <group key={z}>
              <Barra en={[-2.08, z]} largo={4.16} alto={1.1} radio={0.18} color={LUGAR} />
              <Escrita texto="Varios" en={[-1.82, z + 0.19]} alto={0.54} />
              <Barra
                encima
                en={[0.95, z]}
                largo={0.95}
                alto={0.36}
                radio={0.1}
                color={COLOR.principal}
              />
            </group>
          ) : (
            <group key={z}>
              <Barra
                en={[-1.9, z]}
                largo={[1.7, 2.1, 0, 2.3, 1.6][i]}
                alto={0.2}
                color={COLOR.corte}
              />
              <Barra en={[1.1, z]} largo={0.8} alto={0.2} color={COLOR.apagado} />
            </group>
          )
        )}
      </BloqueHoja>
      <group position={[...lugarLupa(s)]}>
        <Fundido cuanto={entre(0.3, 1, g.aumento(s))}>
          <Pieza geometry={vidrio} color={COLOR.blanco} aspereza={0.4} castShadow={false} />
        </Fundido>
        <Fundido cuanto={g.aumento(s)}>
          <group position-y={0.076}>
            <Escrita texto="Varios" en={[0, 0.3]} alto={0.86} ancla="centro" />
          </group>
        </Fundido>
        <group rotation-y={grados(-38)}>
          <Pieza geometry={aro} color={COLOR.principal} aspereza={0.5} />
        </group>
      </group>
    </Toma>
  );
};

// ---- Todo por escrito ----

export const VISTA_ESCRITO: Vista = {
  objetivo: [0, 1.8, 0],
  azimut: 76 - HACIA_LUZ,
  elevacion: 13,
  distancia: 32,
  zoom: 2.09,
  dx: -14,
  dy: -127,
};

const LISTA = [
  { dibujo: d.CARRO, texto: "Tu carro" },
  { dibujo: d.PIEZA, texto: "Piezas" },
  { dibujo: d.LLAVE, texto: "Mano de obra" },
  { dibujo: d.PORCENTAJE, texto: "IVA" },
  { dibujo: d.CALENDARIO, texto: "Entrega" },
  { dibujo: d.SELLADO, texto: "Garantía" },
];

export const TomaEscrito: Escena["Piezas"] = ({ s }) => (
  <Toma
    vista={acercar(VISTA_ESCRITO, s, g.ESCENAS.escrito, 6)}
    sombra={{ centro: [0, 1.7, 0], radio: 3.6 }}
  >
    <Mesa>
      <Base centro={[0, 0.1]} medida={[4.7, 2.5]} arriba={0} />
      <Cuna x={-0.86} z={-0.12} ancho={2.3} alto={0.34} />
      <group position={[-0.86, 2.04, -0.42]} rotation-x={grados(-7)}>
        <Placa medida={[3.1, 4]} radio={0.12} grueso={0.09} color={COLOR.cal} />
        <group position-z={0.094}>
          <Placa medida={[3.1, 0.34]} radio={0.1} color={COLOR.principal} position={[0, 1.83, 0]} />
          {LISTA.map(({ dibujo, texto }, i) => (
            <group key={texto} position-y={1.36 - i * 0.54}>
              {i ? (
                <Placa medida={[2.7, 0.03]} radio={0.01} color={COLOR.apagado} position-y={0.27} />
              ) : null}
              <Fundido cuanto={g.entra(s, g.RENGLONES[i])}>
                <Calcomania
                  dibujo={dibujo}
                  color={COLOR.principal}
                  position={[-1.12, 0, 0.004]}
                  scale={[0.45, 0.45, 1]}
                />
                <Palabra
                  texto={texto}
                  alto={0.33}
                  color={COLOR.principalFuerte}
                  ancla="izquierda"
                  position={[-0.76, -0.11, 0.004]}
                />
              </Fundido>
            </group>
          ))}
        </group>
      </group>
      <Cuna x={1.6} z={0.82} ancho={1} alto={0.3} />
      <Celular medida={[1.42, 2.75]} position={[1.6, 1.41, 0.54]} rotation-x={grados(-8)}>
        <Placa medida={[0.32, 0.32]} radio={0.16} color={COLOR.corte} position={[-0.42, 1.08, 0]} />
        <Placa
          medida={[0.62, 0.11]}
          radio={0.05}
          color={COLOR.bordeFuerte}
          position={[0.16, 1.08, 0]}
        />
        <Fundido cuanto={g.entra(s, g.MENSAJE, 0.6)}>
          <Placa medida={[1.08, 1.5]} radio={0.12} color={COLOR.corte} position={[0, 0.06, 0]} />
          <Placa medida={[0.88, 1.3]} radio={0.06} color={COLOR.cal} position={[0, 0.06, 0.004]} />
          {LISTA.map(({ texto }, i) => (
            <group key={texto} position={[0, 0.56 - i * 0.2, 0.008]}>
              <Placa
                medida={[0.11, 0.11]}
                radio={0.04}
                color={COLOR.principal}
                position-x={-0.32}
              />
              <Placa medida={[0.5, 0.08]} radio={0.035} color={COLOR.corte} position-x={0.08} />
            </group>
          ))}
        </Fundido>
        <Fundido cuanto={g.entra(s, g.MENSAJE + 0.7)}>
          <group position={[0.3, -0.94, 0]}>
            <Placa medida={[0.46, 0.46]} radio={0.23} color={COLOR.liquido} />
            <Calcomania
              dibujo={d.PALOMITA}
              color={COLOR.cal}
              position-z={0.004}
              scale={[0.3, 0.3, 1]}
            />
          </group>
        </Fundido>
      </Celular>
    </Mesa>
  </Toma>
);
