
import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import logo from "../assets/images/Logo.png";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const cartCount = useSelector((state) =>
    state.cart.reduce((count, item) => count + item.quantity, 0),
  );

  const closeMenu = () => setMenuOpen(false);

  return (
    <header>
      <div className="relative z-[4] grid min-h-[78px] grid-cols-[1fr_2fr_1fr] items-center border-b border-[#eeeeec] bg-white px-[2.4%] max-[900px]:grid-cols-[1fr_auto_1fr] max-[900px]:px-[5%] max-[650px]:min-h-[67px] max-[650px]:px-[4%]">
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
          <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/products" onClick={closeMenu} className={navLinkClass}>
            Shop all
          </NavLink>

          <NavLink
            to="/products?category=Chairs"
            onClick={closeMenu}
            className={navLinkClass}
          >
            Chairs
          </NavLink>

          <NavLink
            to="/products?category=Desks"
            onClick={closeMenu}
            className={navLinkClass}
          >
            Desks
          </NavLink>

          <NavLink
            to="/login"
            onClick={closeMenu}
            className={`${navLinkClass} hidden max-[900px]:block`}
          >
            Account
          </NavLink>
        </nav>

        <div className="flex items-center justify-self-end gap-2 max-[900px]:gap-[6px] max-[650px]:gap-0">
          <Link
            to="/products"
            className={iconLinkClass}
            aria-label="Browse products"
          >
            <Search size={19} strokeWidth={1.7} />
          </Link>

          <Link
            to="/login"
            className={`${iconLinkClass} max-[650px]:hidden`}
            aria-label="Sign in or create an account"
          >
            <UserRound size={19} strokeWidth={1.7} />
          </Link>

          <Link
            to="/cart"
            className={iconLinkClass}
            aria-label={`Shopping bag, ${cartCount} items`}
          >
            <ShoppingBag size={19} strokeWidth={1.7} />
            <span className="absolute -right-0.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-green px-1 text-[9px] text-white">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

const navLinkClass = ({ isActive }) =>
  `relative whitespace-nowrap py-[10px] text-xs font-bold uppercase text-[#252525] transition-colors hover:text-ink max-[900px]:py-[13px] max-[900px]:after:hidden ${
    isActive
      ? "after:absolute after:bottom-[3px] after:left-0 after:right-0 after:h-[2px] after:bg-[#252525] after:content-['']"
      : ""
  }`;

const iconLinkClass =
  "relative inline-flex h-[38px] w-[38px] items-center justify-center rounded-full text-[#252525] transition-colors hover:bg-[#eeece5] max-[650px]:h-[33px] max-[650px]:w-[33px]";

export default Navbar;
