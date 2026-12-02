import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { TreasuryService } from "@/lib/api/treasury/treasury.service";

export const treasuryQueryKeys = {
  all: ["treasury"] as const,
  cashBoxes: ["treasury", "cash-boxes"] as const,
  categories: ["treasury", "categories"] as const,
  movements: (cashBoxId: number) =>
    ["treasury", "cash-boxes", cashBoxId, "movements"] as const,
  transfers: ["treasury", "transfers"] as const,
  paymentOrders: ["treasury", "payment-orders"] as const,
  renditions: ["treasury", "renditions"] as const,
  rendition: (id: number) => ["treasury", "renditions", id] as const,
};

export function useTreasuryCashBoxes() {
  return useQuery({
    queryKey: treasuryQueryKeys.cashBoxes,
    queryFn: TreasuryService.getCashBoxes,
  });
}

export function useTreasuryCategories() {
  return useQuery({
    queryKey: treasuryQueryKeys.categories,
    queryFn: TreasuryService.getCategories,
  });
}

export function useTreasuryMovements(cashBoxId: number) {
  return useQuery({
    queryKey: treasuryQueryKeys.movements(cashBoxId),
    queryFn: () => TreasuryService.getMovements(cashBoxId),
    enabled: cashBoxId > 0,
  });
}

export function useTreasuryTransfers() {
  return useQuery({
    queryKey: treasuryQueryKeys.transfers,
    queryFn: TreasuryService.getTransfers,
  });
}

export function useTreasuryPaymentOrders(enabled = true) {
  return useQuery({
    queryKey: treasuryQueryKeys.paymentOrders,
    queryFn: TreasuryService.getPaymentOrders,
    enabled,
  });
}

export function useTreasuryRenditions() {
  return useQuery({
    queryKey: treasuryQueryKeys.renditions,
    queryFn: TreasuryService.getRenditions,
  });
}

export function useTreasuryRendition(id: number) {
  return useQuery({
    queryKey: treasuryQueryKeys.rendition(id),
    queryFn: () => TreasuryService.getRendition(id),
    enabled: id > 0,
  });
}

export function useTreasuryAction<TInput, TOutput>(
  mutationFn: (input: TInput) => Promise<TOutput>,
  successMessage: string,
  onSuccess?: (data: TOutput) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: treasuryQueryKeys.all,
      });
      toast.success(successMessage);
      onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Ocurrió un error");
    },
  });
}
