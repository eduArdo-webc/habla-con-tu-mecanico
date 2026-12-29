import { ChevronDown, Lock, ShieldAlert } from "lucide-react";

export function SafetyBanner() {
  return (
    <footer className="sobre-oscuro mt-6 bg-principal-fuerte pb-[calc(var(--alto-menu)+var(--hueco-sello)+2.25rem)] pt-8 text-apoyo text-white md:mt-10 md:pb-[calc(var(--alto-menu)+var(--hueco-sello)+3rem)] md:pt-10">
      <div className="mx-auto grid max-w-[65rem] grid-cols-[minmax(0,1fr)] gap-6 px-4 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-12 md:px-8">
        <div className="flex items-start gap-[12px]">
          <ShieldAlert className="h-[28px] w-[28px] shrink-0 text-cuidado" aria-hidden="true" />
          <p className="min-w-0 break-words text-cuerpo">
            <strong className="font-bold">Es una guía: no sustituye al taller.</strong>
            <br />
            Si no frena, huele a gasolina, saca humo o marca rojo, detente en un lugar seguro y pide
            grúa.
          </p>
        </div>
        <div className="flex items-start gap-[12px]">
          <Lock className="h-[28px] w-[28px] shrink-0 text-cuidado" aria-hidden="true" />
          <p className="min-w-0 break-words text-cuerpo">
            <strong className="font-bold">No escribas datos personales.</strong>
            <br />
            Lo que envías lo procesa la IA de Google, que puede usarlo para mejorar sus servicios.
          </p>
        </div>
        <details className="group min-w-0">
          <summary className="flex min-h-[44px] w-fit cursor-pointer list-none items-center gap-1.5 rounded-control text-cuerpo font-semibold [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 underline decoration-2 underline-offset-[5px]">
              Leer los avisos completos
            </span>
            <ChevronDown
              className="h-5 w-5 shrink-0 group-open:rotate-180 motion-safe:transition-transform"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-2 max-w-[75ch] space-y-3 break-words text-suave">
            <p>
              <strong className="font-bold">Guía educativa independiente:</strong> Esta plataforma
              te ayuda a entender tu carro, hacer mejores preguntas y revisar cotizaciones. No
              sustituye la revisión física en un taller ni da instrucciones para hacer reparaciones
              peligrosas en casa. Si tu carro no frena, huele a gasolina, saca humo o marca
              temperatura en rojo, detente en un lugar seguro y pide grúa.
            </p>
            <p>
              Privacidad: lo que escribes al Tutor y al Revisor se procesa con la IA de Google
              (Gemini) y Google puede usarlo para mejorar sus servicios. No compartas datos
              personales como tu nombre, teléfono, dirección o placas.
            </p>
            <p>
              Hecho para conductores principiantes en México · Sin registro obligatorio · Tu avance
              se guarda en tu navegador
            </p>
          </div>
        </details>
      </div>
    </footer>
  );
}
