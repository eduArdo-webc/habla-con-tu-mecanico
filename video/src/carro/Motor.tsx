import {
  CILINDROS,
  enBanda,
  LUGAR_BUJIA,
  LUGAR_FILTRO,
  MARCAS_BANDA,
  POLEAS,
  TAPON_ACEITE,
  TAPON_VACIADO,
  type NombrePolea,
} from "./motor.ts";
import { Pintado, Sistema, type Estado, type Trozo } from "./Pintura.tsx";
import * as t from "./trozos.ts";

type Props = {
  /** Sin estado se ve con sus colores de cerca. */
  estado?: Estado;
  /** Estado de la banda y sus poleas, si va distinto al del motor. */
  estadoBanda?: Estado;
  /** Piezas que se dibujan aparte, para poder moverlas. */
  sin?: readonly ("filtro" | "taponAceite" | "taponVaciado" | "bujias" | "aire")[];
  /** Cuánto ha avanzado la banda. Con eso giran las poleas. */
  banda?: number;
};

export const Pinta: React.FC<{ trozos: Trozo[]; estado?: Estado }> = ({ trozos, estado }) =>
  estado ? <Sistema trozos={trozos} {...estado} /> : <Pintado trozos={trozos} />;

/** Polea en su lugar del motor, girada lo que le toca según la banda. */
export const Polea: React.FC<{ cual: NombrePolea; banda: number; estado?: Estado }> = ({
  cual,
  banda,
  estado,
}) => {
  const { en, radio } = POLEAS[cual];
  return (
    <group position={[en[0], en[1], 0]} rotation-z={-banda / radio}>
      <Pinta trozos={t.poleas[cual]()} estado={estado} />
    </group>
  );
};

/** Motor con todo lo suyo. No incluye alternador, arranque ni caja. */
export const Motor: React.FC<Props> = ({ estado, estadoBanda = estado, sin = [], banda = 0 }) => {
  const pinta = (trozos: Trozo[]) => <Pinta trozos={trozos} estado={estado} />;
  const lleva = (pieza: (typeof sin)[number]) => !sin.includes(pieza);
  return (
    <>
      {pinta(t.motor())}
      <Pinta trozos={t.bandaMotor()} estado={estadoBanda} />
      <Polea cual="ciguenal" banda={banda} estado={estadoBanda} />
      <Polea cual="bomba" banda={banda} estado={estadoBanda} />
      {Array.from({ length: MARCAS_BANDA }, (_, i) => {
        const { x, y, angulo } = enBanda(i, banda);
        return (
          <group key={i} position={[x, y, 0]} rotation-z={angulo}>
            <Pinta
              trozos={t.marcaBanda()}
              estado={estadoBanda && { ...estadoBanda, paleta: undefined }}
            />
          </group>
        );
      })}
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

/** Alternador con su polea. */
export const Alternador: React.FC<Pick<Props, "estado" | "estadoBanda" | "banda">> = ({
  estado,
  estadoBanda = estado,
  banda = 0,
}) => (
  <>
    <Pinta trozos={t.alternador()} estado={estado} />
    <Polea cual="alternador" banda={banda} estado={estadoBanda} />
  </>
);
