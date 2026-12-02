"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const controlClassName =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export function Field({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium leading-none text-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export function SelectField({
  label,
  id,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  children: ReactNode;
}) {
  return (
    <Field label={label} htmlFor={id} className={className}>
      <select id={id} className={controlClassName} {...props}>
        {children}
      </select>
    </Field>
  );
}

export function PanelCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

export function QueryErrorState({ error }: { error: unknown }) {
  const message =
    error instanceof Error ? error.message : "No se pudieron cargar los datos.";
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
    >
      {message}
    </div>
  );
}

export function DataTable({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/50 text-left text-muted-foreground">
          <tr>
            {headers.map((header) => (
              <th className="px-3 py-2.5 font-medium" key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">{children}</tbody>
      </table>
    </div>
  );
}

export function DataCell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <td className={cn("px-3 py-2.5 align-middle", className)}>{children}</td>
  );
}

export function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
      {children}
    </span>
  );
}

export function FormActions({
  children,
  disabled,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {children}
      {disabled && <span className="sr-only">Operación en curso</span>}
    </div>
  );
}

export function SubmitButton({
  children,
  disabled,
  variant,
}: {
  children: ReactNode;
  disabled?: boolean;
  variant?: "default" | "outline" | "secondary" | "destructive";
}) {
  return (
    <Button type="submit" disabled={disabled} variant={variant}>
      {children}
    </Button>
  );
}

export function formatMoney(value?: string | number | null) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function employeeName(employee?: {
  person?: { firstName?: string; lastName?: string } | null;
} | null) {
  return employee?.person
    ? `${employee.person.lastName}, ${employee.person.firstName}`
    : "—";
}

export function companyName(company?: {
  name?: string;
  businessName?: string | null;
} | null) {
  return company?.businessName || company?.name || "—";
}

export const purposeLabels: Record<string, string> = {
  EXPENSE: "Gasto",
  EMPLOYEE_ADVANCE: "Adelanto",
  SALARY: "Sueldo",
  OTHER: "Otros",
};

export const movementLabels: Record<string, string> = {
  INCOME: "Ingreso",
  EXPENSE: "Egreso",
  TRANSFER_IN: "Transferencia recibida",
  TRANSFER_OUT: "Transferencia enviada",
  OPENING_BALANCE: "Saldo inicial",
  ADJUSTMENT: "Ajuste",
};

export const statusLabels: Record<string, string> = {
  OPEN: "Abierta",
  CLOSED: "Cerrada",
  DRAFT: "Borrador",
  PENDING: "Pendiente",
  PAID: "Pagada",
  REVERSED: "Reversada",
  CANCELLED: "Cancelada",
  SUBMITTED: "Presentada",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};
