import type { Metadata } from "next";
import { CarroInteractivo } from "@/components/carro/CarroInteractivo";
import { CONTENIDO_VISUAL } from "@/components/course/visual/contenido";
import { CabeceraMuro } from "@/components/ui/Muro";

export const metadata: Metadata = {
  title: "Cómo funciona tu carro | Habla con tu Mecánico",
  description:
    "Gira un carro en 3D, elige un sistema y toca sus piezas para saber qué hacen y qué preguntarle a tu mecánico.",
};

export default function CarroPage() {
  const { carpeta, segundos, nombre, texto } = CONTENIDO_VISUAL["partes-basicas-del-carro"]!.video;

  return (
    <>
      <CabeceraMuro
        etiqueta="5 sistemas en 3D"
        titulo="Cómo funciona tu carro"
        texto="Gira el carro, elige un sistema y toca sus piezas para saber qué hacen."
      />
      <CarroInteractivo video={{ carpeta, segundos, nombre, texto }} />
    </>
  );
}
