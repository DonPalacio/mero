import { cn } from "@/lib/utils";

// Pieza de los esqueletos de carga: un bloque hundido con la forma de lo que va a aparecer ahí.
export default function Bone({ className }: { className?: string }) {
  return <div className={cn("rounded-full bg-fn-chip", className)} />;
}
