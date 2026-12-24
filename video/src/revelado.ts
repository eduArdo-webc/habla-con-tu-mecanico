import type { GLProps } from "@react-three/fiber";
import { getRemotionEnvironment } from "remotion";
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
  type WebGLRendererParameters,
} from "three";
import { camara, encuadrar } from "./camara.ts";
import { acomodarLuces } from "./luces.ts";

/** Veces que se dibuja cada cuadro antes de promediar. En el estudio son menos para que responda rápido. */
const PASADAS = getRemotionEnvironment().isRendering ? 48 : 6;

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
 * encuadre movidos menos de un pixel. No depende del reloj: el mismo cuadro sale siempre igual.
 */
export const crearDibujante = ((opciones: WebGLRendererParameters) => {
  const dibujante = new WebGLRenderer({
    ...opciones,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  const dibujar = dibujante.render.bind(dibujante);
  const pasada = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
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

  dibujante.render = (escena, vista) => {
    if (!(escena instanceof Scene) || vista !== camara) return dibujar(escena, vista);
    const { width, height } = dibujante.domElement;
    pasada.setSize(width, height);
    suma.setSize(width, height);
    dibujante.setRenderTarget(suma);
    dibujante.clear();
    for (let i = 0; i < PASADAS; i++) {
      acomodarLuces(i, PASADAS);
      encuadrar(((i * 0.7549) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5);
      dibujante.setRenderTarget(pasada);
      dibujar(escena, camara);
      dibujante.autoClear = false;
      dibujante.setRenderTarget(suma);
      dibujar(sumar, nada);
      dibujante.autoClear = true;
    }
    encuadrar(0, 0);
    dibujante.setRenderTarget(null);
    dibujar(mostrar, nada);
  };
  return dibujante;
}) as GLProps;
