import { enPantalla } from "../camara.ts";
import { LUGAR_FILTRO } from "../carro/motor.ts";
import type { Punto } from "../carro/piezas.ts";
import { NATURAL, Pintado } from "../carro/Pintura.tsx";
import { filtroAceite } from "../carro/trozos.ts";
import { avance } from "../guion.ts";
import type { Sombra } from "../luces.ts";
import { Etiqueta, visible } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import { BOCA, gota } from "./botes.ts";
import { caida, chorro, lugarGota } from "./chorro.ts";
import { Garrafa } from "./Garrafa.tsx";
import { estadoMotor, ETIQUETAS, GOTAS, LLENADO, LUGAR_CHAROLA, VACIADO } from "./guion.ts";
import {
  alturaCharola,
  DE_GARRAFA,
  delCarter,
  lugarFiltroNuevo,
  lugarFiltroViejo,
  lugarGarrafa,
} from "./lugares.ts";
import { ACEITE, MotorServicio } from "./MotorServicio.tsx";
import { aceiteCharola, charola, radioCharola } from "./piezas.ts";
import { Velo } from "../objetos/Velo.tsx";

export const SOMBRA_MOTOR: Sombra = { centro: [0.5, 0.5, -1], radio: 8.8 };
const VIEJO = { ...NATURAL, cuerpo: "#54426B", tapa: "#6E5A7E", hule: COLOR.tinta };

/** Toma 1: sale el aceite viejo, se cambia el filtro y entra el aceite nuevo. */
export const TomaMotor: React.FC<{ s: number }> = ({ s }) => {
  const e = estadoMotor(s);
  const viejo = lugarFiltroViejo(e.filtroViejo);
  const nuevo = lugarFiltroNuevo(e.filtroNuevo);
  const garrafa = lugarGarrafa(e.garrafa);
  const drenando = delCarter(e.fuerza, e.charola);
  const saliendo =
    s > VACIADO[0] && s < VACIADO[1] + 1
      ? chorro({
          ...drenando,
          lleva: s - VACIADO[0],
          cortado: s > VACIADO[1] ? s - VACIADO[1] : undefined,
        })
      : null;
  const entrando =
    s > LLENADO[0] && s < LLENADO[1] + 1
      ? chorro({
          ...DE_GARRAFA,
          lleva: s - LLENADO[0],
          cortado: s > LLENADO[1] ? s - LLENADO[1] : undefined,
        })
      : null;
  const altura = alturaCharola(e.charola);
  const radio = radioCharola(altura);
  return (
    <Toma vista={e.vista} sombra={SOMBRA_MOTOR}>
      <MotorServicio
        taponVaciado={e.taponVaciado}
        taponAceite={e.taponAceite}
        nivel={e.nivel}
        nuevo={e.nuevo}
        conFiltro={false}
      />
      <group position={viejo.en} rotation-y={viejo.haciaAbajo}>
        <group rotation-x={viejo.giro}>
          <Pintado trozos={filtroAceite()} paleta={VIEJO} />
        </group>
      </group>
      <Fundido cuanto={e.filtroNuevo.seVe}>
        <group position={nuevo.en} rotation-x={nuevo.giro}>
          <Pintado trozos={filtroAceite()} />
        </group>
      </Fundido>
      <group position={LUGAR_CHAROLA}>
        <Pintado trozos={charola()} />
        <group scale={[radio, altura, radio]}>
          <Pintado trozos={aceiteCharola()} />
        </group>
      </group>
      {saliendo ? <Pintado trozos={[{ forma: saliendo, pincel: "hule" }]} /> : null}
      {GOTAS.map((desde) => {
        const t = s - desde;
        const ultima = { ...delCarter(0, 1), hacia: [0.1, 0, 0] as Punto };
        return t > 0 && t < caida(ultima) ? (
          <group key={desde} position={lugarGota(ultima, t)}>
            <Pintado trozos={gota()} />
          </group>
        ) : null;
      })}
      <Fundido cuanto={e.garrafa.seVe}>
        <group position={garrafa.boca} rotation-y={garrafa.frente}>
          <group rotation-z={garrafa.inclina}>
            <group position={[-BOCA[0], -BOCA[1], 0]}>
              <Garrafa />
            </group>
          </group>
        </group>
      </Fundido>
      {entrando ? (
        <Pintado trozos={[{ forma: entrando, pincel: "hule" }]} paleta={ACEITE.nuevo} />
      ) : null}
    </Toma>
  );
};

const [FX, FY, FZ] = LUGAR_FILTRO;
/** Nombres de lo que se gasta y de los dos filtros. */
export const EtiquetasMotor: React.FC<{ s: number }> = ({ s }) => {
  const { vista, filtroViejo, filtroNuevo } = estadoMotor(s);
  const en = (x: number, y: number, z: number) => enPantalla(vista, [x, y, z]);
  const viejo = lugarFiltroViejo(filtroViejo).en;
  const nuevo = lugarFiltroNuevo(filtroNuevo).en;
  return (
    <>
      <Velo opacidad={avance(s, [4.95, 5.6]) - avance(s, [15.4, 16.2])} />
      <Etiqueta
        texto="Bujías"
        opacidad={visible(s, ETIQUETAS.bujias)}
        x={764}
        y={330}
        ancho={252}
        salida={[790, 400]}
        llegadas={[en(-0.12, 5.05, -1.875)]}
      />
      <Etiqueta
        texto="Aceite"
        opacidad={visible(s, ETIQUETAS.aceite)}
        x={64}
        y={1100}
        ancho={252}
        salida={[270, 1120]}
        llegadas={[en(1.14, -1.3, -0.18)]}
      />
      <Etiqueta
        texto="Filtro"
        opacidad={visible(s, ETIQUETAS.filtro)}
        x={786}
        y={1100}
        ancho={230}
        salida={[830, 1120]}
        llegadas={[en(FX + 1.9, FY, FZ + 0.1)]}
      />
      <Etiqueta
        texto="Viejo"
        opacidad={visible(s, ETIQUETAS.viejo)}
        x={796}
        y={1110}
        ancho={220}
        salida={[860, 1126]}
        llegadas={[en(viejo.x + 0.9, viejo.y + 0.3, viejo.z - 0.7)]}
      />
      <Etiqueta
        texto="Nuevo"
        opacidad={visible(s, ETIQUETAS.nuevo)}
        x={770}
        y={400}
        ancho={246}
        salida={[880, 480]}
        llegadas={[en(nuevo.x + 1.1, nuevo.y + 0.6, nuevo.z)]}
      />
    </>
  );
};
