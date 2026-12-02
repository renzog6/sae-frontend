// filepath: sae-frontend/lib/constants/employee.constants.ts
import {
  EmployeeStatus,
  EmployeeTerminationReason,
  VacationType,
} from "@/lib/types/shared/enums";

export const employeeStatusLabels: Record<EmployeeStatus, string> = {
  [EmployeeStatus.ACTIVE]: "Activo",
  [EmployeeStatus.SUSPENDED]: "Suspendido",
  [EmployeeStatus.TERMINATED]: "Baja",
} as const;

export const employeeTerminationReasonLabels: Record<
  EmployeeTerminationReason,
  string
> = {
  [EmployeeTerminationReason.RESIGNATION]: "Renuncia",
  [EmployeeTerminationReason.DISMISSAL]: "Despido",
  [EmployeeTerminationReason.RETIREMENT]: "Jubilación",
  [EmployeeTerminationReason.END_OF_CONTRACT]: "Fin de contrato",
  [EmployeeTerminationReason.OTHER]: "Otro",
} as const;

export const vacationTypeLabels: Record<VacationType, string> = {
  [VacationType.ASSIGNED]: "Asignadas",
  [VacationType.TAKEN]: "Tomadas",
} as const;
