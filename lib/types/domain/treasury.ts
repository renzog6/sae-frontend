export type CashBoxType = "MAIN" | "SECONDARY";
export type CashBoxStatus = "OPEN" | "CLOSED";
export type CashMovementType =
  | "INCOME"
  | "EXPENSE"
  | "TRANSFER_IN"
  | "TRANSFER_OUT"
  | "OPENING_BALANCE"
  | "ADJUSTMENT";
export type CashPaymentPurpose =
  | "EXPENSE"
  | "EMPLOYEE_ADVANCE"
  | "SALARY"
  | "OTHER";
export type PaymentOrderStatus =
  | "DRAFT"
  | "PENDING"
  | "PAID"
  | "REVERSED"
  | "CANCELLED";
export type CashRenditionStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "APPROVED"
  | "REJECTED";

export interface CashExpenseCategory {
  code: string;
  name: string;
  isActive: boolean;
}

export interface TreasuryCompany {
  id: number;
  name: string;
  businessName?: string | null;
}

export interface TreasuryEmployee {
  id: number;
  companyId: number;
  status: string;
  person: {
    firstName: string;
    lastName: string;
  };
}

export interface TreasuryCustodian {
  id: number;
  name: string;
  username: string;
  companyId: number;
}

export interface CashBox {
  id: number;
  name: string;
  description?: string | null;
  type: CashBoxType;
  status: CashBoxStatus;
  initialBalance: string;
  currentBalance: string;
  companyId: number;
  company?: TreasuryCompany;
  parentId?: number | null;
  custodianEmployeeId?: number | null;
  custodianEmployee?: TreasuryEmployee | null;
  responsibleUserId?: number | null;
  responsibleUser?: Pick<TreasuryCustodian, "id" | "name" | "username"> | null;
  responsibleName?: string | null;
  openedAt?: string | null;
  closedAt?: string | null;
}

export interface CashMovement {
  id: number;
  cashBoxId: number;
  paymentOrderId?: number | null;
  renditionItemId?: number | null;
  cashTransferId?: number | null;
  reversalOfId?: number | null;
  type: CashMovementType;
  amount: string;
  description?: string | null;
  counterpartyName?: string | null;
  counterpartyDocument?: string | null;
  counterpartyAddress?: string | null;
  purpose?: CashPaymentPurpose | null;
  receiptNumber?: string | null;
  movementDate: string;
  expenseCategoryCode?: string | null;
  createdBy?: { id: number; username: string } | null;
  approvedBy?: { id: number; username: string } | null;
  paymentOrder?: {
    id: number;
    number: string;
    payeeName?: string | null;
    purpose?: CashPaymentPurpose | null;
  } | null;
  cashTransfer?: { id: number; number: string } | null;
  reversals?: Array<{ id: number }>;
}

export interface CashTransfer {
  id: number;
  number: string;
  sourceCashBoxId: number;
  destinationCashBoxId: number;
  amount: string;
  description?: string | null;
  createdAt: string;
  sourceCashBox: Pick<CashBox, "id" | "name">;
  destinationCashBox: Pick<CashBox, "id" | "name">;
  reversalOf?: { id: number; number: string } | null;
  reversals: Array<{ id: number; number: string }>;
}

export interface AdvanceReconciliation {
  advanceAmount: string;
  expensesAmount: string;
  returnedAmount: string;
  reconciledAmount: string;
  remainingAmount: string;
  reservedAmount: string;
  availableAmount: string;
}

export interface PaymentOrder {
  id: number;
  number: string;
  payeeName?: string | null;
  amount: string;
  concept?: string | null;
  purpose?: CashPaymentPurpose | null;
  expenseCategoryCode?: string | null;
  status: PaymentOrderStatus;
  companyId: number;
  cashBoxId?: number | null;
  payeeCompanyId?: number | null;
  payeeEmployeeId?: number | null;
  issueDate: string;
  paymentDate?: string | null;
  reversedAt?: string | null;
  reversalReason?: string | null;
  company: TreasuryCompany;
  cashBox?: Pick<CashBox, "id" | "name"> | null;
  payeeCompany?: TreasuryCompany | null;
  advanceReconciliation?: AdvanceReconciliation;
  payeeEmployee?: TreasuryEmployee | null;
}

export interface AvailableEmployeeAdvance {
  id: number;
  number: string;
  amount: string;
  issueDate: string;
  payeeName?: string | null;
  payeeEmployeeId: number;
  payeeEmployee?: TreasuryEmployee | null;
  advanceReconciliation: AdvanceReconciliation;
}

export interface CashRenditionItem {
  id: number;
  description: string;
  amount: string;
  expenseDate?: string | null;
  receiptNumber?: string | null;
  expenseCategoryCode?: string | null;
  expenseCategory?: CashExpenseCategory | null;
  movements?: Array<{ id: number; receiptNumber?: string | null }>;
}

export interface CashRendition {
  id: number;
  number: string;
  cashBoxId: number;
  employeeId?: number | null;
  advancePaymentOrderId?: number | null;
  status: CashRenditionStatus;
  totalAmount: string;
  description?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  submittedAt?: string | null;
  approvedAt?: string | null;
  returnedAmount?: string;
  returnedAt?: string | null;
  advancePaymentOrder?: Pick<PaymentOrder, "id" | "number" | "amount"> | null;
  advanceReconciliation?: AdvanceReconciliation | null;
  returnMovements?: Array<{
    id: number;
    amount: string;
    receiptNumber?: string | null;
    movementDate: string;
    createdBy?: { id: number; username: string } | null;
  }>;
  cashBox: Pick<CashBox, "id" | "name">;
  employee?: TreasuryEmployee | null;
  items?: CashRenditionItem[];
}
