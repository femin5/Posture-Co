import { ArrowDownRight, ArrowRight, MoveUpRight,} from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductGrid from "../components/ProductGrid";
import { useProducts } from "../hooks/useProduct";
import HomePageImage from "../assets/images/HomePageImage.jpg";
import HomePageImage1 from "../assets/images/HomePageImage1.jpg";

function HomePage() {
  const {
    data: products = [],
    isLoading,
    isError,
  } = useProducts();

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="bg-white">
      <Navbar />

      <main className="pt-[67px] min-[651px]:pt-[78px]">
        
        <section className="relative min-h-[480px] overflow-hidden bg-[#f5f2eb] sm:min-h-[560px] lg:min-h-[620px]">
          <img
            src={HomePageImage}
            alt="A thoughtfully designed modern workspace"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="relative z-10 flex min-h-[480px] items-center px-[7%] sm:min-h-[560px] lg:min-h-[620px]">
            <div className="max-w-sm">
              <p className="text-[14px] font-semibold uppercase tracking-[0.18em] text-white">
                Make space for your best work
              </p>

              <p className="mt-4 max-w-xs text-sm leading-7 text-white">
                Ergonomic essentials, thoughtfully made for the way you work
                and live.
              </p>

              <Link
                to="/products"
                className="mt-6 inline-flex items-center gap-5 bg-black px-6 py-4 text-xs font-semibold text-white transition-colors hover:bg-[#292929]"
              >
                Shop the collection
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <a
            href="#collection"
            aria-label="Scroll to collection"
            className="absolute bottom-6 right-7 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 text-white transition hover:bg-white/20 sm:bottom-8 sm:right-10"
          >
            <ArrowDownRight size={18} />
          </a>
        </section>
        <section
          id="collection"
          className="px-[5%] pb-16 pt-12 sm:px-[9%] sm:pb-20 sm:pt-16"
        >
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#74776c]">
                The collection
              </p>

              <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">
                Good work starts here.
              </h2>
            </div>

            <Link
              to="/products"
              className="mb-1 inline-flex shrink-0 items-center gap-2 border-b border-[#c8c8c0] pb-1 text-xs text-[#444740] transition-colors hover:text-[#858b7b]"
            >
              Explore everything
              <MoveUpRight size={15} />
            </Link>
          </div>

          {isLoading ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading products...
            </p>
          ) : isError ? (
            <p className="py-10 text-center text-sm text-red-600">
              Could not load products. Check that JSON Server is running.
            </p>
          ) : featuredProducts.length > 0 ? (
            <ProductGrid products={featuredProducts} />
          ) : (
            <p className="py-10 text-center text-sm text-gray-500">
              No products available yet.
            </p>
          )}
        </section>

        <section className="relative min-h-[420px] w-full overflow-hidden sm:min-h-[550px] lg:min-h-[680px]">
          <img
            src={HomePageImage1}
            alt="Modern ergonomic office workspace"
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

          <div className="relative z-10 flex min-h-[420px] items-center px-[7%] sm:min-h-[550px] lg:min-h-[680px]">
            <div className="max-w-lg text-white">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
                Designed with intention
              </p>

              <h2 className="mt-4 font-display text-3xl font-medium leading-tight sm:text-4xl lg:text-5xl">
                Your workspace should work for you.
              </h2>

              <p className="mt-5 max-w-sm text-sm leading-7 text-white/85 sm:text-base">
                The right details make all the difference. Discover pieces
                that bring comfort, calm, and a little more room to think.
              </p>

              <Link
                to="/products"
                className="mt-6 inline-flex items-center gap-3 border-b border-white/60 pb-2 text-xs transition-all hover:gap-5"
              >
                Find your fit
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 text-center sm:py-20">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
            A better everyday
          </p>

          <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
            Small changes.
            <br />
            <span className="text-[#858b7b]">
              More comfortable days.
            </span>
          </h2>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default HomePage;