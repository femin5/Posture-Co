
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";

export default function useAdminInventory() {
  const queryClient = useQueryClient();

  const {
    data: products = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => (await apiClient.get("/products")).data,
  });

  const updateStock = useMutation({
    mutationFn: ({ product, stock }) =>
      apiClient.patch(`/products/${product.id}`, { stock }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),
      ]);
    },
  });

  function changeStock(product, delta) {
    const currentStock = Number(product.stock) || 0;
    const nextStock = Math.max(0, currentStock + delta);

    updateStock.mutate({
      product,
      stock: nextStock,
    });
  }

  function addStock(product, quantity) {
    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      return false;
    }

    updateStock.mutate({
      product,
      stock: (Number(product.stock) || 0) + amount,
    });

    return true;
  }

  return {
    products,
    isLoading,
    isError,
    updateStock,
    changeStock,
    addStock,
  };
}
