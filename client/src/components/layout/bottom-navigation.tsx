import { Home, MessageCircle, Mic, BookOpen, User } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: MessageCircle, label: "Chat", path: "/chat" },
    { icon: Mic, label: "Voice", path: "/voice" },
    { icon: BookOpen, label: "Journal", path: "/mood" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border">
      <div className="flex items-center justify-around py-4">
        {navItems.map(({ icon: Icon, label, path }) => (
          <Button
            key={path}
            variant="ghost"
            size="sm"
            className={`nav-item flex flex-col items-center space-y-1 p-2 ${
              location === path ? "active text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setLocation(path)}
            data-testid={`nav-${label.toLowerCase()}`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-xs">{label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
