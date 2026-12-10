
import apiClient from "./apiClient";

export async function getProductReviews(productId) {
  const response = await apiClient.get("/reviews");

  return response.data.filter(
    (review) => String(review.productId) === String(productId)
  );
}

export async function createProductReview(reviewData) {
  const response = await apiClient.post("/reviews", {
    ...reviewData,
    productId: String(reviewData.productId),
    rating: Number(reviewData.rating),
    createdAt: new Date().toISOString(),
  });

  return response.data;
}

export async function updateProductReview(reviewId, updates) {
  const response = await apiClient.patch(
    `/reviews/${reviewId}`,
    updates
  );

  return response.data;
}
