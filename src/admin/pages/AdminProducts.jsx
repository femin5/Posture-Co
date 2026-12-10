import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";

import { useAdminProducts } from "../hooks/useAdminProducts";
import { useProductForm } from "../hooks/useProductForm";
import { useAdminConfirm } from "../hooks/useAdminConfirm";
import { usePagination } from "../hooks/usePagination";

import ProductFormModal from "../components/ProductFormModal";
import ProductTable from "../components/ProductTable";
import Pagination from "../components/Pagination";

const emptyForm = {
  name: "",
  category: "Chairs",
  price: "",
  stock: "",
  description: "",
  image: "",
  badge: "",
  active: true,
};

export default function AdminProducts() {
  const {
    products,
    isLoading,
    isError,
    saveMutation,
    deleteMutation,
    toggleMutation,
  } = useAdminProducts();

  const {
    confirm,
    dialog: confirmDialog,
  } = useAdminConfirm();

  const {
    form,
    fieldErrors,
    error,
    setError,
    updateForm,
    validateForm,
    resetForm,
  } = useProductForm(emptyForm);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [imageError, setImageError] = useState("");

  // Search and filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.id}`
          .toLowerCase()
          .includes(query);

      const active = product.active !== false;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && active) ||
        (statusFilter === "inactive" && !active);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, statusFilter]);

  // Pagination: 10 products per page
  const pagination = usePagination(filteredProducts, 10);

  // Open form to create a product
  function openCreate() {
    setEditingProduct(null);
    resetForm(emptyForm);
    setImageError("");
    setIsFormOpen(true);
  }

  // Open form to edit a product
  function openEdit(product) {
    setEditingProduct(product);

    resetForm({
      name: product.name || "",
      category: product.category || "Chairs",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? 0),
      description: product.description || "",
      image: product.image || "",
      badge: product.badge || "",
      active: product.active !== false,
    });

    setImageError("");
    setIsFormOpen(true);
  }

  // Close form and reset values
  function closeForm() {
    setIsFormOpen(false);
    setEditingProduct(null);
    resetForm(emptyForm);
    setImageError("");
  }

  // Validate and preview uploaded image
  function handleImage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Choose a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setImageError("Choose an image smaller than 1.5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateForm({
        target: {
          name: "image",
          value: String(reader.result || ""),
          type: "text",
        },
      });

      setImageError("");
    };

    reader.onerror = () => {
      setImageError("Unable to read this image.");
    };

    reader.readAsDataURL(file);
  }

  // Validate and save product
  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (imageError) {
      setError("Please select a valid product image.");
      return;
    }

    const validatedData = validateForm();

    if (!validatedData) return;

    saveMutation.mutate(
      {
        productId: editingProduct?.id,
        payload: validatedData,
      },
      {
        onSuccess: () => {
          closeForm();
        },
        onError: () => {
          setError(
            "Could not save this product. Check JSON Server and try again."
          );
        },
      }
    );
  }

  // Activate or deactivate a product
  async function handleToggle(product) {
    const active = product.active === false;

    const accepted = await confirm(
      `${active ? "Activate" : "Deactivate"} ${product.name}?`,
      `${active ? "Activate" : "Deactivate"} this product?`
    );

    if (accepted) {
      toggleMutation.mutate({ product, active });
    }
  }

  // Delete a product
  async function handleDelete(product) {
    const accepted = await confirm(
      `Delete ${product.name}? This action cannot be undone.`,
      "Delete this product?"
    );

    if (accepted) {
      deleteMutation.mutate(product.id);
    }
  }

  return (
    <div className="mx-auto max-w-[1450px]">
      {/* Page heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#778271]">
            Catalog
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            Products
          </h1>

          <p className="mt-2 text-sm text-[#7a8176]">
            Create products, update details and control availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#263329] px-4 text-xs font-semibold text-white transition hover:bg-[#3b4b3d] sm:self-auto"
        >
          <Plus size={16} />
          Add product
        </button>
      </div>

      {/* Search and status filter */}
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <label className="flex h-11 items-center gap-2 rounded-xl border border-[#e2e6de] bg-white px-3 text-[#81887c]">
          <Search size={17} />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              pagination.setPage(1);
            }}
            placeholder="Search products by name or category"
            className="w-full bg-transparent text-xs text-[#20251f] outline-none placeholder:text-[#a2a89e]"
          />
        </label>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            pagination.setPage(1);
          }}
          className="h-11 rounded-xl border border-[#e2e6de] bg-white px-3 text-xs outline-none"
        >
          <option value="all">All products</option>
          <option value="active">Active only</option>
          <option value="inactive">Inactive only</option>
        </select>
      </div>

      {/* Product table component (shows only the current page) */}
      <ProductTable
        products={pagination.pageItems}
        totalCount={filteredProducts.length}
        isLoading={isLoading}
        isError={isError}
        toggleMutation={toggleMutation}
        deleteMutation={deleteMutation}
        onToggle={handleToggle}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      {/* Page navigation */}
      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />

      {/* Create/edit product modal component */}
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={closeForm}
        editingProduct={editingProduct}
        form={form}
        updateForm={updateForm}
        fieldErrors={fieldErrors}
        error={error}
        imageError={imageError}
        handleImage={handleImage}
        handleSubmit={handleSubmit}
        saveMutation={saveMutation}
      />

      {/* Confirmation dialog */}
      {confirmDialog}
    </div>
  );
}