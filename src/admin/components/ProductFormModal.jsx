
import { ImagePlus, X } from "lucide-react";

export default function ProductFormModal({
  isOpen,
  onClose,
  editingProduct,
  form,
  updateForm,
  fieldErrors,
  error,
  imageError,
  handleImage,
  handleSubmit,
  saveMutation,
}) {
  if (!isOpen) return null;

  function inputClass(field) {
    return `h-11 rounded-lg border ${
      fieldErrors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-[#dfe3da] focus:border-[#788b6d]"
    } px-3 text-sm outline-none`;
  }

  function textareaClass(field) {
    return `rounded-lg border ${
      fieldErrors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-[#dfe3da] focus:border-[#788b6d]"
    } p-3 text-sm outline-none`;
  }

  function FieldError({ name }) {
    if (!fieldErrors[name]) return null;

    return (
      <p className="text-xs font-normal text-red-600" role="alert">
        {fieldErrors[name]}
      </p>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#182019]/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section className="my-6 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#edf0e9] p-5 sm:p-7">
          <div>
            <h2 className="text-xl font-semibold">
              {editingProduct ? "Edit product" : "Add a product"}
            </h2>

            <p className="mt-1 text-xs text-[#858c80]">
              Update the catalog details shown to customers.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="rounded-lg p-2 text-[#788073] hover:bg-[#f4f5f1]"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid gap-5 p-5 sm:p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid content-start gap-2 text-xs font-medium">
              Product name

              <input
                value={form.name}
                onChange={updateForm}
                name="name"
                aria-invalid={Boolean(fieldErrors.name)}
                className={inputClass("name")}
                placeholder="Enter the product name"
              />

              <FieldError name="name" />
            </label>

            <label className="grid content-start gap-2 text-xs font-medium">
              Category

              <select
                name="category"
                value={form.category}
                onChange={updateForm}
                aria-invalid={Boolean(fieldErrors.category)}
                className={`h-11 rounded-lg border ${
                  fieldErrors.category
                    ? "border-red-500"
                    : "border-[#dfe3da]"
                } bg-white px-3 text-sm outline-none focus:border-[#788b6d]`}
              >
                {[
                  "Chairs",
                  "Desks",
                  "Work Pods",
                  "Accessories",
                ].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <FieldError name="category" />
            </label>

            <label className="grid content-start gap-2 text-xs font-medium">
              Price (INR)

              <input
                name="price"
                type="number"
                min="1"
                step="1"
                value={form.price}
                onChange={updateForm}
                aria-invalid={Boolean(fieldErrors.price)}
                className={inputClass("price")}
                placeholder="Enter the price"
              />

              <FieldError name="price" />
            </label>

            <label className="grid content-start gap-2 text-xs font-medium">
              Available quantity

              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={updateForm}
                aria-invalid={Boolean(fieldErrors.stock)}
                className={inputClass("stock")}
                placeholder="Enter available quantity"
              />

              <FieldError name="stock" />
            </label>
          </div>

          <label className="grid content-start gap-2 text-xs font-medium">
            Description

            <textarea
              name="description"
              value={form.description}
              onChange={updateForm}
              rows={3}
              aria-invalid={Boolean(fieldErrors.description)}
              className={textareaClass("description")}
              placeholder="Describe the product..."
            />

            <FieldError name="description" />
          </label>

          <label className="grid content-start gap-2 text-xs font-medium">
            Badge (optional)

            <input
              name="badge"
              value={form.badge}
              onChange={updateForm}
              className={inputClass("badge")}
              placeholder="Enter a badge, e.g. Bestseller"
            />
          </label>

          {/* Product image and preview */}
          <div className="grid gap-4 sm:grid-cols-[140px_minmax(0,1fr)]">
            <div
              className={`flex h-32 items-center justify-center overflow-hidden rounded-xl border border-dashed ${
                fieldErrors.image
                  ? "border-red-500"
                  : "border-[#cfd7c8]"
              } bg-[#f7f8f5]`}
            >
              {form.image ? (
                <img
                  src={form.image}
                  alt="Product preview"
                  className="h-full w-full object-contain"
                />
              ) : (
                <ImagePlus
                  size={25}
                  className="text-[#929a8b]"
                />
              )}
            </div>

            <div className="flex flex-col justify-center gap-3">
              <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-[#dfe3da] px-4 py-2.5 text-xs font-semibold hover:bg-[#f7f8f5]">
                <ImagePlus size={15} />
                Upload image

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  className="hidden"
                />
              </label>

              <label className="grid gap-1 text-[10px] text-[#7c8377]">
                Or paste an image URL

                <input
                  name="image"
                  value={
                    form.image.startsWith("data:")
                      ? ""
                      : form.image
                  }
                  onChange={updateForm}
                  aria-invalid={Boolean(fieldErrors.image)}
                  className={`h-10 rounded-lg border ${
                    fieldErrors.image
                      ? "border-red-500"
                      : "border-[#dfe3da]"
                  } px-3 text-xs text-[#20251f] outline-none focus:border-[#788b6d]`}
                  placeholder="Enter the image URL"
                />
              </label>

              <FieldError name="image" />

              <p className="text-[10px] leading-4 text-[#8a9085]">
                Use small images (max 1.5 MB).
              </p>

              {imageError && (
                <p className="text-xs text-red-600" role="alert">
                  {imageError}
                </p>
              )}
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-lg bg-[#f7f8f5] p-3 text-xs">
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={updateForm}
              className="h-4 w-4 accent-[#526d49]"
            />

            Product is active and visible in the storefront
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#edf0e9] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-[#dfe3da] px-4 text-xs font-semibold"
            >
              Cancel
            </button>

            <button
              disabled={saveMutation.isPending}
              type="submit"
              className="h-10 rounded-lg bg-[#263329] px-5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {saveMutation.isPending
                ? "Saving..."
                : editingProduct
                  ? "Save changes"
                  : "Create product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
