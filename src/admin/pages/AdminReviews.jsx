
import { useEffect, useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  MessageSquare,
  Search,
  Star,
  Trash2,
  LoaderCircle,
  AlertCircle,
  Send,
  X,
} from "lucide-react";

import apiClient from "../../services/apiClient";
import Pagination from "../components/Pagination";
import { usePagination } from "../hooks/usePagination";

export default function AdminReviews() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [selectedReview, setSelectedReview] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [deletingReviewId, setDeletingReviewId] = useState(null);

  useEffect(() => {
    if (!actionMessage) return;

    const timeoutId = setTimeout(() => {
      setActionMessage("");
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [actionMessage]);

  const {
    data: reviews = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const response = await apiClient.get("/reviews");
      return response.data;
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ["admin-review-products"],
    queryFn: async () => {
      const response = await apiClient.get("/products");
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (reviewId) => {
      await apiClient.delete(`/reviews/${reviewId}`);
      return reviewId;
    },

    onSuccess: async () => {
      setActionError("");
      setActionMessage("Review deleted successfully.");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-reviews"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-reviews"],
        }),
      ]);
    },

    onError: () => {
      setActionMessage("");
      setActionError(
        "Unable to delete this review. Please try again."
      );
    },

    onSettled: () => {
      setDeletingReviewId(null);
    },
  });

  const replyMutation = useMutation({
    mutationFn: async ({ reviewId, reply }) => {
      const response = await apiClient.patch(
        `/reviews/${reviewId}`,
        {
          adminReply: reply,
          adminReplyAt: new Date().toISOString(),
          adminReplyBy: "Posture&Co Support",
        }
      );

      return response.data;
    },

    onSuccess: async () => {
      setActionError("");
      setActionMessage("Reply saved successfully.");
      setSelectedReview(null);
      setReplyDraft("");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-reviews"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-reviews"],
        }),
      ]);
    },

    onError: () => {
      setActionMessage("");
      setActionError(
        "Unable to save the reply. Please try again."
      );
    },
  });


  const deleteReplyMutation = useMutation({
    mutationFn: async (reviewId) => {
      const response = await apiClient.patch(
        `/reviews/${reviewId}`,
        {
          adminReply: "",
          adminReplyAt: null,
          adminReplyBy: "",
        }
      );

      return response.data;
    },

    onSuccess: async () => {
      setActionError("");
      setActionMessage("Reply deleted successfully.");
      setSelectedReview(null);
      setReplyDraft("");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-reviews"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-reviews"],
        }),
      ]);
    },

    onError: () => {
      setActionMessage("");
      setActionError(
        "Unable to delete the reply. Please try again."
      );
    },
  });

 

const filteredReviews = useMemo(() => {
  const searchTerm = search.trim().toLowerCase();

  const latestReviews = [...reviews].sort((a, b) => {
    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();

    return dateB - dateA;
  });

  return latestReviews.filter((review) => {
    const product = products.find(
      (item) =>
        String(item.id) === String(review.productId)
    );

    const productName = product?.name || "";
    const username = review.username || "";
    const comment = review.comment || "";

    const matchesSearch = [
      productName,
      username,
      comment,
    ].some((value) =>
      String(value).toLowerCase().includes(searchTerm)
    );

    const matchesRating =
      ratingFilter === "all" ||
      Number(review.rating) === Number(ratingFilter);

    return matchesSearch && matchesRating;
  });
}, [reviews, products, search, ratingFilter]);


  const pagination = usePagination(filteredReviews, 10);

 
  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";


  function openReplyModal(review) {
    setSelectedReview(review);
    setReplyDraft(review.adminReply || "");
    setActionError("");
    setActionMessage("");
  }


  function closeReplyModal() {
    if (
      replyMutation.isPending ||
      deleteReplyMutation.isPending
    ) {
      return;
    }

    setSelectedReview(null);
    setReplyDraft("");
    setActionError("");
  }

  
  function handleDelete(review) {
    setActionError("");
    setActionMessage("");
    setDeletingReviewId(review.id);
    deleteMutation.mutate(review.id);
  }

 
  function handleDeleteReply() {
    if (
      !selectedReview?.adminReply ||
      deleteReplyMutation.isPending
    ) {
      return;
    }

    setActionError("");
    setActionMessage("");
    deleteReplyMutation.mutate(selectedReview.id);
  }


  function handleSaveReply(event) {
    event.preventDefault();

    if (!selectedReview) return;

    const reply = replyDraft.trim();

    if (!reply) {
      setActionMessage("");
      setActionError("Please write a reply first.");
      return;
    }

    if (reply.length > 500) {
      setActionMessage("");
      setActionError(
        "Replies must be 500 characters or fewer."
      );
      return;
    }

    setActionError("");
    setActionMessage("");

    replyMutation.mutate({
      reviewId: selectedReview.id,
      reply,
    });
  }


  function formatDate(date) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  
  function renderReplyButton(review) {
    return (
      <button
        type="button"
        onClick={() => openReplyModal(review)}
        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#252525] px-3 text-xs font-semibold text-white transition hover:bg-[#444]"
      >
        <MessageSquare size={14} />
        {review.adminReply ? "Edit reply" : "Reply"}
      </button>
    );
  }

  
  function renderDeleteButton(review) {
    return (
      <button
        type="button"
        onClick={() => handleDelete(review)}
        disabled={deletingReviewId === review.id}
        aria-label={`Delete review by ${
          review.username || "customer"
        }`}
        title="Delete review"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#eeeeec] text-[#77776f] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {deletingReviewId === review.id ? (
          <LoaderCircle
            size={16}
            className="animate-spin"
          />
        ) : (
          <Trash2 size={16} />
        )}
      </button>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#85857d]">
          Store management
        </p>

        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#252525] sm:text-4xl">
          Customer Reviews
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[#77776f]">
          Manage customer feedback and monitor product ratings.
        </p>
      </div>

    
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#eeeeec] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#77776f]">
              Total reviews
            </p>

            <MessageSquare
              size={19}
              strokeWidth={1.7}
              className="text-[#77776f]"
            />
          </div>

          <p className="mt-4 text-3xl font-semibold text-[#252525]">
            {reviews.length}
          </p>

          <p className="mt-2 text-xs text-[#85857d]">
            Reviews submitted by customers
          </p>
        </div>

        <div className="rounded-xl border border-[#eeeeec] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#77776f]">
              Average rating
            </p>

            <Star
              size={19}
              strokeWidth={1.7}
              className="text-amber-500"
            />
          </div>

          <div className="mt-4 flex items-center gap-2">
            <p className="text-3xl font-semibold text-[#252525]">
              {averageRating}
            </p>

            <div className="flex text-amber-500">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  fill={
                    Number(averageRating) >= star
                      ? "currentColor"
                      : "none"
                  }
                />
              ))}
            </div>
          </div>

          <p className="mt-2 text-xs text-[#85857d]">
            Across all submitted reviews
          </p>
        </div>
      </div>

     
      <section className="mt-8 overflow-hidden rounded-xl border border-[#eeeeec] bg-white">
        
        <div className="border-b border-[#eeeeec] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#252525]">
                All reviews
              </h2>

              <p className="mt-1 text-xs text-[#85857d]">
                {filteredReviews.length}{" "}
                {filteredReviews.length === 1
                  ? "review"
                  : "reviews"}{" "}
                displayed
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 sm:w-64">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#85857d]"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    pagination.setPage(1);
                  }}
                  placeholder="Search reviews..."
                  className="h-10 w-full rounded-lg border border-[#e8e6df] bg-white pl-9 pr-3 text-xs outline-none transition focus:border-[#77776f]"
                />
              </div>

              <select
                value={ratingFilter}
                onChange={(event) => {
                  setRatingFilter(event.target.value);
                  pagination.setPage(1);
                }}
                className="h-10 rounded-lg border border-[#e8e6df] bg-white px-3 text-xs text-[#252525] outline-none focus:border-[#77776f]"
                aria-label="Filter by rating"
              >
                <option value="all">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </div>
          </div>
        </div>

        {actionMessage && (
          <div
            role="status"
            className="w-full border-b border-green-100 bg-green-50 px-6 py-3 text-xs leading-5 text-green-700"
          >
            {actionMessage}
          </div>
        )}


        {actionError && !selectedReview && (
          <div
            role="alert"
            className="mx-5 mt-5 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 sm:mx-6"
          >
            <AlertCircle size={16} className="shrink-0" />
            {actionError}
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-52 items-center justify-center gap-3 text-sm text-[#77776f]">
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
            Loading customer reviews...
          </div>
        ) : isError ? (
          <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
            <AlertCircle
              size={25}
              className="text-red-500"
            />

            <p className="mt-3 text-sm font-semibold text-[#252525]">
              Could not load reviews
            </p>

            <p className="mt-1 text-xs text-[#77776f]">
              Check that JSON Server is running and try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#252525] px-4 py-2 text-xs font-semibold text-white hover:bg-[#444]"
            >
              Try again
            </button>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
            <MessageSquare
              size={27}
              strokeWidth={1.5}
              className="text-[#aaa99f]"
            />

            <p className="mt-3 text-sm font-semibold text-[#252525]">
              No reviews found
            </p>

            <p className="mt-1 text-xs text-[#77776f]">
              Try another search or rating filter.
            </p>
          </div>
        ) : (
          <>
           
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#faf9f6]">
                  <tr className="border-b border-[#eeeeec]">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Product / Customer
                    </th>

                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Rating
                    </th>

                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Comment / Reply status
                    </th>

                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Date
                    </th>

                    <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eeeeec]">
                  {pagination.pageItems.map((review) => {
                    const product = products.find(
                      (item) =>
                        String(item.id) ===
                        String(review.productId)
                    );

                    return (
                      <tr
                        key={review.id}
                        className="align-top transition-colors hover:bg-[#fdfcf9]"
                      >
                        <td className="px-6 py-5">
                          <p className="max-w-48 text-sm font-semibold text-[#252525]">
                            {product?.name ||
                              `Product #${review.productId}`}
                          </p>

                          <p className="mt-1 text-xs text-[#77776f]">
                            {review.username || "Customer"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-1 text-amber-500">
                            <Star
                              size={15}
                              fill="currentColor"
                            />

                            <span className="text-xs font-semibold text-[#252525]">
                              {Number(review.rating) || 0}/5
                            </span>
                          </div>
                        </td>

                        <td className="max-w-xs px-6 py-5">
                          <p className="whitespace-pre-wrap break-words text-xs leading-6 text-[#55554f]">
                            {review.comment || "No comment"}
                          </p>

                          <p className="mt-2 text-[10px] text-[#85857d]">
                            {review.adminReply
                              ? "Reply published"
                              : "Not replied"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-xs text-[#77776f]">
                          {formatDate(review.createdAt)}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            {renderReplyButton(review)}
                            {renderDeleteButton(review)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#eeeeec] md:hidden">
              {pagination.pageItems.map((review) => {
                const product = products.find(
                  (item) =>
                    String(item.id) ===
                    String(review.productId)
                );

                return (
                  <article
                    key={review.id}
                    className="p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-semibold text-[#252525]">
                          {product?.name ||
                            `Product #${review.productId}`}
                        </h3>

                        <p className="mt-1 text-xs text-[#77776f]">
                          {review.username || "Customer"}
                        </p>
                      </div>

                      {renderDeleteButton(review)}
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex text-amber-500">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            fill={
                              Number(review.rating) >= star
                                ? "currentColor"
                                : "none"
                            }
                          />
                        ))}
                      </div>

                      <span className="text-xs text-[#77776f]">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#55554f]">
                      {review.comment || "No comment"}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="text-[10px] text-[#85857d]">
                        {review.adminReply
                          ? "Reply published"
                          : "Not replied"}
                      </span>

                      {renderReplyButton(review)}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />

    
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeReplyModal();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reply-modal-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#85857d]">
                  Customer feedback
                </p>

                <h2
                  id="reply-modal-title"
                  className="mt-2 text-xl font-semibold text-[#252525]"
                >
                  {selectedReview.adminReply
                    ? "Edit reply"
                    : "Reply to review"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeReplyModal}
                disabled={
                  replyMutation.isPending ||
                  deleteReplyMutation.isPending
                }
                aria-label="Close reply modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#eeeeec] text-[#77776f] hover:bg-[#f8f7f3] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

          
            <div className="mt-5 rounded-xl bg-[#faf9f6] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#252525]">
                  {selectedReview.username || "Customer"}
                </p>

                <span className="flex shrink-0 items-center gap-1 text-xs text-amber-500">
                  <Star size={14} fill="currentColor" />
                  {Number(selectedReview.rating) || 0}/5
                </span>
              </div>

              <p className="mt-1 text-[10px] text-[#85857d]">
                {formatDate(selectedReview.createdAt)}
              </p>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#55554f]">
                {selectedReview.comment || "No comment"}
              </p>
            </div>

            {selectedReview.adminReply && (
              <p className="mt-4 break-words text-xs text-[#77776f]">
                Current reply: {selectedReview.adminReply}
              </p>
            )}

            
            <form
              onSubmit={handleSaveReply}
              className="mt-5"
            >
              <label
                htmlFor="admin-review-reply"
                className="mb-2 block text-xs font-semibold text-[#252525]"
              >
                Your reply
              </label>

              <textarea
                id="admin-review-reply"
                value={replyDraft}
                onChange={(event) => {
                  setReplyDraft(event.target.value);
                  setActionError("");
                }}
                maxLength={500}
                rows={5}
                placeholder="Write a helpful response to the customer..."
                required
                autoFocus
                className="w-full resize-y rounded-xl border border-[#e8e6df] bg-white p-3 text-sm leading-6 outline-none transition focus:border-[#77776f]"
              />

              <div className="mt-1 flex items-center justify-between gap-3">
                <span className="text-[10px] text-[#85857d]">
                  {replyDraft.length}/500 characters
                </span>

                {actionError && (
                  <span
                    role="alert"
                    className="text-xs text-red-600"
                  >
                    {actionError}
                  </span>
                )}
              </div>

            
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                {selectedReview.adminReply && (
                  <button
                    type="button"
                    onClick={handleDeleteReply}
                    disabled={
                      replyMutation.isPending ||
                      deleteReplyMutation.isPending
                    }
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deleteReplyMutation.isPending ? (
                      <LoaderCircle
                        size={14}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={14} />
                    )}

                    {deleteReplyMutation.isPending
                      ? "Deleting..."
                      : "Delete reply"}
                  </button>
                )}

                <div className="ml-auto flex gap-3">
                  <button
                    type="button"
                    onClick={closeReplyModal}
                    disabled={
                      replyMutation.isPending ||
                      deleteReplyMutation.isPending
                    }
                    className="min-h-10 rounded-lg border border-[#e8e6df] px-4 text-xs font-semibold text-[#252525] hover:bg-[#f8f7f3] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      replyMutation.isPending ||
                      deleteReplyMutation.isPending ||
                      !replyDraft.trim()
                    }
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#252525] px-4 text-xs font-semibold text-white transition hover:bg-[#444] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {replyMutation.isPending ? (
                      <LoaderCircle
                        size={14}
                        className="animate-spin"
                      />
                    ) : (
                      <Send size={14} />
                    )}

                    {replyMutation.isPending
                      ? "Saving..."
                      : selectedReview.adminReply
                        ? "Update reply"
                        : "Post reply"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
