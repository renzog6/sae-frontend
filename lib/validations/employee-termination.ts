import { z } from "zod";
import { EmployeeTerminationReason } from "@/lib/types/shared/enums";

export const employeeTerminationSchema = z.object({
  reason: z.nativeEnum(EmployeeTerminationReason),
  effectiveDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ingresa una fecha válida")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, "Ingresa una fecha válida"),
  notes: z.string().max(2000, "Máximo 2000 caracteres").optional(),
}).superRefine((data, context) => {
  if (
    data.reason === EmployeeTerminationReason.OTHER &&
    !data.notes?.trim()
  ) {
    context.addIssue({
      code: "custom",
      path: ["notes"],
      message: "Explica brevemente el motivo.",
    });
  }
});

export type EmployeeTerminationFormInput = z.infer<
  typeof employeeTerminationSchema
>;
