"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  LockKeyhole,
  Plus,
} from "lucide-react";
import { EmployeesService } from "@/lib/api/employees/employees.service";
import { CompaniesService } from "@/lib/api/companies/companies.service";
import {
  TreasuryService,
  type CloseCashBoxDto,
  type CreateCashBoxDto,
  type CreateCashMovementDto,
  type ReverseDto,
} from "@/lib/api/treasury/treasury.service";
import {
  useTreasuryAction,
  useTreasuryCashBoxes,
  useTreasuryCategories,
  useTreasuryMovements,
} from "@/lib/hooks/useTreasury";
import type {
  CashBox,
  CashExpenseCategory,
  CashMovement,
  TreasuryCustodian,
  TreasuryCompany,
  TreasuryEmployee,
} from "@/lib/types/domain/treasury";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DataCell,
  DataTable,
  EmptyState,
  Field,
  formatDate,
  formatMoney,
  movementLabels,
  PanelCard,
  QueryErrorState,
  SelectField,
  StatusBadge,
  SubmitButton,
} from "./treasury-ui";

function activeEmployee(employee: TreasuryEmployee) {
  return employee.status === "ACTIVE";
}

export function CashBoxesPanel({ isAdmin }: { isAdmin: boolean }) {
  const {
    data: cashBoxes = [],
    isLoading: boxesLoading,
    isError: boxesError,
    error: boxesErrorDetail,
  } = useTreasuryCashBoxes();
  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
    error: categoriesErrorDetail,
  } = useTreasuryCategories();
  const companiesQuery = useQuery({
    queryKey: ["companies", "treasury-select"],
    queryFn: () => CompaniesService.getAllNoLimit(),
    enabled: isAdmin,
  });
  const employeesQuery = useQuery({
    queryKey: ["employees", "treasury-select"],
    queryFn: () => EmployeesService.getAllNoLimit(),
    enabled: isAdmin,
  });
  const custodiansQuery = useQuery({
    queryKey: ["treasury", "custodians"],
    queryFn: TreasuryService.getCustodians,
    enabled: isAdmin,
  });
  const companiesResponse = companiesQuery.data;
  const employeesResponse = employeesQuery.data;
  const companies = (companiesResponse?.data ?? []) as TreasuryCompany[];
  const employees = (employeesResponse?.data ?? []) as TreasuryEmployee[];
  const custodians = (custodiansQuery.data ?? []) as TreasuryCustodian[];
  const [selectedBoxId, setSelectedBoxId] = useState(0);
  const [newCompanyId, setNewCompanyId] = useState(0);
  const [newResponsibleUserId, setNewResponsibleUserId] = useState(0);
  const selectedBox = cashBoxes.find((box) => box.id === selectedBoxId);
  const {
    data: movements = [],
    isLoading: movementsLoading,
    isError: movementsError,
    error: movementsErrorDetail,
  } = useTreasuryMovements(selectedBoxId);
  const [movementType, setMovementType] =
    useState<CreateCashMovementDto["type"]>("INCOME");
  const [purpose, setPurpose] =
    useState<NonNullable<CreateCashMovementDto["purpose"]>>("EXPENSE");
  const [reversingMovementId, setReversingMovementId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (!selectedBoxId && cashBoxes.length > 0) {
      setSelectedBoxId(cashBoxes.find((box) => box.status === "OPEN")?.id ?? cashBoxes[0].id);
    }
  }, [cashBoxes, selectedBoxId]);

  const openBoxes = useMemo(
    () => cashBoxes.filter((box) => box.status === "OPEN"),
    [cashBoxes],
  );
  const parentBoxes = openBoxes.filter(
    (box) => box.companyId === newCompanyId,
  );
  const custodianEmployees = employees.filter(
    (employee) =>
      activeEmployee(employee) && employee.companyId === newCompanyId,
  );
  const companyCustodians = custodians.filter(
    (custodian) => custodian.companyId === newCompanyId,
  );
  const createCashBox = useTreasuryAction<CreateCashBoxDto, CashBox>(
    TreasuryService.createCashBox,
    "Caja creada",
  );
  const createMovement = useTreasuryAction<
    { cashBoxId: number; dto: CreateCashMovementDto },
    CashMovement
  >(
    ({ cashBoxId, dto }) => TreasuryService.createMovement(cashBoxId, dto),
    "Movimiento registrado",
  );
  const closeCashBox = useTreasuryAction<
    { cashBoxId: number; dto: CloseCashBoxDto },
    unknown
  >(
    ({ cashBoxId, dto }) => TreasuryService.closeCashBox(cashBoxId, dto),
    "Caja cerrada",
  );
  const reverseMovement = useTreasuryAction<
    { id: number; dto: ReverseDto },
    unknown
  >(
    ({ id, dto }) => TreasuryService.reverseMovement(id, dto),
    "Movimiento reversado",
  );
  const downloadReceipt = useMutation({
    mutationFn: ({ id, number }: { id: number; number: string }) =>
      TreasuryService.downloadMovementReceipt(id, number),
    onError: (error) =>
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo descargar el comprobante",
      ),
  });

  function submitCashBox(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const dto: CreateCashBoxDto = {
      name: String(values.get("name")).trim(),
      description: String(values.get("description") ?? "").trim() || undefined,
      type: values.get("type") as CreateCashBoxDto["type"],
      initialBalance: String(values.get("initialBalance")),
      companyId: Number(values.get("companyId")),
      parentId: values.get("parentId")
        ? Number(values.get("parentId"))
        : undefined,
      custodianEmployeeId: values.get("custodianEmployeeId")
        ? Number(values.get("custodianEmployeeId"))
        : undefined,
      responsibleUserId: values.get("responsibleUserId")
        ? Number(values.get("responsibleUserId"))
        : undefined,
    };
    createCashBox.mutate(dto, {
      onSuccess: () => {
        form.reset();
        setNewCompanyId(0);
        setNewResponsibleUserId(0);
      },
    });
  }

  function submitMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBox) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const dto: CreateCashMovementDto = {
      type: movementType,
      amount: String(values.get("amount")),
      description: String(values.get("description") ?? "").trim() || undefined,
      ...(movementType !== "ADJUSTMENT"
        ? {
            counterpartyName: String(
              values.get("counterpartyName") ?? "",
            ).trim(),
            counterpartyDocument:
              String(values.get("counterpartyDocument") ?? "").trim() ||
              undefined,
            counterpartyAddress:
              String(values.get("counterpartyAddress") ?? "").trim() ||
              undefined,
          }
        : {}),
      ...(movementType === "EXPENSE"
        ? {
            purpose,
            expenseCategoryCode:
              String(values.get("expenseCategoryCode")) || undefined,
          }
        : {}),
      movementDate: String(values.get("movementDate") ?? "") || undefined,
    };
    createMovement.mutate(
      { cashBoxId: selectedBox.id, dto },
      { onSuccess: () => form.reset() },
    );
  }

  function submitClose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBox) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    closeCashBox.mutate(
      {
        cashBoxId: selectedBox.id,
        dto: {
          countedBalance: String(values.get("countedBalance")),
          observations: String(values.get("observations") ?? "").trim() || undefined,
        },
      },
      { onSuccess: () => form.reset() },
    );
  }

  function submitReverse(
    event: FormEvent<HTMLFormElement>,
    movementId: number,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const reason = new FormData(form).get("reason")?.toString().trim();
    if (!reason) return;
    reverseMovement.mutate(
      { id: movementId, dto: { reason } },
      {
        onSuccess: () => {
          setReversingMovementId(null);
          form.reset();
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
        <PanelCard
          title="Cajas registradas"
          description="Saldos calculados desde los movimientos contabilizados."
        >
          {boxesError ? (
            <QueryErrorState error={boxesErrorDetail} />
          ) : boxesLoading ? (
            <p className="text-sm text-muted-foreground">Cargando cajas…</p>
          ) : cashBoxes.length === 0 ? (
            <EmptyState>Todavía no hay cajas registradas.</EmptyState>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {cashBoxes.map((box) => (
                <button
                  type="button"
                  key={box.id}
                  onClick={() => setSelectedBoxId(box.id)}
                  className={`rounded-lg border p-4 text-left transition hover:border-primary/50 ${
                    selectedBoxId === box.id
                      ? "border-primary bg-primary/5"
                      : "bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{box.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {box.company?.businessName || box.company?.name || "Empresa"}
                      </p>
                    </div>
                    <StatusBadge>
                      {box.status === "OPEN" ? "Abierta" : "Cerrada"}
                    </StatusBadge>
                  </div>
                  <p className="mt-4 text-2xl font-semibold tabular-nums">
                    {formatMoney(box.currentBalance)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {box.type === "MAIN" ? "Principal" : "Secundaria"}
                    {box.responsibleUser
                      ? ` · ${box.responsibleUser.name || box.responsibleUser.username}`
                      : box.responsibleName
                        ? ` · ${box.responsibleName}`
                        : ""}
                  </p>
                </button>
              ))}
            </div>
          )}
        </PanelCard>

        {isAdmin && <PanelCard
          title="Crear caja"
          description="El saldo inicial queda registrado como base del libro."
        >
          {companiesQuery.isError && (
            <QueryErrorState error={companiesQuery.error} />
          )}
          {employeesQuery.isError && (
            <QueryErrorState error={employeesQuery.error} />
          )}
          {custodiansQuery.isError && (
            <QueryErrorState error={custodiansQuery.error} />
          )}
          {companiesQuery.isLoading && (
            <p className="mb-3 text-sm text-muted-foreground">
              Cargando empresas…
            </p>
          )}
          <form className="grid gap-3" onSubmit={submitCashBox}>
            <Field label="Nombre" htmlFor="cashbox-name">
              <Input id="cashbox-name" name="name" maxLength={255} required />
            </Field>
            {movementType !== "ADJUSTMENT" && (
              <>
                <Field
                  label={movementType === "INCOME" ? "Recibido de" : "Pagado a"}
                  htmlFor="movement-counterparty"
                >
                  <Input
                    id="movement-counterparty"
                    name="counterpartyName"
                    maxLength={191}
                    required
                  />
                </Field>
                <Field
                  label="CUIT / CUIL / DNI"
                  htmlFor="movement-counterparty-document"
                >
                  <Input
                    id="movement-counterparty-document"
                    name="counterpartyDocument"
                    maxLength={191}
                  />
                </Field>
                <Field
                  label="Domicilio"
                  htmlFor="movement-counterparty-address"
                >
                  <Input
                    id="movement-counterparty-address"
                    name="counterpartyAddress"
                    maxLength={191}
                  />
                </Field>
              </>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField id="cashbox-type" name="type" label="Tipo" required>
                <option value="MAIN">Principal</option>
                <option value="SECONDARY">Secundaria</option>
              </SelectField>
              <Field label="Saldo inicial" htmlFor="cashbox-balance">
                <Input
                  id="cashbox-balance"
                  name="initialBalance"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue="0"
                  required
                />
              </Field>
            </div>
            <SelectField
              id="cashbox-company"
              name="companyId"
              label="Empresa"
              required
              value={newCompanyId || ""}
              onChange={(event) => {
                setNewCompanyId(Number(event.target.value));
                setNewResponsibleUserId(0);
              }}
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
            <SelectField
              id="cashbox-parent"
              name="parentId"
              label="Caja principal (opcional)"
              defaultValue=""
            >
              <option value="">Sin caja padre</option>
              {parentBoxes.map((box) => (
                <option key={box.id} value={box.id}>
                  {box.name}
                </option>
              ))}
            </SelectField>
            <SelectField
              key={newCompanyId}
              id="cashbox-custodian"
              name="custodianEmployeeId"
              label="Empleado custodio (opcional)"
              defaultValue=""
              required={newResponsibleUserId > 0}
            >
              <option value="">Sin custodio</option>
              {custodianEmployees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.person.lastName}, {employee.person.firstName}
                </option>
              ))}
            </SelectField>
            <SelectField
              id="cashbox-responsible-user"
              name="responsibleUserId"
              label="Usuario custodio (opcional)"
              value={newResponsibleUserId || ""}
              onChange={(event) =>
                setNewResponsibleUserId(Number(event.target.value))
              }
            >
              <option value="">Sin usuario asignado</option>
              {companyCustodians.map((custodian) => (
                <option key={custodian.id} value={custodian.id}>
                  {custodian.name} ({custodian.username})
                </option>
              ))}
            </SelectField>
            <Field label="Descripción" htmlFor="cashbox-description">
              <Input
                id="cashbox-description"
                name="description"
                maxLength={191}
              />
            </Field>
            <SubmitButton
              disabled={
                createCashBox.isPending ||
                companiesQuery.isLoading ||
                companiesQuery.isError ||
                employeesQuery.isLoading ||
                employeesQuery.isError ||
                custodiansQuery.isLoading ||
                custodiansQuery.isError
              }
            >
              <Plus className="mr-2 size-4" />
              Crear caja
            </SubmitButton>
          </form>
        </PanelCard>}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <PanelCard
          title={selectedBox ? `Movimientos · ${selectedBox.name}` : "Movimientos"}
          description="Ingresos, egresos y ajustes quedan asociados al usuario que los registró."
        >
          {!selectedBox ? (
            <EmptyState>Creá o seleccioná una caja para ver sus movimientos.</EmptyState>
          ) : movementsError ? (
            <QueryErrorState error={movementsErrorDetail} />
          ) : movementsLoading ? (
            <p className="text-sm text-muted-foreground">Cargando movimientos…</p>
          ) : movements.length === 0 ? (
            <EmptyState>Esta caja todavía no tiene movimientos.</EmptyState>
          ) : (
            <DataTable
              headers={[
                "Fecha",
                "Tipo",
                "Detalle",
                "Registró",
                "Comprobante",
                "Importe",
              ]}
            >
              {movements.map((movement) => {
                const canReverse =
                  ["INCOME", "EXPENSE", "ADJUSTMENT"].includes(movement.type) &&
                  !movement.paymentOrder &&
                  !movement.cashTransfer &&
                  movement.renditionItemId == null &&
                  movement.reversalOfId == null &&
                  !movement.reversals?.length;
                return (
                  <tr key={movement.id}>
                    <DataCell>{formatDate(movement.movementDate)}</DataCell>
                    <DataCell>
                      <span className="inline-flex items-center gap-1">
                        {movement.type === "INCOME" ? (
                          <ArrowDownLeft className="size-4 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="size-4 text-rose-600" />
                        )}
                        {movementLabels[movement.type] ?? movement.type}
                      </span>
                    </DataCell>
                    <DataCell>{movement.description || "—"}</DataCell>
                    <DataCell>{movement.createdBy?.username || "—"}</DataCell>
                    <DataCell>
                      {movement.receiptNumber ? (
                        <div className="flex items-center gap-2">
                          <span>{movement.receiptNumber}</span>
                          {!movement.cashTransferId &&
                            movement.type !== "TRANSFER_IN" &&
                            movement.type !== "TRANSFER_OUT" &&
                            movement.type !== "OPENING_BALANCE" && (
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label={`Descargar recibo ${movement.receiptNumber}`}
                                title="Descargar recibo PDF"
                                disabled={downloadReceipt.isPending}
                                onClick={() =>
                                  downloadReceipt.mutate({
                                    id: movement.id,
                                    number: movement.receiptNumber!,
                                  })
                                }
                              >
                                <Download className="size-4" />
                              </Button>
                            )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </DataCell>
                    <DataCell className="text-right font-medium tabular-nums">
                      {formatMoney(movement.amount)}
                      {isAdmin && canReverse && (
                        <div>
                          <Button
                            type="button"
                            size="sm"
                            variant="link"
                            onClick={() =>
                              setReversingMovementId(
                                reversingMovementId === movement.id
                                  ? null
                                  : movement.id,
                              )
                            }
                          >
                            Reversar
                          </Button>
                          {reversingMovementId === movement.id && (
                            <form
                              className="mt-2 flex min-w-56 gap-2"
                              onSubmit={(event) =>
                                submitReverse(event, movement.id)
                              }
                            >
                              <Input
                                name="reason"
                                placeholder="Motivo obligatorio"
                                maxLength={191}
                                required
                              />
                              <Button
                                type="submit"
                                size="sm"
                                variant="destructive"
                                disabled={reverseMovement.isPending}
                              >
                                Confirmar
                              </Button>
                            </form>
                          )}
                        </div>
                      )}
                    </DataCell>
                  </tr>
                );
              })}
            </DataTable>
          )}
        </PanelCard>

        <div className="space-y-6">
          <PanelCard
            title="Registrar movimiento"
            description={
              selectedBox
                ? `Saldo actual: ${formatMoney(selectedBox.currentBalance)}`
                : "Seleccioná una caja abierta."
            }
          >
            {categoriesError && (
              <QueryErrorState error={categoriesErrorDetail} />
            )}
            <form className="grid gap-3" onSubmit={submitMovement}>
              <SelectField
                id="movement-type"
                label="Tipo"
                value={movementType}
                onChange={(event) =>
                  setMovementType(
                    event.target.value as CreateCashMovementDto["type"],
                  )
                }
                required
              >
                <option value="INCOME">Ingreso</option>
                <option value="EXPENSE">Egreso</option>
                {isAdmin && <option value="ADJUSTMENT">Ajuste</option>}
              </SelectField>
              <Field label="Importe" htmlFor="movement-amount">
                <Input
                  id="movement-amount"
                  name="amount"
                  type="number"
                  min={movementType === "ADJUSTMENT" ? undefined : "0.01"}
                  step="0.01"
                  required
                />
              </Field>
              {movementType === "EXPENSE" && (
                <>
                  <SelectField
                    id="movement-purpose"
                    name="purpose"
                    label="Finalidad"
                    value={purpose}
                    onChange={(event) =>
                      setPurpose(
                        event.target
                          .value as NonNullable<CreateCashMovementDto["purpose"]>,
                      )
                    }
                    required
                  >
                    <option value="EXPENSE">Gasto</option>
                    <option value="OTHER">Otros</option>
                  </SelectField>
                  {purpose === "EXPENSE" && (
                    <SelectField
                      id="movement-category"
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
                </>
              )}
              <Field label="Fecha" htmlFor="movement-date">
                <Input id="movement-date" name="movementDate" type="date" />
              </Field>
              <Field label="Descripción" htmlFor="movement-description">
                <Input
                  id="movement-description"
                  name="description"
                  maxLength={191}
                  required={
                    movementType === "ADJUSTMENT" ||
                    (movementType === "EXPENSE" && purpose === "OTHER")
                  }
                />
              </Field>
              <SubmitButton
                disabled={
                  !selectedBox ||
                  selectedBox.status !== "OPEN" ||
                  createMovement.isPending ||
                  (movementType === "EXPENSE" &&
                    purpose === "EXPENSE" &&
                    (categoriesError || categoriesLoading))
                }
              >
                Registrar movimiento
              </SubmitButton>
            </form>
          </PanelCard>

          {isAdmin && selectedBox?.status === "OPEN" && (
            <PanelCard
              title="Cerrar caja"
              description="Se registra el saldo del sistema, el arqueo y su diferencia."
            >
              <form className="grid gap-3" onSubmit={submitClose}>
                <Field label="Efectivo contado" htmlFor="counted-balance">
                  <Input
                    id="counted-balance"
                    name="countedBalance"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                  />
                </Field>
                <Field label="Observaciones" htmlFor="closure-observations">
                  <Input
                    id="closure-observations"
                    name="observations"
                    maxLength={191}
                  />
                </Field>
                <SubmitButton
                  variant="destructive"
                  disabled={closeCashBox.isPending}
                >
                  <LockKeyhole className="mr-2 size-4" />
                  Cerrar caja
                </SubmitButton>
              </form>
            </PanelCard>
          )}
        </div>
      </div>
    </div>
  );
}
