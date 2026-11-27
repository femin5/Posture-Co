import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-[#f7f7f7] px-[7%] pb-5 pt-12 sm:pt-16 md:px-[9%]">
      {/* Main Footer */}
      <div className="grid grid-cols-1 gap-10 pb-10 sm:grid-cols-2 sm:gap-x-8 md:grid-cols-[1.5fr_0.7fr_1fr] md:gap-12 md:pb-12">
        
        {/* Brand Information */}
        <div>
          <Link
            to="/"
            className="font-display text-[28px] tracking-[-0.06em] text-[#20221e]"
          >
            Posture<span className="text-[#858b7b]">&amp;</span>Co
          </Link>

          <p className="mt-1 max-w-[290px] text-[11px] leading-[1.8] text-[#686b62]">
            Thoughtful furniture for better workdays, slower mornings,
            and everything in between.
          </p>
        </div>

        {/* Explore Links */}
        <div className="flex flex-col items-start gap-3">
          <h3 className="mb-2 text-sm font-medium text-[#292b26]">
            Explore
          </h3>

          <Link
            to="/products"
            className="text-[11px] text-[#55584f] transition-colors hover:text-black"
          >
            Shop all
          </Link>

          <Link
            to="/products?category=Chairs"
            className="text-[11px] text-[#55584f] transition-colors hover:text-black"
          >
            Chairs
          </Link>

          <Link
            to="/products?category=Desks"
            className="text-[11px] text-[#55584f] transition-colors hover:text-black"
          >
            Desks
          </Link>
        </div>

        {/* Brand Message */}
        <div>
          <h3 className="mb-5 text-sm font-medium text-[#292b26]">
            A note from us
          </h3>

          <p className="max-w-[290px] text-[11px] leading-[1.8] text-[#686b62]">
            Make yourself at home. Good things are made to be lived with.
          </p>

          <Link
            to="/products"
            className="mt-2 inline-flex items-center gap-2 text-[11px] text-[#4e5249] transition-colors hover:text-black"
          >
            Find your fit
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {/* Copyright */}
      <div className="flex flex-col gap-3 border-t border-[#d9d7cf] pt-5 text-[9px] text-[#85877f] sm:flex-row sm:items-center sm:justify-between">
        <span>
          © {new Date().getFullYear()} Posture&Co. All rights reserved.
        </span>

        <span className="sm:text-right">
          Made for more comfortable days.
        </span>
      </div>
    </footer>
  );
}

export default Footer;