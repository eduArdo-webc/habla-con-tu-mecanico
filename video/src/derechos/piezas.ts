import { bloque, parada } from "../objetos/formas.ts";

// ---- Tornamesa del carro ----

export const TORNAMESA = { radio: 1.92, alto: 0.14 } as const;

export const geometriaTornamesa = () =>
  parada([
    [0, 0],
    [0, TORNAMESA.radio],
    [TORNAMESA.alto, TORNAMESA.radio, 0.04],
    [TORNAMESA.alto, 0],
  ]);

// ---- Elevador de dos postes, en metros ----

/** Los brazos llegan debajo del carro, entre las llantas. */
export const ELEVADOR = {
  poste: { z: 1.36, alto: 3.3 },
  x: 0.09,
  apoyos: [0.56, -0.38],
  apoyoZ: 0.56,
  altura: 0.2, // donde topan los apoyos con el carro, con el elevador abajo
} as const;

export const partesPostes = () => {
  const { poste, x } = ELEVADOR;
  return [
    ...[1, -1].flatMap((lado) => [
      bloque(0.3, poste.alto, 0.24, 0.04).translate(x, poste.alto / 2, lado * poste.z),
      bloque(0.62, 0.08, 0.56, 0.03).translate(x, 0.04, lado * poste.z),
    ]),
    bloque(0.22, 0.16, poste.z * 2 + 0.24, 0.04).translate(x, poste.alto, 0),
  ];
};

/** Carros que suben por los postes, con sus brazos y sus apoyos de hule. */
export const partesBrazos = () => {
  const { poste, x, apoyos, apoyoZ, altura } = ELEVADOR;
  return [1, -1].flatMap((lado) => [
    bloque(0.4, 0.42, 0.34, 0.05).translate(x, 0.29, lado * poste.z),
    ...apoyos.map((en) => {
      const [dx, dz] = [en - x, apoyoZ - (poste.z - 0.14)];
      return bloque(Math.hypot(dx, dz) + 0.1, 0.07, 0.12, 0.025)
        .rotateY(-Math.atan2(dz * lado, dx))
        .translate(x + dx / 2, altura - 0.09, (lado * (apoyoZ + poste.z - 0.14)) / 2);
    }),
  ]);
};

export const partesApoyos = () =>
  [1, -1].flatMap((lado) =>
    ELEVADOR.apoyos.map((en) =>
      parada([
        [ELEVADOR.altura - 0.06, 0],
        [ELEVADOR.altura - 0.06, 0.08],
        [ELEVADOR.altura, 0.08, 0.015],
        [ELEVADOR.altura, 0],
      ]).translate(en, 0, lado * ELEVADOR.apoyoZ)
    )
  );

// ---- Sello de goma ----

export const SELLO_GOMA = { radio: 0.56, alto: 1.35 } as const;

export const geometriaGoma = () =>
  parada([
    [0, 0],
    [0, SELLO_GOMA.radio, 0.02],
    [0.1, SELLO_GOMA.radio],
    [0.1, 0],
  ]);

export const geometriaMango = () =>
  parada([
    [0.1, 0],
    [0.1, SELLO_GOMA.radio + 0.06, 0.03],
    [0.26, SELLO_GOMA.radio + 0.06, 0.06],
    [0.42, 0.19, 0.12],
    [0.82, 0.16, 0.1],
    [1.0, 0.31, 0.12],
    [1.3, 0.28, 0.16],
    [1.35, 0],
  ]);
