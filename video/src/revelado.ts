import type { GLProps } from "@react-three/fiber";
import { getInputProps, getRemotionEnvironment } from "remotion";
import {
  AdditiveBlending,
  Camera,
  FloatType,
  HalfFloatType,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  WebGLRenderTarget,
  type Object3D,
  type WebGLRendererParameters,
} from "three";
import { camara, mirar, type Vista } from "./camara.ts";
import { acomodarLuces, type Sombra } from "./luces.ts";

/** Veces que se dibuja cada cuadro antes de promediar. En el estudio y en los borradores son menos. */
const PASADAS = Number(getInputProps().pasadas ?? (getRemotionEnvironment().isRendering ? 48 : 6));

/**
 * En qué pasadas aparece algo: de `desde` a `hasta`, entre 0 y 1. Lo que sale en la mitad de las
 * pasadas se ve a la mitad; así se funden piezas y tomas completas con sombras correctas.
 */
export type Parte = { desde: number; hasta: number };
export type DatosToma = Parte & { vista: Vista; sombra: Sombra };

const sale = ({ desde, hasta }: Parte, turno: number) => turno >= desde && turno < hasta;

/** Resumen de todo lo que cambia la imagen; si no cambió, no hace falta volver a dibujar. */
const resumir = (escena: Object3D, tomas: Object3D[]) => {
  const datos: unknown[] = tomas.map((toma) => toma.userData.toma);
  escena.updateMatrixWorld();
  escena.traverse((objeto) => {
    if (objeto.userData.parte) datos.push(objeto.userData.parte);
    if (objeto instanceof Mesh) datos.push(objeto.geometry.uuid, objeto.matrixWorld.elements);
  });
  return JSON.stringify(datos);
};

const lamina = (imagen: WebGLRenderTarget, salida: string, sumando: boolean) => {
  const material = new ShaderMaterial({
    uniforms: { imagen: { value: imagen.texture } },
    vertexShader:
      "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D imagen; varying vec2 v; void main() { ${salida} }`,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
    transparent: sumando,
  });
  const malla = new Mesh(new PlaneGeometry(2, 2), material);
  malla.frustumCulled = false;
  return malla;
};

/**
 * Dibujante que promedia muchas pasadas por cuadro, cada una con las luces y el
 * encuadre movidos menos de un pixel. Cada pasada muestra una sola toma. No depende del reloj: el mismo cuadro sale siempre igual.
 */
export const crearDibujante = ((opciones: WebGLRendererParameters) => {
  const dibujante = new WebGLRenderer({
    ...opciones,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  const dibujar = dibujante.render.bind(dibujante);
  // La plantilla (stencil) la usa el carro transparente; las demás escenas no la tocan
  const pasada = new WebGLRenderTarget(1, 1, { type: HalfFloatType, stencilBuffer: true });
  const suma = new WebGLRenderTarget(1, 1, { type: FloatType, depthBuffer: false });
  const sumar = lamina(
    pasada,
    `gl_FragColor = vec4(texture2D(imagen, v).rgb / ${PASADAS}.0, 1.0);`,
    true
  );
  const mostrar = lamina(
    suma,
    "gl_FragColor = vec4(texture2D(imagen, v).rgb, 1.0);\n#include <colorspace_fragment>\n",
    false
  );
  const nada = new Camera();

  let anterior = "";

  dibujante.render = (escena, vista) => {
    if (!(escena instanceof Scene) || vista !== camara) return dibujar(escena, vista);
    const { width, height } = dibujante.domElement;
    const tomas: Object3D[] = [];
    const fundidos: Object3D[] = [];
    escena.traverse((objeto) => {
      if (objeto.userData.toma) tomas.push(objeto);
      if (objeto.userData.parte) fundidos.push(objeto);
    });
    const actual = resumir(escena, tomas) + width + height;
    if (actual === anterior) return;
    anterior = actual;
    pasada.setSize(width, height);
    suma.setSize(width, height);
    dibujante.setRenderTarget(suma);
    dibujante.clear();
    for (let i = 0; i < PASADAS; i++) {
      const turno = (((i * 29) % PASADAS) + 0.5) / PASADAS; // salteado, para repartir las luces
      for (const objeto of fundidos) objeto.visible = sale(objeto.userData.parte, turno);
      for (const objeto of tomas) {
        const toma: DatosToma = objeto.userData.toma;
        objeto.visible = sale(toma, turno);
        if (!objeto.visible) continue;
        acomodarLuces(i, PASADAS, toma.sombra);
        mirar(toma.vista, ((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5);
      }
      dibujante.setRenderTarget(pasada);
      dibujar(escena, camara);
      dibujante.autoClear = false;
      dibujante.setRenderTarget(suma);
      dibujar(sumar, nada);
      dibujante.autoClear = true;
    }
    dibujante.setRenderTarget(null);
    dibujar(mostrar, nada);
  };
  return dibujante;
}) as GLProps;
