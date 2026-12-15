import { serviceInitial } from "@/lib/palette";

const SIZES = {
  sm: "h-[18px] w-[18px] rounded-[5px] text-[0.6875rem]",
  md: "h-5 w-5 rounded-[5px] text-xs",
  lg: "h-8 w-8 rounded-[9px] text-base",
};

type Props = {
  name: string;
  color: string;
  size?: keyof typeof SIZES;
  /** Etiqueta clara com a letra colorida (sobre um fundo da cor do serviço). */
  inverted?: boolean;
};

/** Quadradinho com a inicial do serviço, para não depender só da cor. */
export default function ServiceChip({ name, color, size = "md", inverted = false }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-bold ${SIZES[size]}`}
      style={
        inverted
          ? { backgroundColor: "#ffffff", color }
          : { backgroundColor: color, color: "#ffffff" }
      }
    >
      {serviceInitial(name)}
    </span>
  );
}
