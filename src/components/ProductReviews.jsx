
import { useState } from "react";
import { Star, MessageSquare } from "lucide-react";
import { useProductReviews } from "../hooks/useProductReviews";
import useAuth from "../hooks/useAuth";

function ProductReviews({ productId }) {
  const { user, isAuthenticated } = useAuth();

  const {
    reviews,
    isLoading,
    isError,
    error,
    createReview,
    isCreating,
    createError,
    canReview,
    isCheckingEligibility,
    eligibilityError,
    hasOrdersError,
  } = useProductReviews(productId, user?.id);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");

  const averageRating = reviews.length
    ? reviews.reduce(
        (total, review) => total + Number(review.rating || 0),
        0
      ) / reviews.length
    : 0;

  const hasReviewed = reviews.some(
    (review) => String(review.userId) === String(user?.id)
  );

  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!isAuthenticated || !user?.id) {
      setMessage("Please sign in to write a review.");
      return;
    }

    if (hasReviewed) {
      setMessage("You have already reviewed this product.");
      return;
    }

    if (isCheckingEligibility) {
      setMessage("Checking your order delivery status. Please wait.");
      return;
    }

    if (hasOrdersError) {
      setMessage(
        "Unable to verify your orders. Please try again later."
      );
      return;
    }

    if (!canReview) {
      setMessage(
        "You can review this product only after it has been delivered."
      );
      return;
    }

    if (rating < 1 || rating > 5) {
      setMessage("Please select a star rating.");
      return;
    }

    if (comment.trim().length < 10 || comment.trim().length > 500) {
      setMessage("Your review must be between 10 and 500 characters.");
      return;
    }

    try {
      await createReview({
        productId: String(productId),
        userId: String(user.id),
        username: user.username || user.fullName || "Customer",
        rating,
        comment: comment.trim(),
      });

      setRating(0);
      setComment("");
      setMessage("Thank you! Your review has been submitted.");
    } catch (submitError) {
      setMessage(
        submitError?.message ||
          "Unable to submit your review. Please try again."
      );
    }
  };

  return (
    <section className="mt-20 border-t border-line pt-12 sm:mt-24 sm:pt-16">
      <div className="mb-8">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
          Customer feedback
        </p>

        <h2 className="m-0 font-display text-[32px] font-medium tracking-[-0.04em] sm:text-[40px]">
          Reviews
        </h2>

        <div className="mt-3 flex items-center gap-2 text-sm">
          <Star
            size={17}
            className="fill-amber-400 text-amber-400"
          />

          <span className="font-medium">
            {reviews.length ? averageRating.toFixed(1) : "No ratings yet"}
          </span>

          <span className="text-[#73766d]">
            ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      {isLoading && (
        <p className="text-sm text-[#73766d]">
          Loading reviews...
        </p>
      )}

      {isError && (
        <p role="alert" className="text-sm text-red-600">
          {error?.message || "Unable to load reviews."}
        </p>
      )}

      {!isLoading && !isError && reviews.length === 0 && (
        <p className="text-sm text-[#73766d]">
          No reviews yet. Be the first to share your experience.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
        <div className="space-y-6">
          {!isLoading &&
            !isError &&
            reviews.map((review) => (
              <article
                key={review.id}
                className="border-b border-line pb-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="m-0 text-sm font-medium">
                    {review.username || "Customer"}
                  </p>

                  <div
                    className="flex gap-1"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={14}
                        className={
                          index < Number(review.rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-[#d4d4ce]"
                        }
                      />
                    ))}
                  </div>
                </div>

                <p className="mb-0 mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-[#6e7168]">
                  {review.comment}
                </p>

                {review.createdAt && (
                  <p className="mb-0 mt-3 text-[10px] text-[#73766d]">
                    {formatDate(review.createdAt)}
                  </p>
                )}

                {review.adminReply && (
                  <div className="mt-5 border-l-2 border-green bg-[#f7f8f4] p-4 sm:p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <MessageSquare
                        size={15}
                        className="shrink-0 text-green"
                      />

                      <p className="m-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-green">
                        Response from{" "}
                        {review.adminReplyBy || "Posture&Co Support"}
                      </p>
                    </div>

                    <p className="m-0 whitespace-pre-wrap break-words text-sm leading-7 text-[#555950]">
                      {review.adminReply}
                    </p>

                    {review.adminReplyAt && (
                      <p className="mb-0 mt-3 text-[10px] text-[#73766d]">
                        {formatDate(review.adminReplyAt)}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
        </div>

        <div className="h-fit border border-line p-5 sm:p-7">
          <h3 className="m-0 font-display text-2xl font-medium">
            Share your experience
          </h3>

          {!isAuthenticated ? (
            <p className="mb-0 mt-4 text-sm text-[#73766d]">
              Please sign in and purchase this product to leave a review
              after delivery.
            </p>
          ) : hasReviewed ? (
            <p className="mb-0 mt-4 text-sm text-[#73766d]">
              You have already reviewed this product.
            </p>
          ) : isCheckingEligibility ? (
            <p className="mb-0 mt-4 text-sm text-[#73766d]">
              Checking your order and delivery status...
            </p>
          ) : hasOrdersError ? (
            <p role="alert" className="mb-0 mt-4 text-sm text-red-600">
              {eligibilityError?.message ||
                "Unable to verify your orders. Please try again later."}
            </p>
          ) : !canReview ? (
            <p className="mb-0 mt-4 text-sm leading-6 text-[#73766d]">
              You can review this product after you purchase it and its
              order status becomes Delivered.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e7168]">
                  Your rating
                </p>

                <div className="flex gap-2">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;

                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        aria-pressed={rating === value}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          size={24}
                          className={
                            value <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-[#d4d4ce]"
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="product-review"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e7168]"
                >
                  Your review
                </label>

                <textarea
                  id="product-review"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  minLength={10}
                  maxLength={500}
                  rows={5}
                  placeholder="Tell us about your experience..."
                  required
                  className="w-full resize-y border border-line bg-transparent p-3 text-sm outline-none focus:border-green"
                />

                <p className="mt-1 text-right text-[10px] text-[#73766d]">
                  {comment.length}/500
                </p>
              </div>

              {message && (
                <p
                  role="status"
                  className={`text-sm ${
                    message.startsWith("Thank you")
                      ? "text-green"
                      : "text-red-600"
                  }`}
                >
                  {message}
                </p>
              )}

              {createError && (
                <p role="alert" className="text-sm text-red-600">
                  {createError.message || "Review submission failed."}
                </p>
              )}

              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? "Submitting..." : "Submit review"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductReviews;
