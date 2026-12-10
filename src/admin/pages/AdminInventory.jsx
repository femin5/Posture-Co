import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  PackagePlus,
  Search,
  TrendingDown,
} from "lucide-react";

import useAdminInventory from "../hooks/useAdminInventory";
import Pagination from "../components/Pagination";
import { usePagination } from "../hooks/usePagination";

export default function AdminInventory() {
  const {
    products,
    isLoading,
    isError,
    updateStock,
    changeStock,
    addStock: addProductStock,
  } = useAdminInventory();

  const [search, setSearch] = useState("");
  const [quantityById, setQuantityById] = useState({});

  const filtered = useMemo(
    () =>
      products.filter((product) =>
        `${product.name} ${product.category} ${product.id}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ),
    [products, search]
  );

  // Pagination: 10 products per page
  const pagination = usePagination(filtered, 10);

  const low = products.filter(
    (product) =>
      Number(product.stock) > 0 && Number(product.stock) <= 5
  ).length;

  const out = products.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  function handleAddStock(product) {
    const quantity = Number(quantityById[product.id]);

    const added = addProductStock(product, quantity);

    if (!added) return;

    setQuantityById((previous) => ({
      ...previous,
      [product.id]: "",
    }));
  }

  return (
    <div className="mx-auto max-w-[1450px]">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#778271]">
          Stock control
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          Inventory
        </h1>

        <p className="mt-2 text-sm text-[#7a8176]">
          Monitor available units, replenish stock and identify products that need attention.
        </p>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <article className="flex items-center gap-4 rounded-2xl border border-[#e7eae4] bg-white p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6eee1] text-[#526d49]">
            <Boxes size={21} />
          </span>

          <div>
            <p className="text-xs text-[#7b8276]">Total SKUs</p>
            <p className="mt-1 text-2xl font-semibold">
              {products.length}
            </p>
          </div>
        </article>

        <article className="flex items-center gap-4 rounded-2xl border border-[#f1e5cf] bg-white p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff3dd] text-[#9a7540]">
            <TrendingDown size={21} />
          </span>

          <div>
            <p className="text-xs text-[#7b8276]">Low stock</p>
            <p className="mt-1 text-2xl font-semibold">{low}</p>
            <p className="mt-1 text-[10px] text-[#9a7540]">
              1–5 units remaining
            </p>
          </div>
        </article>

        <article className="flex items-center gap-4 rounded-2xl border border-[#f1dedd] bg-white p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0ef] text-[#b45d55]">
            <AlertTriangle size={21} />
          </span>

          <div>
            <p className="text-xs text-[#7b8276]">Out of stock</p>
            <p className="mt-1 text-2xl font-semibold">{out}</p>
            <p className="mt-1 text-[10px] text-[#b45d55]">
              0 units remaining
            </p>
          </div>
        </article>
      </section>

      <label className="mb-5 flex h-11 max-w-xl items-center gap-2 rounded-xl border border-[#e2e6de] bg-white px-3 text-[#81887c]">
        <Search size={17} />

        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            pagination.setPage(1);
          }}
          placeholder="Search inventory"
          className="w-full bg-transparent text-xs outline-none placeholder:text-[#a2a89e]"
        />
      </label>

      <div className="overflow-hidden rounded-2xl border border-[#e7eae4] bg-white">
        {isLoading ? (
          <p className="p-10 text-center text-sm text-[#858c80]">
            Loading inventory...
          </p>
        ) : isError ? (
          <p className="p-10 text-center text-sm text-red-600">
            Unable to load inventory. Check JSON Server.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#fafbf9] text-[10px] uppercase tracking-wider text-[#81887c]">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Availability</th>
                  <th className="px-5 py-3 font-medium">Adjust stock</th>
                  <th className="px-5 py-3 font-medium">Add quantity</th>
                </tr>
              </thead>

              <tbody>
                {pagination.pageItems.map((product) => {
                  const stock = Number(product.stock) || 0;

                  return (
                    <tr
                      key={product.id}
                      className="border-t border-[#f0f1ed] text-xs"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-11 rounded-lg border border-[#ecefe8] bg-[#f4f5f1] object-cover"
                          />

                          <div>
                            <p className="font-semibold">
                              {product.name}
                            </p>

                            <p className="mt-1 text-[10px] text-[#8a9085]">
                              SKU #{product.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[#687064]">
                        {product.category}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              stock <= 0
                                ? "bg-red-500"
                                : stock <= 5
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                            }`}
                          />

                          <span
                            className={`font-semibold ${
                              stock <= 0
                                ? "text-red-600"
                                : stock <= 5
                                  ? "text-amber-700"
                                  : "text-[#526d49]"
                            }`}
                          >
                            {stock <= 0
                              ? "Out of stock"
                              : stock <= 5
                                ? "Low stock"
                                : "In stock"}
                          </span>

                          <span className="text-[#858c80]">
                            ({stock})
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center rounded-lg border border-[#e2e6de]">
                          <button
                            type="button"
                            disabled={
                              stock <= 0 || updateStock.isPending
                            }
                            onClick={() => changeStock(product, -1)}
                            className="h-9 w-9 text-base hover:bg-[#f7f8f5] disabled:opacity-30"
                            aria-label={`Decrease ${product.name} stock`}
                          >
                            −
                          </button>

                          <span className="min-w-10 text-center font-semibold">
                            {stock}
                          </span>

                          <button
                            type="button"
                            disabled={updateStock.isPending}
                            onClick={() => changeStock(product, 1)}
                            className="h-9 w-9 text-base hover:bg-[#f7f8f5] disabled:opacity-30"
                            aria-label={`Increase ${product.name} stock`}
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={quantityById[product.id] ?? ""}
                            onChange={(event) =>
                              setQuantityById((previous) => ({
                                ...previous,
                                [product.id]: event.target.value,
                              }))
                            }
                            className="h-9 w-20 rounded-lg border border-[#dfe3da] px-2 text-xs outline-none focus:border-[#788b6d]"
                            placeholder="Qty"
                          />

                          <button
                            type="button"
                            disabled={
                              updateStock.isPending ||
                              !Number.isInteger(
                                Number(quantityById[product.id])
                              ) ||
                              Number(quantityById[product.id]) <= 0
                            }
                            onClick={() => handleAddStock(product)}
                            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#263329] px-3 text-[10px] font-semibold text-white disabled:opacity-40"
                          >
                            <PackagePlus size={14} /> Add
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
                No inventory items found.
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
    </div>
  );
}