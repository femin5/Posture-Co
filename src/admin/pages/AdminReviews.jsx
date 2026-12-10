import { useMemo, useState } from "react";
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
} from "lucide-react";

import apiClient from "../../services/apiClient";
import Pagination from "../components/Pagination";
import { usePagination } from "../hooks/usePagination";

export default function AdminReviews() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [actionError, setActionError] = useState("");

  // Fetch all customer reviews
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

  // Fetch products to display their names
  const {
    data: products = [],
  } = useQuery({
    queryKey: ["admin-review-products"],
    queryFn: async () => {
      const response = await apiClient.get("/products");
      return response.data;
    },
  });

  // Delete a review
  const deleteMutation = useMutation({
    mutationFn: async (reviewId) => {
      await apiClient.delete(`/reviews/${reviewId}`);
      return reviewId;
    },
    onSuccess: async () => {
      setActionError("");

      await queryClient.invalidateQueries({
        queryKey: ["admin-reviews"],
      });
    },
    onError: () => {
      setActionError(
        "Unable to delete this review. Please try again."
      );
    },
  });

  // Search and rating filters
  const filteredReviews = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return reviews.filter((review) => {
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
        value.toLowerCase().includes(searchTerm)
      );

      const matchesRating =
        ratingFilter === "all" ||
        Number(review.rating) === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, products, search, ratingFilter]);

  // Pagination: 10 reviews per page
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

  function handleDelete(review) {
    const confirmed = window.confirm(
      `Delete the review by ${review.username || "this customer"}? This action cannot be undone.`
    );

    if (confirmed) {
      setActionError("");
      deleteMutation.mutate(review.id);
    }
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

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isLoading}
          className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-[#e8e6df] px-4 text-xs font-semibold text-[#252525] transition hover:bg-[#f8f7f3] disabled:opacity-50 sm:self-auto"
        >
          <LoaderCircle
            size={15}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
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

      {/* Reviews section */}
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

        {actionError && (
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
            <LoaderCircle size={18} className="animate-spin" />
            Loading customer reviews...
          </div>
        ) : isError ? (
          <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
            <AlertCircle size={25} className="text-red-500" />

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
            {/* Desktop table */}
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
                      Comment
                    </th>

                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Date
                    </th>

                    <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-[#77776f]">
                      Action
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
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-xs text-[#77776f]">
                          {formatDate(review.createdAt)}
                        </td>

                        <td className="px-6 py-5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(review)}
                            disabled={deleteMutation.isPending}
                            aria-label={`Delete review by ${review.username || "customer"}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#eeeeec] text-[#77776f] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile review cards */}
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

                      <button
                        type="button"
                        onClick={() => handleDelete(review)}
                        disabled={deleteMutation.isPending}
                        aria-label="Delete review"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#eeeeec] text-[#77776f] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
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
    </div>
  );
}