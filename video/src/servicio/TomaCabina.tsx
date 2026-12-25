import { Carro, SISTEMAS } from "../carro/Carro.tsx";
import { FichasEnergia } from "../carro/Fichas.tsx";
import { caminoPor } from "../carro/flujo.ts";
import { NATURAL, Pintado, Sistema } from "../carro/Pintura.tsx";
import type { Sombra } from "../luces.ts";
import { BaseCarro } from "../partes/BaseCarro.tsx";
import { Toma } from "../Toma.tsx";
import { estadoCabina } from "./guion.ts";
import {
  asiento,
  CAMINOS_AIRE,
  FILTRO_CABINA,
  filtroCabina,
  tablero,
  VOLANTE,
  volante,
} from "./piezas.ts";

const SOMBRA: Sombra = { centro: [4, 7, 0], radio: 16 };
const CAMINOS = CAMINOS_AIRE.map(caminoPor);
/** Lo que no viene al caso casi se borra. */
const TENUE = Object.fromEntries(SISTEMAS.map((nombre) => [nombre, 0.35]));
const TABLERO = { ...NATURAL, cuerpo: "#BFA9DC", oscuro: "#54426B" };
const FONDO = { presencia: 0.9, tapa: 0 };

/** Toma 4: el aire de la calle pasa por el filtro de cabina y sale por las rejillas. */
export const TomaCabina: React.FC<{ s: number }> = ({ s }) => {
  const e = estadoCabina(s);
  return (
    <Toma vista={e.vista} sombra={SOMBRA}>
      <BaseCarro />
      <Carro presencia={TENUE}>
        {/* El tablero se ve a través de la carrocería */}
        <Pintado trozos={tablero()} paleta={TABLERO} mascara="pone" />
        <group position={VOLANTE.en} rotation-z={VOLANTE.inclina}>
          <Pintado trozos={volante()} paleta={TABLERO} mascara="pone" />
        </group>
        {[-3.5, 3.5].map((z) => (
          <group key={z} position={[-1.2, 5.6, z]}>
            <Sistema trozos={asiento()} {...FONDO} />
          </group>
        ))}
        <group position={FILTRO_CABINA.en} rotation-z={FILTRO_CABINA.inclina}>
          <Sistema trozos={filtroCabina()} encendido={1} />
        </group>
        {CAMINOS.map((camino, i) => (
          <FichasEnergia key={i} camino={camino} {...e.aire} />
        ))}
      </Carro>
    </Toma>
  );
};
