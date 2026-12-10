
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  Users,
  MessageSquare,
} from "lucide-react";

import logo from "../../assets/images/Logo.png";
import { signOutAdmin } from "../services/adminAuth";

const links = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/admin/products",
    label: "Products",
    icon: Package,
  },
  {
    to: "/admin/orders",
    label: "Orders",
    icon: ClipboardList,
  },
  {
    to: "/admin/customers",
    label: "Customers",
    icon: Users,
  },
  {
    to: "/admin/inventory",
    label: "Inventory",
    icon: Boxes,
  },
  {
    to: "/admin/reviews",
    label: "Reviews",
    icon: MessageSquare,
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  function handleLogout() {
    signOutAdmin();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-white-100 text-[#252525]">
      
      <aside className="border-b border-[#dcdcd8] bg-white-100 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[250px] lg:flex-col lg:border-b-0 lg:border-r">
       
        <div className="flex h-[78px] items-center justify-between border-b border-[#eeeeec] px-6">
          <NavLink
            to="/admin"
            aria-label="Posture&Co admin dashboard"
            className="inline-flex items-center"
          >
            <img
              src={logo}
              alt="Posture&Co"
              className="h-[55px] w-auto object-contain"
            />
          </NavLink>

          <Activity
            size={18}
            strokeWidth={1.6}
            className="text-[#77776f] lg:hidden"
          />
        </div>

        {/* Navigation */}
        <div className="px-4 pb-2 pt-6">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#85857d]">
            Store management
          </p>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-x-visible">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                  isActive
                    ? "bg-[#f5f2eb] text-[#252525]"
                    : "text-[#66665f] hover:bg-[#f8f7f3] hover:text-[#252525]"
                }`
              }
            >
              <Icon size={17} strokeWidth={1.7} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="hidden border-t border-[#eeeeec] p-4 lg:block">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-xs font-bold uppercase tracking-[0.06em] text-[#66665f] transition-colors hover:bg-[#f5f2eb] hover:text-[#252525]"
          >
            <LogOut size={17} strokeWidth={1.7} />
            Sign out
          </button>

          <p className="px-3 pb-1 pt-4 text-[10px] tracking-wide text-[#92928a]">
            POSTURE&CO · ADMIN
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex shrink-0 items-center gap-2 border-t border-[#eeeeec] px-5 py-3 text-xs font-bold uppercase tracking-wide text-[#66665f] hover:bg-[#f5f2eb] lg:hidden"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <div className="min-w-0 lg:ml-[250px]">
        <header className="sticky top-0 z-30 flex min-h-[78px] items-center justify-between border-b border-[#eeeeec] bg-white/95 px-5 backdrop-blur sm:px-8 lg:px-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#85857d]">
              Posture&Co
            </p>

            <p className="mt-1 text-xs font-semibold text-[#252525]">
              Administration
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-semibold text-[#252525]">
                Administrator
              </span>

              <span className="mt-1 block text-[10px] text-[#85857d]">
                Store management
              </span>
            </span>

            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f2eb] text-xs font-bold text-[#252525]">
              AD
            </span>
          </div>
        </header>

        <main className="min-h-[calc(100vh-78px)] bg-white px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
