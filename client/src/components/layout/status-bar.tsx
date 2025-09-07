import { Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

interface StatusBarProps {
  userName?: string;
}

export default function StatusBar({ userName = "User" }: StatusBarProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="flex justify-between items-center p-4 pt-12 bg-gradient-to-r from-primary to-accent text-primary-foreground">
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-400 rounded-full" data-testid="status-online"></div>
        <span className="text-sm font-medium" data-testid="text-status">AuraAI Online</span>
      </div>
      <div className="flex items-center space-x-3">
        <Button
          variant="ghost"
          size="sm"
          className="p-2 rounded-full hover:bg-white/20 transition-colors text-primary-foreground hover:text-primary-foreground"
          onClick={() => setLocation("/settings")}
          data-testid="button-settings"
        >
          <Settings className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="p-2 rounded-full hover:bg-white/20 transition-colors text-primary-foreground hover:text-primary-foreground"
          onClick={() => setLocation("/profile")}
          data-testid="button-profile"
        >
          <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center">
            <User className="w-3 h-3" />
          </div>
        </Button>
      </div>
    </div>
  );
}
