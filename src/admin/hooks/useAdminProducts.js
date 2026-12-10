
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import apiClient from "../../services/apiClient";

export function useAdminProducts() {
  const queryClient = useQueryClient();

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const response = await apiClient.get("/products");
      return response.data;
    },
  });

  async function refreshProducts() {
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
  }

  const saveMutation = useMutation({
    mutationFn: async ({ productId, payload }) => {
      if (productId != null) {
        const response = await apiClient.patch(
          `/products/${productId}`,
          payload
        );

        return response.data;
      }

      const response = await apiClient.post(
        "/products",
        payload
      );

      return response.data;
    },
    onSuccess: refreshProducts,
  });

  const deleteMutation = useMutation({
    mutationFn: async (productId) => {
      const response = await apiClient.delete(
        `/products/${productId}`
      );

      return response.data;
    },
    onSuccess: refreshProducts,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ product, active }) => {
      const response = await apiClient.patch(
        `/products/${product.id}`,
        { active }
      );

      return response.data;
    },
    onSuccess: refreshProducts,
  });

  return {
    products: productsQuery.data ?? [],
    isLoading: productsQuery.isLoading,
    isError: productsQuery.isError,
    saveMutation,
    deleteMutation,
    toggleMutation,
  };
}
