import { ShieldAlert } from "lucide-react";

export function SafetyBanner() {
  return (
    <footer className="sobre-oscuro mt-4 border-t-[6px] border-acento bg-principal-fuerte pb-[calc(var(--alto-menu)+var(--hueco-sello)+2rem)] pt-6 text-apoyo text-white md:mt-6 md:pt-8">
      <div className="mx-auto max-w-[65rem] px-4 md:px-8">
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2 rounded-control border-2 border-cuidado bg-cuidado-suave p-4">
          <ShieldAlert className="h-7 w-7 shrink-0 text-cuidado-fuerte" aria-hidden="true" />
          <p className="min-w-0 flex-1 basis-36 text-tinta">
            <strong className="font-bold">Guía educativa independiente:</strong> Esta plataforma te
            ayuda a entender tu carro, hacer mejores preguntas y revisar cotizaciones. No sustituye
            la revisión física en un taller ni da instrucciones para hacer reparaciones peligrosas
            en casa. Si tu carro no frena, huele a gasolina, saca humo o marca temperatura en rojo,
            detente en un lugar seguro y pide grúa.
          </p>
        </div>
        <p className="mt-4 max-w-[75ch] text-suave">
          Hecho para conductores principiantes en México · Sin registro obligatorio · Tu avance se
          guarda en tu navegador
        </p>
        <p className="mt-4 max-w-[75ch] text-suave">
          Privacidad: lo que escribes al Tutor, al Simulador y al Revisor se procesa con la IA de
          Google (Gemini) y Google puede usarlo para mejorar sus servicios. No compartas datos
          personales como tu nombre, teléfono, dirección o placas.
        </p>
      </div>
    </footer>
  );
}
