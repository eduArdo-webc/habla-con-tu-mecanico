import { redirect } from "next/navigation";

// El simulador ya no existe: sus enlaces viejos, también los de cada caso, llevan al carro
export default function SimuladorPage() {
  redirect("/carro");
}
