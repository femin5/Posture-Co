
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProductReviews,
  createProductReview,
  updateProductReview,
} from "../services/reviewApi";

export function useProductReviews(productId) {
  const queryClient = useQueryClient();

  const queryKey = ["product-reviews", String(productId)];

  const reviewsQuery = useQuery({
    queryKey,
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
  });

  const createReviewMutation = useMutation({
    mutationFn: createProductReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const updateReviewMutation = useMutation({
    mutationFn: ({ reviewId, updates }) =>
      updateProductReview(reviewId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    reviews: reviewsQuery.data ?? [],
    isLoading: reviewsQuery.isLoading,
    isError: reviewsQuery.isError,
    error: reviewsQuery.error,

    createReview: createReviewMutation.mutateAsync,
    isCreating: createReviewMutation.isPending,
    createError: createReviewMutation.error,

    updateReview: updateReviewMutation.mutateAsync,
    isUpdating: updateReviewMutation.isPending,
    updateError: updateReviewMutation.error,
  };
}
