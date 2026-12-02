"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Banknote, CheckCircle2 } from "lucide-react";
import { CompaniesService } from "@/lib/api/companies/companies.service";
import { EmployeesService } from "@/lib/api/employees/employees.service";
import {
  TreasuryService,
  type CreatePaymentOrderDto,
} from "@/lib/api/treasury/treasury.service";
import { useTreasuryAction, useTreasuryCashBoxes, useTreasuryCategories, useTreasuryPaymentOrders } from "@/lib/hooks/useTreasury";
import type {
  CashExpenseCategory,
  PaymentOrder,
  TreasuryCompany,
  TreasuryEmployee,
} from "@/lib/types/domain/treasury";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  companyName,
  DataCell,
  DataTable,
  EmptyState,
  Field,
  formatDate,
  formatMoney,
  PanelCard,
  purposeLabels,
  QueryErrorState,
  SelectField,
  statusLabels,
  SubmitButton,
} from "./treasury-ui";

export function PaymentsPanel() {
  const {
    data: cashBoxes = [],
    isLoading: boxesLoading,
    isError: boxesError,
    error: boxesErrorDetail,
  } = useTreasuryCashBoxes();
  const {
    data: categories = [],
    isError: categoriesError,
    error: categoriesErrorDetail,
  } = useTreasuryCategories();
  const {
    data: orders = [],
    isLoading,
    isError: ordersError,
    error: ordersErrorDetail,
  } = useTreasuryPaymentOrders();
  const companiesQuery = useQuery({
    queryKey: ["companies", "treasury-select"],
    queryFn: () => CompaniesService.getAllNoLimit(),
  });
  const employeesQuery = useQuery({
    queryKey: ["employees", "treasury-select"],
    queryFn: () => EmployeesService.getAllNoLimit(),
  });
  const companiesResponse = companiesQuery.data;
  const employeesResponse = employeesQuery.data;
  const companies = (companiesResponse?.data ?? []) as TreasuryCompany[];
  const employees = (employeesResponse?.data ?? []) as TreasuryEmployee[];
  const openBoxes = cashBoxes.filter((box) => box.status === "OPEN");
  const [selectedBoxId, setSelectedBoxId] = useState<number>(0);
  const [purpose, setPurpose] =
    useState<CreatePaymentOrderDto["purpose"]>("EXPENSE");
  const [payeeType, setPayeeType] = useState<"COMPANY" | "EMPLOYEE">(
    "EMPLOYEE",
  );
  const selectedBox =
    openBoxes.find((box) => box.id === selectedBoxId) ?? openBoxes[0];
  const visibleEmployees = useMemo(
    () =>
      employees.filter(
        (employee) =>
          employee.status === "ACTIVE" &&
          (!selectedBox || employee.companyId === selectedBox.companyId),
      ),
    [employees, selectedBox],
  );

  const createOrder = useTreasuryAction<CreatePaymentOrderDto, PaymentOrder>(
    TreasuryService.createPaymentOrder,
    "Orden de pago creada",
  );
  const payOrder = useTreasuryAction<number, unknown>(
    TreasuryService.payPaymentOrder,
    "Pago registrado",
  );
  const reverseOrder = useTreasuryAction<
    { id: number; reason: string },
    unknown
  >(
    ({ id, reason }) =>
      TreasuryService.reversePaymentOrder(id, { reason }),
    "Pago reversado y devolución registrada",
  );

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBox) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const dto: CreatePaymentOrderDto = {
      cashBoxId: selectedBox.id,
      companyId: selectedBox.companyId,
      payeeCompanyId:
        payeeType === "COMPANY" ? Number(values.get("payeeCompanyId")) : undefined,
      payeeEmployeeId:
        payeeType === "EMPLOYEE"
          ? Number(values.get("payeeEmployeeId"))
          : undefined,
      amount: String(values.get("amount")),
      purpose,
      expenseCategoryCode:
        purpose === "EXPENSE"
          ? String(values.get("expenseCategoryCode")) || undefined
          : undefined,
      concept: String(values.get("concept")).trim(),
    };
    createOrder.mutate(dto, { onSuccess: () => form.reset() });
  }

  function confirmPayment(order: PaymentOrder) {
    if (
      window.confirm(
        `¿Confirmás el pago de ${formatMoney(order.amount)} a ${order.payeeName}?`,
      )
    ) {
      payOrder.mutate(order.id);
    }
  }

  function confirmReversal(order: PaymentOrder) {
    const reason = window.prompt(
      "Confirmá que el dinero volvió a la caja e indicá el motivo de la reversa.",
    );
    if (!reason?.trim()) return;
    if (
      window.confirm(
        `¿Registrar la devolución de ${formatMoney(order.amount)} a la caja y reversar el pago?`,
      )
    ) {
      reverseOrder.mutate({ id: order.id, reason: reason.trim() });
    }
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Nueva orden de pago"
        description="El pago sólo se contabiliza al confirmarlo y requiere saldo disponible."
      >
        {boxesError && <QueryErrorState error={boxesErrorDetail} />}
        {companiesQuery.isError && (
          <QueryErrorState error={companiesQuery.error} />
        )}
        {employeesQuery.isError && (
          <QueryErrorState error={employeesQuery.error} />
        )}
        {categoriesError && <QueryErrorState error={categoriesErrorDetail} />}
        {boxesLoading ? (
          <p className="text-sm text-muted-foreground">Cargando cajas…</p>
        ) : openBoxes.length === 0 ? (
          <EmptyState>Necesitás una caja abierta para emitir órdenes de pago.</EmptyState>
        ) : (
          <form
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
            onSubmit={submitOrder}
          >
            <SelectField
              id="payment-cashbox"
              label="Caja"
              value={selectedBox?.id ?? ""}
              onChange={(event) => setSelectedBoxId(Number(event.target.value))}
              required
            >
              {openBoxes.map((box) => (
                <option key={box.id} value={box.id}>
                  {box.name} · saldo {formatMoney(box.currentBalance)}
                </option>
              ))}
            </SelectField>
            <SelectField
              id="payment-purpose"
              label="Tipo de pago"
              value={purpose}
              onChange={(event) => {
                const nextPurpose =
                  event.target.value as CreatePaymentOrderDto["purpose"];
                setPurpose(nextPurpose);
                if (
                  nextPurpose === "EMPLOYEE_ADVANCE" ||
                  nextPurpose === "SALARY"
                ) {
                  setPayeeType("EMPLOYEE");
                }
              }}
              required
            >
              <option value="EXPENSE">Gasto</option>
              <option value="EMPLOYEE_ADVANCE">Adelanto</option>
              <option value="SALARY">Sueldo</option>
              <option value="OTHER">Otros</option>
            </SelectField>
            <SelectField
              id="payment-payee-type"
              label="Destinatario"
              value={payeeType}
              onChange={(event) =>
                setPayeeType(event.target.value as "COMPANY" | "EMPLOYEE")
              }
              disabled={
                purpose === "EMPLOYEE_ADVANCE" || purpose === "SALARY"
              }
              required
            >
              <option value="EMPLOYEE">Empleado</option>
              <option value="COMPANY">Empresa</option>
            </SelectField>
            {payeeType === "EMPLOYEE" ? (
              <SelectField
                id="payment-employee"
                name="payeeEmployeeId"
                label="Empleado"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Seleccioná un empleado
                </option>
                {visibleEmployees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.person.lastName}, {employee.person.firstName}
                  </option>
                ))}
              </SelectField>
            ) : (
              <SelectField
                id="payment-company"
                name="payeeCompanyId"
                label="Empresa destinataria"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Seleccioná una empresa
                </option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.businessName || company.name}
                  </option>
                ))}
              </SelectField>
            )}
            <Field label="Importe" htmlFor="payment-amount">
              <Input
                id="payment-amount"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
              />
            </Field>
            {purpose === "EXPENSE" && (
              <SelectField
                id="payment-category"
                name="expenseCategoryCode"
                label="Categoría de gasto"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Seleccioná una categoría
                </option>
                {categories.map((category: CashExpenseCategory) => (
                  <option key={category.code} value={category.code}>
                    {category.name}
                  </option>
                ))}
              </SelectField>
            )}
            <Field label="Concepto" htmlFor="payment-concept" className="md:col-span-2">
              <Input
                id="payment-concept"
                name="concept"
                maxLength={191}
                required
              />
            </Field>
            <div className="flex items-end">
              <SubmitButton
                disabled={
                  createOrder.isPending ||
                  boxesError ||
                  companiesQuery.isLoading ||
                  companiesQuery.isError ||
                  employeesQuery.isLoading ||
                  employeesQuery.isError ||
                  (purpose === "EXPENSE" && categoriesError)
                }
              >
                <Banknote className="mr-2 size-4" />
                Crear orden
              </SubmitButton>
            </div>
          </form>
        )}
      </PanelCard>

      <PanelCard
        title="Órdenes de pago"
        description="Las órdenes pendientes todavía no afectan el saldo de caja."
      >
        {ordersError ? (
          <QueryErrorState error={ordersErrorDetail} />
        ) : isLoading ? (
          <p className="text-sm text-muted-foreground">Cargando órdenes…</p>
        ) : orders.length === 0 ? (
          <EmptyState>No hay órdenes de pago registradas.</EmptyState>
        ) : (
          <DataTable
            headers={[
              "Número",
              "Fecha",
              "Destinatario",
              "Empresa emisora",
              "Tipo",
              "Importe",
              "Estado",
              "Conciliación",
              "Acción",
            ]}
          >
            {orders.map((order) => (
              <tr key={order.id}>
                <DataCell>
                  <span className="font-medium">{order.number}</span>
                  <p className="text-xs text-muted-foreground">
                    {order.concept || "—"}
                  </p>
                </DataCell>
                <DataCell>{formatDate(order.issueDate)}</DataCell>
                <DataCell>{order.payeeName || "—"}</DataCell>
                <DataCell>{companyName(order.company)}</DataCell>
                <DataCell>{purposeLabels[order.purpose ?? "OTHER"]}</DataCell>
                <DataCell className="text-right font-medium tabular-nums">
                  {formatMoney(order.amount)}
                </DataCell>
                <DataCell>{statusLabels[order.status] ?? order.status}</DataCell>
                <DataCell>
                  {order.advanceReconciliation ? (
                    <>
                      <p>
                        {formatMoney(order.advanceReconciliation.reconciledAmount)}{" "}
                        / {formatMoney(order.advanceReconciliation.advanceAmount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Pendiente{" "}
                        {formatMoney(order.advanceReconciliation.remainingAmount)}
                      </p>
                      {Number(order.advanceReconciliation.reservedAmount) > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Presentado{" "}
                          {formatMoney(order.advanceReconciliation.reservedAmount)}
                        </p>
                      )}
                    </>
                  ) : (
                    "—"
                  )}
                </DataCell>
                <DataCell>
                  {order.status === "PENDING" && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => confirmPayment(order)}
                      disabled={payOrder.isPending}
                    >
                      <CheckCircle2 className="mr-1 size-4" />
                      Pagar
                    </Button>
                  )}
                  {order.status === "PAID" && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.paymentDate)}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => confirmReversal(order)}
                        disabled={reverseOrder.isPending}
                      >
                        Registrar devolución
                      </Button>
                    </div>
                  )}
                  {order.status === "REVERSED" && (
                    <p className="max-w-48 text-xs text-muted-foreground">
                      Reversado {formatDate(order.reversedAt)}:{" "}
                      {order.reversalReason}
                    </p>
                  )}
                </DataCell>
              </tr>
            ))}
          </DataTable>
        )}
      </PanelCard>
    </div>
  );
}
