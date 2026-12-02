
import { Heart, ArrowRight, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { removeFromWishlist } from "../app/features/wishlistSlice";
import useAuth from "../hooks/useAuth";

function Wishlist() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

 
  const visibleWishlistItems = isAuthenticated
    ? wishlistItems
    : [];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="min-h-[65vh] px-[5%] pb-16 pt-[84px] min-[651px]:pt-[120px] sm:px-[6%] lg:px-[9%]">
        <div className="mb-8 border-b border-line pb-6 sm:mb-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#85877f]">
            Your collection
          </p>

          <h1 className="mt-2 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Your wishlist
          </h1>

          <p className="mt-3 text-sm text-muted">
            {visibleWishlistItems.length === 1
              ? "1 thoughtfully chosen piece"
              : `${visibleWishlistItems.length} thoughtfully chosen pieces`}
          </p>
        </div>

        {visibleWishlistItems.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
            <Heart
              size={30}
              strokeWidth={1.3}
              className="text-[#85877f]"
            />

            <h2 className="mt-5 text-xl font-medium text-ink">
              Your wishlist is waiting
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
              Save the pieces you love and come back to them whenever you're ready.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-3 bg-green px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#2f352b]"
            >
              Explore the collection
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {visibleWishlistItems.map((product) => (
              <div key={product.id} className="relative min-w-0">
                <ProductCard product={product} />

                <button
                  type="button"
                  onClick={() =>
                    dispatch(removeFromWishlist(product.id))
                  }
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="mt-1 inline-flex items-center gap-2 py-2 text-[10px] text-[#73766d] transition-colors hover:text-red-600"
                >
                  <Trash2 size={13} />
                  Remove from wishlist
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Wishlist;
