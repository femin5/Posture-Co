
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useProducts } from "../hooks/useProduct";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductGrid from "../components/ProductGrid";
import Pagination from "../components/Pagination";

const categories = [
  "All",
  "Chairs",
  "Desks",
  "Work Pods",
  "Accessories",
];

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);

  const productsPerPage = 8;

  const {
    data: products = [],
    isLoading,
    isError,
  } = useProducts();

  const requestedCategory = searchParams.get("category");

  const activeCategory = categories.includes(requestedCategory)
    ? requestedCategory
    : "All";

  // Filter products by category and search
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

  // Sort filtered products
  const sortedProducts = useMemo(() => {
    const result = [...filteredProducts];

    if (sortOrder === "low-to-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-to-low") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [filteredProducts, sortOrder]);

  // Calculate pagination from filtered and sorted products
  const totalPages = Math.ceil(
    sortedProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = sortedProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // Reset pagination when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, search, sortOrder]);

  function chooseCategory(category) {
    if (category === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[65vh] pt-[67px] min-[651px]:pt-[78px]">
        <section
          className="px-[5%] pb-[65px] pt-6 sm:px-[9%] sm:pb-[95px] sm:pt-[39px]"
          aria-label="Product collection"
        >
          {/* Filters, search and sorting */}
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

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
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
              </label>

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort products by price"
                className="h-[39px] w-full cursor-pointer border border-[#e1dfd7] bg-white px-3 text-[10px] text-[#55594f] outline-none sm:w-[175px]"
              >
                <option value="default">Sort: Recommended</option>
                <option value="low-to-high">
                  Price: Low to High
                </option>
                <option value="high-to-low">
                  Price: High to Low
                </option>
              </select>
            </div>
          </div>

          {/* Products */}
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
                  {sortedProducts.length} thoughtfully made pieces
                </span>

                {search && (
                  <span>Results for “{search}”</span>
                )}
              </div>

              {sortedProducts.length > 0 ? (
                <>
                  <ProductGrid products={currentProducts} />

                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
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
