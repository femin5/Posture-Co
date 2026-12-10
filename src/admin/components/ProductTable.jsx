
import { Pencil, Trash2 } from "lucide-react";
import { money } from "../utils/adminUtils";

export default function ProductTable({
  products,
  isLoading,
  isError,
  toggleMutation,
  deleteMutation,
  onToggle,
  onEdit,
  onDelete,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e7eae4] bg-white">
      <div className="flex items-center justify-between border-b border-[#edf0e9] px-5 py-4">
        <p className="text-xs font-semibold">
          Product catalog{" "}
          <span className="ml-1 font-normal text-[#858c80]">
            ({products.length})
          </span>
        </p>

        <p className="hidden text-[10px] text-[#858c80] sm:block">
          Changes appear on the storefront after refresh.
        </p>
      </div>

      {isLoading ? (
        <p className="p-10 text-center text-sm text-[#858c80]">
          Loading products...
        </p>
      ) : isError ? (
        <p className="p-10 text-center text-sm text-red-600">
          Unable to load products. Check JSON Server.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#fafbf9] text-[10px] uppercase tracking-wider text-[#81887c]">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="border-t border-[#f0f1ed] text-xs"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-12 w-12 rounded-lg border border-[#ecefe8] bg-[#f4f5f1] object-cover"
                      />

                      <div>
                        <p className="font-semibold">
                          {product.name}
                        </p>

                        <p className="mt-1 text-[10px] text-[#8a9085]">
                          ID: {product.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-[#687064]">
                    {product.category}
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    {money(product.price)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={
                        Number(product.stock) <= 0
                          ? "font-semibold text-red-600"
                          : Number(product.stock) <= 5
                            ? "font-semibold text-amber-700"
                            : "text-[#5d6658]"
                      }
                    >
                      {product.stock ?? 0} units
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onToggle(product)}
                      disabled={toggleMutation.isPending}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                        product.active === false
                          ? "bg-gray-100 text-gray-600"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {product.active === false
                        ? "Inactive · Activate"
                        : "Active · Deactivate"}
                    </button>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e8e1] text-[#687064] hover:bg-[#f5f7f2]"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        disabled={deleteMutation.isPending}
                        aria-label={`Delete ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f0dedd] text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {products.length === 0 && (
            <p className="p-10 text-center text-sm text-[#858c80]">
              No products match your search.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
