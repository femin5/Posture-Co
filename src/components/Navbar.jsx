
import {
  Menu,
  ShoppingBag,
  UserRound,
  Heart,
  X,
} from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/images/Logo.png";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import SignOutModal from "./SignOutModal";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { cartItems } = useCart();
  const cartCount = cartItems.length;
  const wishlistCount = useSelector((state) => state.wishlist.items.length);
  const closeMenu = () => setMenuOpen(false);
  const location = useLocation();
  const isShopAllActive =
    location.pathname === "/products" && !location.search;

  const isChairsActive =
    location.pathname === "/products" &&
    new URLSearchParams(location.search).get("category") === "Chairs";

  const isDesksActive =
    location.pathname === "/products" &&
    new URLSearchParams(location.search).get("category") === "Desks";

  function handleLogout() {
    logout();
    closeMenu();
    setShowSignOutModal(false);
    navigate("/login");
  }

  function confirmSignOut() {
    handleLogout();
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 w-full">
        <div className="relative grid min-h-[78px] grid-cols-[1fr_2fr_1fr] items-center border-b border-[#eeeeec] bg-white px-[2.4%] max-[900px]:grid-cols-[1fr_auto_1fr] max-[900px]:px-[5%] max-[650px]:min-h-[67px] max-[650px]:px-[4%]">
          <button
            type="button"
            className="hidden h-[38px] w-[38px] items-center justify-self-start rounded-full text-[#252525] transition-colors hover:bg-[#eeece5] max-[900px]:inline-flex max-[650px]:h-[33px] max-[650px]:w-[33px]"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex items-center justify-self-start max-[900px]:justify-self-center"
            aria-label="Posture&Co home"
          >
            <img
              src={logo}
              alt="Posture&Co"
              className="block h-[65px] w-auto object-contain max-[900px]:h-[41px] max-[650px]:h-[37px] max-[650px]:max-w-[145px]"
            />
          </Link>

          <nav
            id="primary-navigation"
            className={`static col-start-2 flex flex-row items-center justify-center gap-[clamp(16px,2.4vw,36px)] max-[900px]:absolute max-[900px]:inset-x-0 max-[900px]:top-full max-[900px]:z-10 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-0 max-[900px]:border-b max-[900px]:border-[#e4e2db] max-[900px]:bg-[#fbfaf7] max-[900px]:px-[6%] max-[900px]:pb-[14px] max-[900px]:pt-2 ${
              menuOpen ? "max-[900px]:flex" : "max-[900px]:hidden"
            }`}
          >
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={navLinkClass}
            >
              Home
            </NavLink>


            <NavLink
              to="/products"
              end
              onClick={closeMenu}
              className={() => navLinkClass({ isActive: isShopAllActive })}
            >
              Shop All
            </NavLink>
            <NavLink
                to="/products?category=Chairs"
                onClick={closeMenu}
                className={() => navLinkClass({ isActive: isChairsActive })}
              >
                Chairs
            </NavLink>

            <NavLink
                to="/products?category=Desks"
                onClick={closeMenu}
                className={() => navLinkClass({ isActive: isDesksActive })}
              >
                Desks
              </NavLink>

            <NavLink
              to={isAuthenticated ? "/account" : "/login"}
              onClick={closeMenu}
              className={`${navLinkClass} hidden max-[900px]:block`}
            >
              {isAuthenticated ? "My account" : "Account"}
            </NavLink>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setShowSignOutModal(true)}
                className="hidden py-[13px] text-left text-xs font-bold uppercase text-[#252525] hover:text-ink max-[900px]:block"
              >
                Sign out
              </button>
            )}
          </nav>

          <div className="flex items-center justify-self-end gap-2 max-[900px]:gap-[6px] max-[650px]:gap-0">
            
            <Link
              to="/wishlist"
              className={`${iconLinkClass} max-[650px]:hidden`}
              aria-label={`Wishlist, ${wishlistCount} items`}
              title="Wishlist"
            >
              <Heart size={19} strokeWidth={1.7} />

              {isAuthenticated && wishlistCount > 0 && (
                <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-semibold leading-none text-white ring-2 ring-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>


            <Link
              to="/cart"
              className={iconLinkClass}
              aria-label={`Shopping bag, ${
                isAuthenticated ? cartCount : 0
              } unique products`}
            >
              <ShoppingBag size={19} strokeWidth={1.7} />

              {isAuthenticated && cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-semibold leading-none text-white ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated ? "/account" : "/login"}
              className={`${iconLinkClass} max-[650px]:hidden`}
              aria-label={
                isAuthenticated
                  ? "My account"
                  : "Sign in or create an account"
              }
              title={user?.fullName || "My account"}
            >
              <UserRound size={19} strokeWidth={1.7} />
            </Link>
          </div>
        </div>
      </header>

      {showSignOutModal && (
        <SignOutModal
          onCancel={() => setShowSignOutModal(false)}
          onConfirm={confirmSignOut}
        />
      )}
    </>
  );
}

const navLinkClass = ({ isActive }) =>
  `relative py-2 text-xs font-bold uppercase text-[#252525]
   after:absolute after:bottom-0 after:left-0 after:h-[2px]
   after:bg-[#252525] after:transition-all
   ${isActive ? "after:w-full" : "after:w-0"}`;

const iconLinkClass =
  "relative inline-flex h-[38px] w-[38px] items-center justify-center rounded-full text-[#252525] transition-colors hover:bg-[#eeece5] max-[650px]:h-[33px] max-[650px]:w-[33px]";

export default Navbar;
