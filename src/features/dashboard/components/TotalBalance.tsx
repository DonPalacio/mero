import AnimatedNumber from "@/components/AnimatedNumber";

interface TotalBalanceProps {
  balancesByBox: Record<string, number>;
}

// Tarjeta destacada con el saldo de todos los medios juntos: el mismo fondo de las demás tarjetas,
// con círculos de color en las esquinas (estáticos, no cuestan al animar).
export default function TotalBalance({ balancesByBox }: TotalBalanceProps) {
  const balances = Object.values(balancesByBox);
  const total = balances.reduce((sum, balance) => sum + balance, 0);

  return (
    <div className="fn-card @container relative flex h-full min-h-40 flex-col justify-between gap-6 overflow-hidden p-5 text-white">
      <span aria-hidden className="absolute -right-10 -top-10 size-28 rounded-full bg-[#377cc8]" />
      <span aria-hidden className="absolute -right-6 top-14 size-14 rounded-full bg-[#eeb94a]" />
      <span
        aria-hidden
        className="absolute -bottom-10 -left-10 size-24 rounded-full bg-[#469b88]"
      />
      <h2 className="relative text-sm font-medium text-white/80">Saldo total</h2>
      <div className="relative flex flex-col items-end gap-1">
        <AnimatedNumber
          value={total}
          className="whitespace-nowrap text-[min(2rem,13cqw)] font-semibold tracking-tight tabular-nums"
        />
        <span className="text-xs text-white/70">
          {balances.length === 1 ? "En 1 medio" : `En ${balances.length} medios`}
        </span>
      </div>
    </div>
  );
}
