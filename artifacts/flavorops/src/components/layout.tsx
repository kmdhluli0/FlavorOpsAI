import { useLocation, Link } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Store, 
  ChefHat, 
  LineChart, 
  Users, 
  Bike, 
  Mail, 
  BotMessageSquare,
  Bot
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, color: "text-primary" },
  { name: "Marketplace", href: "/marketplace", icon: Store, color: "text-secondary" },
  { name: "Operations", href: "/operations", icon: ChefHat, color: "text-accent" },
  { name: "Analytics", href: "/analytics", icon: LineChart, color: "text-[#39ff14]" },
  { name: "Customers", href: "/customers", icon: Users, color: "text-primary" },
  { name: "Delivery", href: "/delivery", icon: Bike, color: "text-secondary" },
  { name: "Email Auto", href: "/email", icon: Mail, color: "text-accent" },
  { name: "AI Report", href: "/ai-report", icon: BotMessageSquare, color: "text-[#39ff14]" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen w-full bg-background dark">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar shrink-0 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-primary tracking-tight">FlavorOps AI</span>
              <span className="text-[10px] text-accent uppercase font-bold tracking-wider">Welcome</span>
            </div>
          </div>
        </div>
        <div className="flex-1 py-4 flex flex-col gap-1 px-3">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href} className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50"
              )}>
                <item.icon className={cn("w-5 h-5", item.color)} />
                {item.name}
              </Link>
            )
          })}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
