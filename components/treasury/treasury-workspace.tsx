"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Banknote,
  ClipboardList,
  Landmark,
  Wallet,
} from "lucide-react";
import {
  useTreasuryCashBoxes,
  useTreasuryPaymentOrders,
  useTreasuryRenditions,
} from "@/lib/hooks/useTreasury";
import { CashBoxesPanel } from "./cash-boxes-panel";
import { PaymentsPanel } from "./payments-panel";
import { RenditionsPanel } from "./renditions-panel";
import { TransfersPanel } from "./transfers-panel";
import {
  EmptyState,
  formatMoney,
  QueryErrorState,
} from "./treasury-ui";

type TreasuryTab = "cash-boxes" | "transfers" | "payments" | "renditions";

const tabs: Array<{
  id: TreasuryTab;
  label: string;
  icon: typeof Wallet;
}> = [
  { id: "cash-boxes", label: "Cajas y movimientos", icon: Wallet },
  { id: "transfers", label: "Transferencias", icon: ArrowLeftRight },
  { id: "payments", label: "Pagos", icon: Banknote },
  { id: "renditions", label: "Rendiciones", icon: ClipboardList },
];

export function TreasuryWorkspace() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAdmin = session?.user?.role === "ADMIN";
  const canAccess = isAdmin || session?.user?.role === "USER";

  useEffect(() => {
    if (status === "authenticated" && !canAccess) {
      router.replace("/forbidden");
    }
  }, [canAccess, router, status]);

  if (status === "loading" || !canAccess) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando tesorería…</p>
      </div>
    );
  }

  return <TreasuryDashboard isAdmin={isAdmin} />;
}

function TreasuryDashboard({ isAdmin }: { isAdmin: boolean }) {
  const { data: cashBoxes = [], isError: boxesError, error: boxesErrorDetail } =
    useTreasuryCashBoxes();
  const {
    data: paymentOrders = [],
    isError: paymentsError,
    error: paymentsErrorDetail,
  } = useTreasuryPaymentOrders(isAdmin);
  const {
    data: renditions = [],
    isError: renditionsError,
    error: renditionsErrorDetail,
  } = useTreasuryRenditions();
  const [activeTab, setActiveTab] = useState<TreasuryTab>("cash-boxes");

  const totalBalance = useMemo(
    () =>
      cashBoxes
        .filter((box) => box.status === "OPEN")
        .reduce(
        (sum, box) => sum + Number(box.currentBalance || 0),
        0,
        ),
    [cashBoxes],
  );
  const pendingPayments = paymentOrders.filter(
    (order) => order.status === "PENDING",
  ).length;
  const pendingRenditions = renditions.filter(
    (rendition) => rendition.status === "SUBMITTED",
  ).length;

  return (
    <div className="mx-auto max-w-screen-2xl space-y-6">
      <header className="space-y-1">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Landmark className="size-4" />
          Administración financiera
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Tesorería</h1>
        <p className="text-sm text-muted-foreground">
          Controlá cajas, pagos, transferencias y rendiciones desde un libro de
          movimientos auditable.
        </p>
      </header>

      {boxesError && <QueryErrorState error={boxesErrorDetail} />}
      {isAdmin && paymentsError && <QueryErrorState error={paymentsErrorDetail} />}
      {renditionsError && <QueryErrorState error={renditionsErrorDetail} />}

      <section className={`grid gap-3 ${isAdmin ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <SummaryCard
          icon={<Wallet className="size-4" />}
          label="Saldo total en cajas abiertas"
          value={formatMoney(totalBalance)}
        />
        {isAdmin && (
          <SummaryCard
            icon={<Banknote className="size-4" />}
            label="Órdenes pendientes"
            value={String(pendingPayments)}
          />
        )}
        <SummaryCard
          icon={<ClipboardList className="size-4" />}
          label={isAdmin ? "Rendiciones por revisar" : "Mis rendiciones pendientes"}
          value={String(pendingRenditions)}
        />
      </section>

      <div className="border-b">
        <nav
          className="-mb-px flex gap-2 overflow-x-auto"
          aria-label="Secciones de tesorería"
        >
          {tabs
            .filter(({ id }) => isAdmin || id === "cash-boxes" || id === "renditions")
            .map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition ${
                activeTab === id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
            ))}
        </nav>
      </div>

      {cashBoxes.length === 0 && activeTab !== "cash-boxes" ? (
        <EmptyState>
          Primero creá una caja para habilitar las operaciones de tesorería.
        </EmptyState>
      ) : (
        <>
          {activeTab === "cash-boxes" && <CashBoxesPanel isAdmin={isAdmin} />}
          {isAdmin && activeTab === "transfers" && <TransfersPanel />}
          {isAdmin && activeTab === "payments" && <PaymentsPanel />}
          {activeTab === "renditions" && <RenditionsPanel isAdmin={isAdmin} />}
        </>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
