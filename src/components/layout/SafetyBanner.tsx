import { ShieldAlert } from "lucide-react";

export function SafetyBanner() {
  return (
    <footer className="sobre-oscuro mt-12 border-t-[6px] border-acento bg-principal-fuerte pb-28 pt-8 text-white md:pb-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 rounded-lg border-2 border-cuidado bg-cuidado-suave p-4 sm:flex-row sm:items-start">
          <ShieldAlert
            className="h-5 w-5 shrink-0 text-cuidado-fuerte sm:mt-0.5"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-tinta">
            <strong className="font-bold">Guía educativa independiente:</strong> Esta plataforma te
            ayuda a entender tu carro, hacer mejores preguntas y revisar cotizaciones. No sustituye
            la revisión física en un taller ni da instrucciones para hacer reparaciones peligrosas
            en casa. Si tu carro no frena, huele a gasolina, saca humo o marca temperatura en rojo,
            detente en un lugar seguro y pide grúa.
          </p>
        </div>
        <p className="mt-6 max-w-[75ch] text-sm leading-relaxed text-suave">
          Hecho para conductores principiantes en México · Sin registro obligatorio · Tu avance se
          guarda en tu navegador
        </p>
        <p className="mt-3 max-w-[75ch] text-sm leading-relaxed text-suave">
          Privacidad: lo que escribes al Tutor, al Simulador y al Revisor se procesa con la IA de
          Google (Gemini) y Google puede usarlo para mejorar sus servicios. No compartas datos
          personales como tu nombre, teléfono, dirección o placas.
        </p>
      </div>
    </footer>
  );
}
