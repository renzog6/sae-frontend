import { ApiClient } from "@/lib/api/apiClient";
import type {
  CashBox,
  CashExpenseCategory,
  CashMovement,
  CashRendition,
  CashTransfer,
  PaymentOrder,
  AvailableEmployeeAdvance,
  TreasuryCustodian,
} from "@/lib/types/domain/treasury";

interface ApiResponse<T> {
  data: T;
}

export interface CreateCashBoxDto {
  name: string;
  description?: string;
  type: "MAIN" | "SECONDARY";
  initialBalance: string;
  companyId: number;
  parentId?: number;
  custodianEmployeeId?: number;
  responsibleUserId?: number;
}

export interface CreateCashMovementDto {
  type: "INCOME" | "EXPENSE" | "ADJUSTMENT";
  amount: string;
  description?: string;
  counterpartyName?: string;
  counterpartyDocument?: string;
  counterpartyAddress?: string;
  purpose?: "EXPENSE" | "OTHER";
  expenseCategoryCode?: string;
  movementDate?: string;
}

export interface CreatePaymentOrderDto {
  cashBoxId: number;
  companyId: number;
  payeeCompanyId?: number;
  payeeEmployeeId?: number;
  amount: string;
  purpose: "EXPENSE" | "EMPLOYEE_ADVANCE" | "SALARY" | "OTHER";
  expenseCategoryCode?: string;
  concept: string;
}

export interface CreateCashTransferDto {
  sourceCashBoxId: number;
  destinationCashBoxId: number;
  amount: string;
  description?: string;
}

export interface CreateCashRenditionDto {
  cashBoxId: number;
  employeeId: number;
  advancePaymentOrderId?: number;
  description?: string;
}

export interface CreateRenditionItemDto {
  description: string;
  expenseCategoryCode: string;
  amount: string;
  expenseDate?: string;
  receiptNumber?: string;
}

export interface CloseCashBoxDto {
  countedBalance: string;
  observations?: string;
}

export interface ReverseDto {
  reason: string;
}

export const TreasuryService = {
  async getCashBoxes() {
    return (
      await ApiClient.get<ApiResponse<CashBox[]>>("/treasury/cash-boxes")
    ).data;
  },
  async createCashBox(dto: CreateCashBoxDto) {
    return (
      await ApiClient.post<ApiResponse<CashBox>>("/treasury/cash-boxes", dto)
    ).data;
  },
  async getCategories() {
    return (
      await ApiClient.get<ApiResponse<CashExpenseCategory[]>>(
        "/treasury/categories",
      )
    ).data;
  },
  async getCustodians() {
    return (
      await ApiClient.get<ApiResponse<TreasuryCustodian[]>>(
        "/treasury/custodians",
      )
    ).data;
  },
  async getMovements(cashBoxId: number) {
    return (
      await ApiClient.get<ApiResponse<CashMovement[]>>(
        `/treasury/cash-boxes/${cashBoxId}/movements?limit=100`,
      )
    ).data;
  },
  async downloadMovementReceipt(id: number, receiptNumber: string) {
    const blob = await ApiClient.getBlob(
      `/treasury/movements/${id}/receipt`,
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${receiptNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  async getAvailableAdvances(cashBoxId: number) {
    return (
      await ApiClient.get<ApiResponse<AvailableEmployeeAdvance[]>>(
        `/treasury/cash-boxes/${cashBoxId}/advances`,
      )
    ).data;
  },
  async createMovement(cashBoxId: number, dto: CreateCashMovementDto) {
    return (
      await ApiClient.post<ApiResponse<CashMovement>>(
        `/treasury/cash-boxes/${cashBoxId}/movements`,
        dto,
      )
    ).data;
  },
  async closeCashBox(cashBoxId: number, dto: CloseCashBoxDto) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/cash-boxes/${cashBoxId}/close`,
      dto,
    );
  },
  async getTransfers() {
    return (
      await ApiClient.get<ApiResponse<CashTransfer[]>>("/treasury/transfers")
    ).data;
  },
  async createTransfer(dto: CreateCashTransferDto) {
    return (
      await ApiClient.post<ApiResponse<CashTransfer>>(
        "/treasury/transfers",
        dto,
      )
    ).data;
  },
  async reverseTransfer(id: number, dto: ReverseDto) {
    return ApiClient.post<ApiResponse<CashTransfer>>(
      `/treasury/transfers/${id}/reverse`,
      dto,
    );
  },
  async getPaymentOrders() {
    return (
      await ApiClient.get<ApiResponse<PaymentOrder[]>>(
        "/treasury/payment-orders",
      )
    ).data;
  },
  async createPaymentOrder(dto: CreatePaymentOrderDto) {
    return (
      await ApiClient.post<ApiResponse<PaymentOrder>>(
        "/treasury/payment-orders",
        dto,
      )
    ).data;
  },
  async payPaymentOrder(id: number) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/payment-orders/${id}/pay`,
      {},
    );
  },
  async reversePaymentOrder(id: number, dto: ReverseDto) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/payment-orders/${id}/reverse`,
      dto,
    );
  },
  async getRenditions() {
    return (
      await ApiClient.get<ApiResponse<CashRendition[]>>(
        "/treasury/renditions",
      )
    ).data;
  },
  async getRendition(id: number) {
    return (
      await ApiClient.get<ApiResponse<CashRendition>>(
        `/treasury/renditions/${id}`,
      )
    ).data;
  },
  async createRendition(dto: CreateCashRenditionDto) {
    return (
      await ApiClient.post<ApiResponse<CashRendition>>(
        "/treasury/renditions",
        dto,
      )
    ).data;
  },
  async addRenditionItem(id: number, dto: CreateRenditionItemDto) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/renditions/${id}/items`,
      dto,
    );
  },
  async submitRendition(id: number) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/renditions/${id}/submit`,
      {},
    );
  },
  async approveRendition(id: number) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/renditions/${id}/approve`,
      {},
    );
  },
  async rejectRendition(id: number, dto: ReverseDto) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/renditions/${id}/reject`,
      dto,
    );
  },
  async returnRenditionBalance(
    id: number,
    dto: { amount: string; description?: string },
  ) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/renditions/${id}/return`,
      dto,
    );
  },
  async reverseMovement(id: number, dto: ReverseDto) {
    return ApiClient.post<ApiResponse<unknown>>(
      `/treasury/movements/${id}/reverse`,
      dto,
    );
  },
};
