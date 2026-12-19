import {
  Heart,
  Home,
  Info,
  LayoutPanelLeft,
  Popcorn,
  Search,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { name: "Home", path: "/", icon: Home },
  { name: "Search", path: "/search", icon: Search },
  { name: "Watchlist", path: "/watchlist", icon: Heart },
  { name: "Tv Shows", path: "/tv-shows", icon: Popcorn },
  { name: "Categories", path: "/categories", icon: LayoutPanelLeft },
  { name: "About", path: "/about", icon: Info },
];

const Sidebar = () => {
  const location = useLocation();
  return (
    <aside className="flex flex-col justify-center group fixed left-0 top-0 z-40 h-screen w-20 overflow-hidden bg-linear-to-r from-black/95 via-black/90 shadow-2xl transition-[width] duration-300 ease-in-out hover:w-60 focus-within:w-60">
      <nav className="flex flex-col gap-2 pt-10">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              aria-label={item.name}
              aria-current={isActive ? "page" : undefined}
              className={`group/item flex h-13 w-full items-center gap-6 px-7 whitespace-nowrap transition-all duration-200 hover:bg-white/10 hover:text-white ${isActive ? "text-white" : "text-gray-400"}`}
            >
              <Icon
                size={22}
                strokeWidth={2.3}
                className="shrink-0 transition-transform duration-200 group-hover/item:scale-110"
              />
              <span className="translate-x-2 text-[20px] font-semibold opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
