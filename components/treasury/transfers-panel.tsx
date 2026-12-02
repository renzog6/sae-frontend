"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TreasuryService, type CreateCashTransferDto } from "@/lib/api/treasury/treasury.service";
import { useTreasuryAction, useTreasuryCashBoxes, useTreasuryTransfers } from "@/lib/hooks/useTreasury";
import type { CashTransfer } from "@/lib/types/domain/treasury";
import {
  DataCell,
  DataTable,
  EmptyState,
  Field,
  formatDate,
  formatMoney,
  PanelCard,
  QueryErrorState,
  SelectField,
  SubmitButton,
} from "./treasury-ui";

export function TransfersPanel() {
  const {
    data: cashBoxes = [],
    isLoading: boxesLoading,
    isError: boxesError,
    error: boxesErrorDetail,
  } = useTreasuryCashBoxes();
  const {
    data: transfers = [],
    isLoading,
    isError: transfersError,
    error: transfersErrorDetail,
  } = useTreasuryTransfers();
  const [reversingTransferId, setReversingTransferId] = useState<number | null>(
    null,
  );
  const [sourceBoxId, setSourceBoxId] = useState(0);
  const [destinationBoxId, setDestinationBoxId] = useState(0);
  const createTransfer = useTreasuryAction<CreateCashTransferDto, CashTransfer>(
    TreasuryService.createTransfer,
    "Transferencia registrada",
  );
  const reverseTransfer = useTreasuryAction<
    { id: number; reason: string },
    unknown
  >(
    ({ id, reason }) =>
      TreasuryService.reverseTransfer(id, { reason }),
    "Transferencia reversada",
  );

  const boxes = cashBoxes.filter((box) => box.status === "OPEN");
  const sourceBox = boxes.find((box) => box.id === sourceBoxId);
  const destinations = useMemo(
    () =>
      boxes.filter(
        (box) =>
          box.companyId === sourceBox?.companyId && box.id !== sourceBoxId,
      ),
    [boxes, sourceBox?.companyId, sourceBoxId],
  );

  useEffect(() => {
    if (!sourceBoxId && boxes.length > 0) {
      setSourceBoxId(boxes[0].id);
    }
  }, [boxes, sourceBoxId]);
  useEffect(() => {
    if (!destinations.some((box) => box.id === destinationBoxId)) {
      setDestinationBoxId(destinations[0]?.id ?? 0);
    }
  }, [destinationBoxId, destinations]);

  const createTransferWithInvalidate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    createTransfer.mutate(
      {
        sourceCashBoxId: sourceBoxId,
        destinationCashBoxId: destinationBoxId,
        amount: String(values.get("amount")),
        description: String(values.get("description") ?? "").trim() || undefined,
      },
      {
        onSuccess: () => {
          form.reset();
        },
      },
    );
  };

  function submitReverse(
    event: FormEvent<HTMLFormElement>,
    transferId: number,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const reason = new FormData(form).get("reason")?.toString().trim();
    if (!reason) return;
    reverseTransfer.mutate(
      { id: transferId, reason },
      {
        onSuccess: () => {
          setReversingTransferId(null);
          form.reset();
        },
      },
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <PanelCard
        title="Nueva transferencia"
        description="El movimiento de salida y el de entrada se registran juntos."
      >
        {boxesError && <QueryErrorState error={boxesErrorDetail} />}
        {boxesLoading ? (
          <p className="text-sm text-muted-foreground">Cargando cajas…</p>
        ) : boxes.length < 2 ? (
          <EmptyState>
            Necesitás al menos dos cajas abiertas para transferir dinero.
          </EmptyState>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={createTransferWithInvalidate}
          >
            <SelectField
              id="transfer-source"
              label="Caja de origen"
              value={sourceBoxId || ""}
              onChange={(event) => {
                setSourceBoxId(Number(event.target.value));
                setDestinationBoxId(0);
              }}
              required
            >
              <option value="" disabled>
                Seleccioná una caja
              </option>
              {boxes.map((box) => (
                <option key={box.id} value={box.id}>
                  {box.name} · saldo {formatMoney(box.currentBalance)}
                </option>
              ))}
            </SelectField>
            <SelectField
              id="transfer-destination"
              label="Caja de destino"
              required
              value={destinationBoxId || ""}
              onChange={(event) =>
                setDestinationBoxId(Number(event.target.value))
              }
            >
              <option value="" disabled>
                Seleccioná una caja
              </option>
              {destinations.map((box) => (
                <option key={box.id} value={box.id}>
                  {box.name}
                </option>
              ))}
            </SelectField>
            <Field label="Importe" htmlFor="transfer-amount">
              <Input
                id="transfer-amount"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
              />
            </Field>
            <Field label="Concepto (opcional)" htmlFor="transfer-description">
              <Input
                id="transfer-description"
                name="description"
                maxLength={191}
              />
            </Field>
            <SubmitButton
              disabled={
                createTransfer.isPending || !sourceBoxId || !destinationBoxId
              }
            >
              <ArrowLeftRight className="mr-2 size-4" />
              Transferir
            </SubmitButton>
          </form>
        )}
      </PanelCard>

      <PanelCard
        title="Transferencias recientes"
        description="Las reversas conservan el registro original y requieren motivo."
      >
        {transfersError ? (
          <QueryErrorState error={transfersErrorDetail} />
        ) : isLoading ? (
          <p className="text-sm text-muted-foreground">Cargando transferencias…</p>
        ) : transfers.length === 0 ? (
          <EmptyState>No hay transferencias registradas.</EmptyState>
        ) : (
          <DataTable headers={["Número", "Fecha", "Origen → destino", "Importe", "Estado"]}>
            {transfers.map((transfer) => {
              const isReversed =
                transfer.reversals?.length > 0 ||
                transfer.reversalOf != null;
              return (
                <tr key={transfer.id}>
                  <DataCell>
                    <span className="font-medium">{transfer.number}</span>
                    {transfer.reversalOf && (
                      <p className="text-xs text-muted-foreground">
                        Reversa de {transfer.reversalOf.number}
                      </p>
                    )}
                  </DataCell>
                  <DataCell>{formatDate(transfer.createdAt)}</DataCell>
                  <DataCell>
                    {transfer.sourceCashBox.name} →{" "}
                    {transfer.destinationCashBox.name}
                  </DataCell>
                  <DataCell className="text-right font-medium tabular-nums">
                    {formatMoney(transfer.amount)}
                  </DataCell>
                  <DataCell>
                    {isReversed ? (
                      <span className="text-xs text-muted-foreground">
                        {transfer.reversalOf ? "Reversa" : "Reversada"}
                      </span>
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setReversingTransferId(
                              reversingTransferId === transfer.id
                                ? null
                                : transfer.id,
                            )
                          }
                        >
                          <RotateCcw className="mr-1 size-3.5" />
                          Reversar
                        </Button>
                        {reversingTransferId === transfer.id && (
                          <form
                            className="flex w-64 gap-1"
                            onSubmit={(event) =>
                              submitReverse(event, transfer.id)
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
                              disabled={reverseTransfer.isPending}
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
    </div>
  );
}
