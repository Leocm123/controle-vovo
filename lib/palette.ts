/**
 * Cores disponíveis para os serviços. Todas têm contraste suficiente para a
 * letra branca das etiquetas (mínimo 4,5:1) e combinam com o visual do app.
 */
export const SERVICE_COLORS = [
  { value: "#b9512a", name: "Terracota" },
  { value: "#2f4a7a", name: "Azul-tinta" },
  { value: "#3f6b3a", name: "Verde-musgo" },
  { value: "#7a3b69", name: "Ameixa" },
  { value: "#8a6100", name: "Mostarda" },
  { value: "#4a4540", name: "Grafite" },
];

/** Primeira cor da paleta que ainda não está em uso. */
export function nextFreeColor(used: string[]): string {
  const taken = new Set(used.map((c) => c.toLowerCase()));
  return (SERVICE_COLORS.find((c) => !taken.has(c.value)) ?? SERVICE_COLORS[0]).value;
}

/** Letra mostrada na etiqueta do serviço (a inicial do nome). */
export function serviceInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}
