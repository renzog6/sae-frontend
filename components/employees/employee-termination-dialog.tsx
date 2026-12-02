"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toaster";
import { useTerminateEmployee } from "@/lib/hooks/useEmployees";
import { employeeTerminationReasonLabels } from "@/lib/constants";
import {
  EmployeeTerminationReason,
} from "@/lib/types/shared/enums";
import {
  employeeTerminationSchema,
  type EmployeeTerminationFormInput,
} from "@/lib/validations/employee-termination";

interface EmployeeTerminationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: number;
  employeeName: string;
  hireDate: string;
  onSuccess?: () => void;
}

function getLocalDateInputValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

export function EmployeeTerminationDialog({
  open,
  onOpenChange,
  employeeId,
  employeeName,
  hireDate,
  onSuccess,
}: EmployeeTerminationDialogProps) {
  const { toast } = useToast();
  const terminationMutation = useTerminateEmployee();
  const form = useForm<EmployeeTerminationFormInput>({
    resolver: zodResolver(employeeTerminationSchema),
    defaultValues: {
      effectiveDate: getLocalDateInputValue(),
      notes: "",
    },
  });
  const selectedReason = form.watch("reason");
  const today = getLocalDateInputValue();
  const minDate = hireDate.slice(0, 10);

  useEffect(() => {
    if (open) {
      form.reset({
        effectiveDate: today,
        notes: "",
      });
    }
  }, [form, open, today]);

  async function onSubmit(data: EmployeeTerminationFormInput) {
    try {
      await terminationMutation.mutateAsync({
        id: employeeId,
        dto: data,
      });
      toast({
        title: "Baja registrada",
        description: `Se registró la baja laboral de ${employeeName}. El legajo y sus documentos se conservaron.`,
        variant: "success",
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast({
        title: "No se pudo registrar la baja",
        description:
          error instanceof Error ? error.message : "Intenta nuevamente.",
        variant: "error",
      });
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!terminationMutation.isPending) onOpenChange(nextOpen);
      }}
      title="Registrar baja laboral"
      description={`Confirma el egreso de ${employeeName}. Esta acción conservará el legajo y no se puede deshacer desde esta pantalla.`}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Motivo de baja</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={terminationMutation.isPending}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un motivo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(EmployeeTerminationReason).map((reason) => (
                      <SelectItem key={reason} value={reason}>
                        {employeeTerminationReasonLabels[reason]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="effectiveDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Último día laboral</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    min={minDate}
                    max={today}
                    disabled={terminationMutation.isPending}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Observaciones
                  {selectedReason === EmployeeTerminationReason.OTHER
                    ? " (obligatorias para «Otro»)"
                    : " (opcional)"}
                </FormLabel>
                <FormControl>
                  <Textarea
                    maxLength={2000}
                    placeholder="Agrega información pertinente para el legajo."
                    className="min-h-24"
                    disabled={terminationMutation.isPending}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={terminationMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={terminationMutation.isPending}
            >
              {terminationMutation.isPending
                ? "Registrando..."
                : "Confirmar baja"}
            </Button>
          </div>
        </form>
      </Form>
    </FormDialog>
  );
}
