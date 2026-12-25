import type { Metadata } from "next";
import { CarroInteractivo } from "@/components/carro/CarroInteractivo";
import { CONTENIDO_VISUAL } from "@/components/course/visual/contenido";
import { CabeceraMuro } from "@/components/ui/Muro";

// Página de prueba: nadie llega a ella desde el sitio ni desde los buscadores
export const metadata: Metadata = {
  title: "Muestra: Cómo funciona tu carro | Habla con tu Mecánico",
  robots: { index: false, follow: false },
};

export default function CarroMuestraPage() {
  const { carpeta, segundos, nombre, texto } = CONTENIDO_VISUAL["partes-basicas-del-carro"]!.video;

  return (
    <>
      <CabeceraMuro
        etiqueta="Muestra"
        titulo="Cómo funciona tu carro"
        texto="Gira el carro, elige un sistema y toca sus piezas para saber qué hacen."
      />
      <CarroInteractivo video={{ carpeta, segundos, nombre, texto }} />
    </>
  );
}
