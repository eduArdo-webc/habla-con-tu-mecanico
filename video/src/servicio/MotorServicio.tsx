import type { ReactNode } from "react";
import { CILINDROS, LUGAR_BUJIA, LUGAR_FILTRO, TAPON_VACIADO } from "../carro/motor.ts";
import { Alternador, Polea } from "../carro/Motor.tsx";
import { lista, NATURAL, Pintado } from "../carro/Pintura.tsx";
import * as t from "../carro/trozos.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { COLOR } from "../tema.ts";
import { PISO, VUELTAS_TAPON } from "./guion.ts";
import { lugarTaponAceite, lugarTaponVaciado, PUESTO, type Tornillo } from "./lugares.ts";
import {
  adentro,
  BISAGRA_AIRE,
  cajaAire,
  CARTER,
  LUGAR_PANEL,
  motorCorte,
  panel,
  partesAceiteCarter,
  tapaAire,
} from "./motorCorte.ts";
import { poste } from "./piezas.ts";

const aceiteCarter = lista(() => [["hule", partesAceiteCarter()]]);
/** Aceite viejo, casi negro, y aceite nuevo, del color de los líquidos del curso. */
export const ACEITE = {
  viejo: NATURAL,
  nuevo: { ...NATURAL, hule: COLOR.liquido },
} as const;

type Props = {
  taponVaciado?: Tornillo;
  taponAceite?: Tornillo;
  /** Aceite que hay en el cárter, de 0 a 1. */
  nivel?: number;
  nuevo?: boolean;
  /** Falso cuando el filtro se dibuja aparte, para moverlo. */
  conFiltro?: boolean;
  /** Bujía que se está sacando: cuánto ha subido y cuánto ha girado. */
  bujia?: { cual: number; sube: number; giro: number };
  tapaAire?: number;
  conPanel?: boolean;
  children?: ReactNode;
};

/** Motor en su base, con el corte al frente. Mismos ejes que carro/motor.ts. */
export const MotorServicio: React.FC<Props> = ({
  taponVaciado = PUESTO,
  taponAceite = PUESTO,
  nivel = 1,
  nuevo = false,
  conFiltro = true,
  bujia,
  tapaAire: abre = 0,
  conPanel = true,
  children,
}) => (
  <>
    <group position-y={PISO} scale={2}>
      <Piso arriba={0} />
      <Base centro={[0.42, -0.6]} medida={[4.3, 4.6]} arriba={0} />
    </group>
    <Pintado trozos={poste()} />
    <Pintado trozos={motorCorte()} />
    <Pintado trozos={adentro()} />
    <Pintado trozos={t.bandaMotor()} />
    <Polea cual="ciguenal" banda={0} />
    <Polea cual="bomba" banda={0} />
    <Alternador />
    <Pintado trozos={t.cajaVelocidades()} />
    <Pintado trozos={cajaAire()} />
    {conPanel ? (
      <group position={LUGAR_PANEL}>
        <Pintado trozos={panel()} />
      </group>
    ) : null}
    <group position={BISAGRA_AIRE} rotation-z={abre}>
      <Pintado trozos={tapaAire()} />
    </group>
    {nivel > 0.01 ? (
      <group position-y={CARTER.piso} scale-y={(CARTER.lleno - CARTER.piso) * nivel}>
        <Pintado trozos={aceiteCarter()} paleta={nuevo ? ACEITE.nuevo : ACEITE.viejo} />
      </group>
    ) : null}
    {conFiltro ? (
      <group position={LUGAR_FILTRO}>
        <Pintado trozos={t.filtroAceite()} />
      </group>
    ) : null}
    <group position={lugarTaponAceite(taponAceite)} rotation-y={VUELTAS_TAPON * taponAceite.gira}>
      <Pintado trozos={t.taponAceite()} />
    </group>
    <group position={lugarTaponVaciado(taponVaciado)} rotation-z={TAPON_VACIADO.angulo}>
      <group rotation-x={VUELTAS_TAPON * taponVaciado.gira}>
        <Pintado trozos={t.taponVaciado()} />
      </group>
    </group>
    {CILINDROS.map((z, i) => {
      const [x, y] = LUGAR_BUJIA(i);
      const mueve = bujia?.cual === i ? bujia : undefined;
      return (
        <group key={z} position={[x, y + (mueve?.sube ?? 0), z]} rotation-y={mueve?.giro ?? 0}>
          <Pintado trozos={t.bujia()} />
        </group>
      );
    })}
    {children}
  </>
);
