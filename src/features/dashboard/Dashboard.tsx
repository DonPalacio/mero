import PieChart from "./components/PieChart";
import BarChart from "./components/BarChart";
import Budgets from "./components/Budgets";
import MonthSelector from "./components/MonthSelector";
import SummaryStat from "./components/SummaryStat";
import TotalBalance from "./components/TotalBalance";
import BoxBalances from "./components/BoxBalances";
import DashboardSkeleton from "./components/DashboardSkeleton";
import {
  GRID,
  MOBILE_EXPENSES,
  MOBILE_INCOME,
  MOBILE_REMAINING,
  SAME_SIZE,
  STATS,
} from "./components/layout";
import { useDashboard } from "./hooks/useDashboard";

export default function Dashboard() {
  const {
    selectedMonth,
    handlePrevMonth,
    handleNextMonth,
    categories,
    expensesByCategory,
    totalIncome,
    totalExpenses,
    availableBalance,
    balancesByBox,
    boxList,
    barLabels,
    barValues,
    handleBudgetChange,
    isLoading,
  } = useDashboard();

  if (isLoading) {
    return (
      // Esqueleto con la misma rejilla que la pantalla real: al cargar los datos no hay salto de
      // layout ni de color. El texto queda para lectores de pantalla.
      <div className="flex flex-1 min-h-0 max-md:pb-0!">
        <div
          role="status"
          className="p-3 max-md:pb-24 md:p-8 rounded-tl-2xl border border-fn-line bg-fn-ground flex flex-col gap-4 flex-1 w-full h-full overflow-y-auto min-h-0"
        >
          <span className="sr-only">Cargando datos...</span>
          <div aria-hidden className="skeleton-pulse">
            <DashboardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  // El espacio para el dock móvil lo reserva el scroll interno (`max-md:pb-24`), no este contenedor.
  return (
    <div className="flex flex-1 min-h-0 max-md:pb-0!">
      <div className="p-3 max-md:pb-24 md:p-8 rounded-tl-2xl border border-fn-line bg-fn-ground text-fn-text flex flex-col gap-4 flex-1 w-full h-full overflow-y-auto min-h-0">
        <div className={GRID}>
          <div className="dash-enter [--i:0] lg:self-end">
            <MonthSelector
              selectedMonth={selectedMonth}
              onPrev={handlePrevMonth}
              onNext={handleNextMonth}
            />
          </div>

          <div className={`dash-enter [--i:1] ${STATS}`}>
            <SummaryStat
              label="Ingresos del mes"
              value={totalIncome}
              trend="up"
              className={MOBILE_INCOME}
              valueClassName="max-sm:text-xl"
            />
            <SummaryStat
              label="Gastos del mes"
              value={totalExpenses}
              trend="down"
              className={MOBILE_EXPENSES}
              valueClassName="max-sm:text-xl"
            />
            <SummaryStat
              label="Queda"
              value={availableBalance}
              trend="auto"
              className={MOBILE_REMAINING}
              valueClassName="max-sm:text-4xl"
            />
          </div>

          <div className={`dash-enter [--i:2] lg:col-start-1 ${SAME_SIZE}`}>
            <PieChart expensesByCategory={expensesByCategory} />
          </div>
          <div className={`dash-enter [--i:3] ${SAME_SIZE}`}>
            <TotalBalance balancesByBox={balancesByBox} />
          </div>
          <div className={`dash-enter [--i:4] lg:col-span-2 ${SAME_SIZE}`}>
            <BoxBalances boxes={boxList} balancesByBox={balancesByBox} />
          </div>

          <div className={`dash-enter [--i:5] lg:col-start-1 ${SAME_SIZE}`}>
            <BarChart labels={barLabels} values={barValues} />
          </div>
          <div className={`dash-enter [--i:6] lg:col-span-3 lg:col-start-2 ${SAME_SIZE}`}>
            <Budgets
              categories={categories}
              expensesByCategory={expensesByCategory}
              onBudgetChange={handleBudgetChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
