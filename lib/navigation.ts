// filepath: sae-frontend/lib/navigation.ts

import { routes } from "./routes";
import {
  Users,
  Calendar,
  Building2,
  LayoutDashboard,
  Settings,
  Wrench,
  CircleDot,
  FileText,
  Wallet,
} from "lucide-react";

export const mainMenu = [
  { title: "Dashboard", href: routes.dashboard, icon: LayoutDashboard },
  { title: "Empleados", href: routes.employees.root, icon: Users },
  { title: "Vacaciones", href: routes.employees.vacation, icon: Calendar },
  { title: "Equipos", href: routes.equipments.root, icon: Wrench },
  {
    title: "Transacciones",
    href: routes.equipments.transactions.root,
    icon: FileText,
  },
  { title: "Neumáticos", href: routes.tires.root, icon: CircleDot },
  { title: "Reportes", href: routes.reports.root, icon: FileText },
  { title: "Empresas", href: routes.companies.root, icon: Building2 },
  {
    title: "Tesorería",
    href: routes.treasury.root,
    icon: Wallet,
    roles: ["ADMIN", "USER"],
  },
  { title: "Configuración", href: routes.settings.root, icon: Settings },
];
