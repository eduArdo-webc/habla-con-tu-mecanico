import { tornear } from "../frenos/formas.ts";
import { caja, haciaY } from "../carro/piezas.ts";
import { lista } from "../carro/Pintura.tsx";

// Lo que rodea al motor en la lección de servicio. Mismos ejes que el motor.

/** Altura de la cubierta de la base, medida desde el centro del cigüeñal. */
export const PISO_TALLER = -3.3;

/** Poste que sostiene al motor por detrás. */
export const poste = lista(() => [
  [
    "oscuro",
    [
      caja([-3.5, -2.5], [PISO_TALLER - 0.05, 1.7], [-0.7, 0.7], 0.12),
      caja([-3.4, -1.4], [0.7, 1.5], [-0.5, 0.5], 0.1),
    ],
  ],
]);

/** Charola redonda donde cae el aceite viejo. El origen es el centro de su fondo. */
export const CHAROLA = { radio: 2.05, alto: 0.62 } as const;
export const charola = lista(() => {
  const { radio: r, alto } = CHAROLA;
  return [
    [
      "cuerpo",
      [
        haciaY(
          tornear([
            [0, 0],
            [0, r - 0.22, 0.12],
            [alto - 0.08, r - 0.04],
            [alto - 0.08, r + 0.1, 0.04],
            [alto, r + 0.1, 0.04],
            [alto, r - 0.12, 0.04],
            [0.09, r - 0.3, 0.1],
            [0.09, 0],
          ])
        ),
      ],
    ],
  ];
});
/** Superficie del aceite; se sube y se estira para que la charola se llene. */
export const aceiteCharola = lista(() => [
  [
    "hule",
    [
      haciaY(
        tornear([
          [0.1, 0],
          [0.1, CHAROLA.radio - 0.31],
          [0.22, CHAROLA.radio - 0.27],
          [0.22, 0],
        ])
      ),
    ],
  ],
]);
