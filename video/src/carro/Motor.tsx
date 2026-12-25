import { CILINDROS, LUGAR_BUJIA, LUGAR_FILTRO, TAPON_ACEITE, TAPON_VACIADO } from "./motor.ts";
import { Pintado, Sistema, type Estado, type Trozo } from "./Pintura.tsx";
import * as t from "./trozos.ts";

type Props = {
  /** Sin estado se ve con sus colores de cerca. */
  estado?: Estado;
  /** Piezas que se dibujan aparte, para poder moverlas. */
  sin?: readonly ("filtro" | "taponAceite" | "taponVaciado" | "bujias" | "aire")[];
};

/** Motor con todo lo suyo. No incluye alternador, arranque ni caja. */
export const Motor: React.FC<Props> = ({ estado, sin = [] }) => {
  const pinta = (trozos: Trozo[]) =>
    estado ? <Sistema trozos={trozos} {...estado} /> : <Pintado trozos={trozos} />;
  const lleva = (pieza: (typeof sin)[number]) => !sin.includes(pieza);
  return (
    <>
      {pinta(t.motor())}
      {pinta(t.bandaMotor())}
      {lleva("aire") ? pinta(t.aire()) : null}
      {lleva("filtro") ? <group position={LUGAR_FILTRO}>{pinta(t.filtroAceite())}</group> : null}
      {lleva("taponAceite") ? (
        <group position={TAPON_ACEITE}>{pinta(t.taponAceite())}</group>
      ) : null}
      {lleva("taponVaciado") ? (
        <group position={TAPON_VACIADO.en} rotation-z={TAPON_VACIADO.angulo}>
          {pinta(t.taponVaciado())}
        </group>
      ) : null}
      {lleva("bujias")
        ? CILINDROS.map((z, i) => (
            <group key={z} position={LUGAR_BUJIA(i)}>
              {pinta(t.bujia())}
            </group>
          ))
        : null}
    </>
  );
};
