import { useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Ban,
  CheckCircle2,
  Search,
  UserRound,
  X,
} from "lucide-react";

import apiClient from "../../services/apiClient";
import { dateLabel, money, StatusBadge } from "../utils/adminUtils";
import { useAdminConfirm } from "../hooks/useAdminConfirm";
import Pagination from "../components/Pagination";
import { usePagination } from "../hooks/usePagination";

export default function AdminCustomers() {
  const queryClient = useQueryClient();

  const {
    confirm,
    dialog: confirmDialog,
  } = useAdminConfirm();

  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const {
    data: customers = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () =>
      (await apiClient.get("/users")).data,
  });

  const { data: allOrders = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () =>
      (await apiClient.get("/orders")).data,
  });

  const blockMutation = useMutation({
    mutationFn: ({ customer, isBlocked }) =>
      apiClient.patch(`/users/${customer.id}`, { isBlocked }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-customers"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),
      ]);

      setSelectedCustomer(null);
    },
  });

  const filtered = useMemo(
    () =>
      customers.filter((customer) =>
        `${customer.fullName || ""} ${customer.email || ""} ${
          customer.id || ""
        }`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ),
    [customers, search]
  );

  // Pagination: 10 customers per page
  const pagination = usePagination(filtered, 10);

  function customerOrders(customer) {
    return allOrders
      .filter(
        (order) =>
          String(order.userId) === String(customer.id) ||
          order.customer?.email?.toLowerCase() ===
            customer.email?.toLowerCase()
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );
  }

  return (
    <div className="mx-auto max-w-[1450px]">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#778271]">
          Relationships
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          Customers
        </h1>

        <p className="mt-2 text-sm text-[#7a8176]">
          Customer profiles, contact details, purchase history and account access.
        </p>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <label className="flex h-11 items-center gap-2 rounded-xl border border-[#e2e6de] bg-white px-3 text-[#81887c]">
          <Search size={17} />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              pagination.setPage(1);
            }}
            placeholder="Search by name, email or customer ID"
            className="w-full bg-transparent text-xs outline-none placeholder:text-[#a2a89e]"
          />
        </label>

        <div className="flex h-11 items-center rounded-xl border border-[#e2e6de] bg-white px-4 text-xs text-[#7a8176]">
          {filtered.length} customers
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e7eae4] bg-white">
        {isLoading ? (
          <p className="p-10 text-center text-sm text-[#858c80]">
            Loading customers...
          </p>
        ) : isError ? (
          <p className="p-10 text-center text-sm text-red-600">
            Unable to load customers. Check JSON Server.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-[#fafbf9] text-[10px] uppercase tracking-wider text-[#81887c]">
                <tr>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Contact details</th>
                  <th className="px-5 py-3 font-medium">Orders</th>
                  <th className="px-5 py-3 font-medium">Total spend</th>
                  <th className="px-5 py-3 font-medium">Account</th>
                  <th className="px-5 py-3 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {pagination.pageItems.map((customer) => {
                  const orders = customerOrders(customer);

                  const spend = orders
                    .filter(
                      (order) =>
                        String(order.status).toLowerCase() !==
                        "cancelled"
                    )
                    .reduce(
                      (sum, order) =>
                        sum + (Number(order.total) || 0),
                      0
                    );

                  return (
                    <tr
                      key={customer.id}
                      className="border-t border-[#f0f1ed] text-xs"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8eee3] text-[#536b4a]">
                            <UserRound size={17} />
                          </span>

                          <div>
                            <p className="font-semibold">
                              {customer.fullName || "Unnamed customer"}
                            </p>

                            <p className="mt-1 text-[10px] text-[#8a9085]">
                              ID: {customer.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p>{customer.email || "No email"}</p>

                        <p className="mt-1 text-[10px] text-[#8a9085]">
                          {[
                            customer.city,
                            customer.postalCode,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "No address saved"}
                        </p>
                      </td>

                      <td className="px-5 py-4">{orders.length}</td>

                      <td className="px-5 py-4 font-semibold">
                        {money(spend)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            customer.isBlocked
                              ? "bg-red-50 text-red-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {customer.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() =>
                              setSelectedCustomer(customer)
                            }
                            className="rounded-lg border border-[#e2e6de] px-3 py-2 text-[10px] font-semibold hover:bg-[#f7f8f5]"
                          >
                            View profile
                          </button>

                          <button
                            onClick={async () => {
                              const next = !customer.isBlocked;

                              const accepted = await confirm(
                                `${next ? "Block" : "Unblock"} ${
                                  customer.fullName || customer.email
                                }?`,
                                `${next ? "Block" : "Unblock"} this customer?`
                              );

                              if (accepted) {
                                blockMutation.mutate({
                                  customer,
                                  isBlocked: next,
                                });
                              }
                            }}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                              customer.isBlocked
                                ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                : "border-red-100 text-red-600 hover:bg-red-50"
                            }`}
                            aria-label={
                              customer.isBlocked
                                ? "Unblock customer"
                                : "Block customer"
                            }
                          >
                            {customer.isBlocked ? (
                              <CheckCircle2 size={14} />
                            ) : (
                              <Ban size={14} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <p className="p-10 text-center text-sm text-[#858c80]">
                No customers found.
              </p>
            )}
          </div>
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#182019]/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#edf0e9] p-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a8176]">
                  Customer profile
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                  {selectedCustomer.fullName || "Customer"}
                </h2>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-2 hover:bg-[#f4f5f1]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f7f8f5] p-4">
                <p className="text-[10px] text-[#858c80]">
                  Email address
                </p>

                <p className="mt-2 break-all text-sm font-medium">
                  {selectedCustomer.email || "—"}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f8f5] p-4">
                <p className="text-[10px] text-[#858c80]">
                  Customer since
                </p>

                <p className="mt-2 text-sm font-medium">
                  {dateLabel(selectedCustomer.createdAt)}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f8f5] p-4 sm:col-span-2">
                <p className="text-[10px] text-[#858c80]">
                  Delivery address
                </p>

                <p className="mt-2 text-sm leading-6">
                  {[
                    selectedCustomer.address,
                    selectedCustomer.city,
                    selectedCustomer.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ") || "No saved address"}
                </p>
              </div>
            </div>

            <div className="px-6 pb-6">
              <h3 className="text-sm font-semibold">
                Order history ({customerOrders(selectedCustomer).length})
              </h3>

              <div className="mt-3 divide-y divide-[#edf0e9] rounded-xl border border-[#edf0e9]">
                {customerOrders(selectedCustomer).map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold">
                        Order #{order.id}
                      </p>

                      <p className="mt-1 text-[10px] text-[#858c80]">
                        {dateLabel(order.createdAt)} ·{" "}
                        {(order.items || []).length} product types
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.status} />
                      <span className="font-semibold">
                        {money(order.total)}
                      </span>
                    </div>
                  </div>
                ))}

                {customerOrders(selectedCustomer).length === 0 && (
                  <p className="p-5 text-xs text-[#858c80]">
                    No orders recorded for this customer.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {confirmDialog}
    </div>
  );
}