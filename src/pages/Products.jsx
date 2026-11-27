
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { useProducts } from "./hooks/UseProducts";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { addToCart } from "../app/features/cartSlice";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductGrid from "../components/ProductGrid";

const categories = ["All", "Chairs", "Desks", "Work Pods", "Accessories"];

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const dispatch = useDispatch();

  // Fetch products from JSON Server
    const {
      data: products = [],
      isLoading,
      isError,
    } = useProducts();

  // Read the selected category from the URL
  const requestedCategory = searchParams.get("category");

  const activeCategory = categories.includes(requestedCategory)
    ? requestedCategory
    : "All";

  // Filter products by category and search text
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" ||
        product.category === activeCategory;

      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${
          product.description || ""
        }`
          .toLowerCase()
          .includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, search]);

  function chooseCategory(category) {
    if (category === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[65vh]">
        <section
          className="px-[5%] pb-[65px] pt-6 sm:px-[9%] sm:pb-[95px] sm:pt-[39px]"
          aria-label="Product collection"
        >
          <div className="flex flex-col-reverse items-stretch gap-[15px] border-b border-line pb-[18px] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div
              className="flex flex-wrap gap-0.5 sm:gap-[7px]"
              aria-label="Filter by category"
            >
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`cursor-pointer rounded-[20px] border px-[11px] py-2 text-[9px] transition-colors sm:px-[14px] sm:py-[9px] sm:text-[10px] ${
                    activeCategory === category
                      ? "border-[#d8d8cf] bg-[#f1f0eb] text-ink"
                      : "border-transparent bg-transparent text-[#6c7066] hover:border-[#d8d8cf] hover:bg-[#f1f0eb] hover:text-ink"
                  }`}
                  onClick={() => chooseCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="flex h-[39px] w-full items-center gap-[9px] border border-[#e1dfd7] px-[11px] text-[#777a71] sm:w-[min(290px,100%)]">
              <Search size={17} />

              <input
                type="search"
                className="w-full border-0 bg-transparent text-[10px] text-ink outline-none placeholder:text-[#999b93]"
                placeholder="Search the collection"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search products"
              />

              <SlidersHorizontal size={16} className="flex-none" />
            </label>
          </div>

          {isLoading ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading products...
            </p>
          ) : isError ? (
            <p className="py-10 text-center text-sm text-red-600">
              Could not load products. Check that JSON Server is running.
            </p>
          ) : (
            <>
              <div className="flex justify-between py-5 text-[9px] text-[#82857b] sm:text-[10px]">
                <span>
                  {filteredProducts.length} thoughtfully made pieces
                </span>

                {search && (
                  <span>Results for “{search}”</span>
                )}
              </div>

              {filteredProducts.length > 0 ? (
                <ProductGrid
                  products={filteredProducts}
                  onAddToCart={(product) =>
                    dispatch(addToCart(product))
                  }
                />
              ) : (
                <p className="py-10 text-center text-sm text-gray-500">
                  No products found. Try another search or category.
                </p>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Products;
