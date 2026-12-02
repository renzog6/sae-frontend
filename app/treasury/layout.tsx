import { DashboardLayout } from "@/components/layouts/dashboard-layout";

export const metadata = {
  title: "SAE | Tesorería",
  description: "Gestión de cajas, pagos, transferencias y rendiciones",
};

export default function TreasuryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
