
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProductReviews,
  createProductReview,
  updateProductReview,
} from "../services/reviewApi";
import apiClient from "../services/apiClient";

function hasDeliveredProduct(orders, productId) {
  if (!Array.isArray(orders)) return false;

  return orders.some((order) => {
    const status = String(
      order.status || order.orderStatus || ""
    )
      .trim()
      .toUpperCase()
      .replace(/[_-]/g, " ");

    if (status !== "DELIVERED") return false;

    const items = order.items || order.products || [];

    return items.some((item) => {
      const purchasedProductId =
        item.productId ??
        item.product?.id ??
        item.id;

      return String(purchasedProductId) === String(productId);
    });
  });
}

export function useProductReviews(productId, userId) {
  const queryClient = useQueryClient();

  const queryKey = ["product-reviews", String(productId)];
  const ordersQueryKey = ["customer-orders", String(userId)];

  const reviewsQuery = useQuery({
    queryKey,
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
  });

  const ordersQuery = useQuery({
    queryKey: ordersQueryKey,
    queryFn: async () => {
      const response = await apiClient.get("/orders", {
        params: { userId: String(userId) },
      });

      return response.data;
    },
    enabled: Boolean(userId && productId),
  });

  const canReview = hasDeliveredProduct(
    ordersQuery.data,
    productId
  );

  const createReviewMutation = useMutation({
    mutationFn: async (reviewData) => {
      // Check eligibility again when submitting.
      const response = await apiClient.get("/orders", {
        params: { userId: String(reviewData.userId) },
      });

      const orders = response.data;

      if (!hasDeliveredProduct(orders, reviewData.productId)) {
        throw new Error(
          "You can review this product only after it has been delivered."
        );
      }

      // Prevent duplicate reviews for the same product and user.
      const existingReviews = await getProductReviews(
        reviewData.productId
      );

      const alreadyReviewed = existingReviews.some(
        (review) =>
          String(review.userId) === String(reviewData.userId)
      );

      if (alreadyReviewed) {
        throw new Error(
          "You have already reviewed this product."
        );
      }

      return createProductReview(reviewData);
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({
          queryKey: ["admin-reviews"],
        }),
      ]);
    },
  });

  const updateReviewMutation = useMutation({
    mutationFn: ({ reviewId, updates }) =>
      updateProductReview(reviewId, updates),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({
        queryKey: ["admin-reviews"],
      });
    },
  });

  return {
    reviews: reviewsQuery.data ?? [],
    isLoading: reviewsQuery.isLoading,
    isError: reviewsQuery.isError,
    error: reviewsQuery.error,

    canReview,
    isCheckingEligibility: ordersQuery.isLoading,
    eligibilityError: ordersQuery.error,
    hasOrdersError: ordersQuery.isError,

    createReview: createReviewMutation.mutateAsync,
    isCreating: createReviewMutation.isPending,
    createError: createReviewMutation.error,

    updateReview: updateReviewMutation.mutateAsync,
    isUpdating: updateReviewMutation.isPending,
    updateError: updateReviewMutation.error,
  };
}
