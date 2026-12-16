import { ShieldAlert } from "lucide-react";

export function SafetyBanner() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white pb-24 pt-8 md:pb-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-start">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 sm:mt-0.5" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            <strong className="font-semibold text-slate-900">Guía educativa independiente:</strong>{" "}
            Esta plataforma te ayuda a entender tu carro, hacer mejores preguntas y revisar
            cotizaciones. No sustituye la revisión física en un taller ni da instrucciones para
            hacer reparaciones peligrosas en casa. Si tu carro no frena, huele a gasolina, saca humo
            o marca temperatura en rojo, detente en un lugar seguro y pide grúa.
          </p>
        </div>
        <p className="mt-5 text-center text-xs text-slate-500">
          Hecho para conductores principiantes en México · Sin registro obligatorio · Tu avance se
          guarda en tu navegador
        </p>
        <p className="mt-2 text-center text-xs text-slate-500">
          Privacidad: lo que escribes al Tutor, al Simulador y al Revisor se procesa con la IA de
          Google (Gemini) y Google puede usarlo para mejorar sus servicios. No compartas datos
          personales como tu nombre, teléfono, dirección o placas.
        </p>
      </div>
    </footer>
  );
}
