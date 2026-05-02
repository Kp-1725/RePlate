import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Map as MapIcon,
  HeartHandshake,
  ClipboardList,
  Truck,
  ShieldAlert,
  LogOut,
  Leaf,
  Zap,
  Clock,
  Navigation,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const links = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: ["donor", "ngo", "volunteer", "admin"],
    },
    {
      href: "/map",
      label: "Map",
      icon: MapIcon,
      roles: ["donor", "ngo", "volunteer", "admin"],
    },
    {
      href: "/donate",
      label: "Donate Food",
      icon: HeartHandshake,
      roles: ["donor", "admin"],
    },
    {
      href: "/requests",
      label: "Requests",
      icon: ClipboardList,
      roles: ["ngo", "admin"],
    },
    {
      href: "/deliveries",
      label: "Deliveries",
      icon: Truck,
      roles: ["volunteer", "admin", "ngo", "donor"],
    },
    {
      href: "/foodbridge",
      label: "FoodBridge",
      icon: Zap,
      roles: ["ngo", "admin"],
    },
    {
      href: "/foodclock",
      label: "FoodClock",
      icon: Clock,
      roles: ["ngo", "admin"],
    },
    {
      href: "/expiry-route",
      label: "ExpiryRoute",
      icon: Navigation,
      roles: ["volunteer", "admin"],
    },
    { href: "/admin", label: "Admin", icon: ShieldAlert, roles: ["admin"] },
  ];

  const visibleLinks = links.filter((link) => link.roles.includes(user.role));

  return (
    <div className="flex flex-col h-full w-64 bg-card border-r border-card-border p-4">
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="bg-primary/20 p-2 rounded-xl text-primary">
          <Leaf className="w-6 h-6" />
        </div>
        <span className="text-xl font-bold text-foreground tracking-tight">
          RePlate
        </span>
      </div>

      <nav className="flex-1 space-y-1">
        {visibleLinks.map((link) => {
          const Icon = link.icon;
          const isActive =
            location === link.href || location.startsWith(link.href + "/");
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/80 hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-card-border">
        <div className="flex flex-col gap-2 mb-4 px-2">
          <span className="text-sm font-semibold text-foreground truncate">
            {user.name}
          </span>
          <span className="text-xs uppercase font-bold tracking-wider text-primary px-2 py-1 bg-primary/10 rounded-md w-fit">
            {user.role}
          </span>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start text-foreground/80"
          onClick={logout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Log Out
        </Button>
      </div>
    </div>
  );
}
