import { Pintado, NATURAL } from "../carro/Pintura.tsx";
import type { Sombra } from "../luces.ts";
import { Fundido, Toma } from "../Toma.tsx";
import { estadoAire, estadoBujia, VUELTAS_BUJIA } from "./guion.ts";
import { MotorServicio } from "./MotorServicio.tsx";
import { ABIERTA, BUJIA, lugarLimpio, lugarSucio } from "./lugares.ts";
import { panel } from "./motorCorte.ts";
import { SOMBRA_MOTOR } from "./TomaMotor.tsx";

type Props = { s: number };

const SOMBRA_AIRE: Sombra = { centro: [-1, 2.6, -4.8], radio: 5 };
const SUCIO = { ...NATURAL, cuerpo: "#8C7A86", oscuro: "#54426B" };
/** Toma 3: en la caja del filtro de aire, sale el panel sucio y entra el limpio. */
export const TomaAire: React.FC<Props> = ({ s }) => {
  const e = estadoAire(s);
  const sucio = lugarSucio(e.sucio);
  return (
    <Toma vista={e.vista} sombra={SOMBRA_AIRE}>
      <MotorServicio nuevo conPanel={false} tapaAire={ABIERTA * e.abre} />
      <group position={sucio.en} rotation-z={sucio.inclina}>
        <Pintado trozos={panel()} paleta={SUCIO} />
      </group>
      <Fundido cuanto={e.limpio.seVe}>
        <group position={lugarLimpio(e.limpio)}>
          <Pintado trozos={panel()} />
        </group>
      </Fundido>
    </Toma>
  );
};

/** Toma 5: una bujía se desenrosca y sale derecha del motor. */
export const TomaBujia: React.FC<Props> = ({ s }) => {
  const { gira, sube, vista } = estadoBujia(s);
  return (
    <Toma vista={vista} sombra={SOMBRA_MOTOR}>
      <MotorServicio
        nuevo
        bujia={{
          cual: BUJIA.cual,
          sube: BUJIA.rosca * gira + BUJIA.sube * sube,
          giro: VUELTAS_BUJIA * gira,
        }}
      />
    </Toma>
  );
};
