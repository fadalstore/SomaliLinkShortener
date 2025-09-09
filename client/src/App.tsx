import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="bypass-tool-theme">
        <TooltipProvider>
          <div className="min-h-screen bg-background font-sans">
            {/* Header */}
            <header className="bg-card shadow-sm border-b border-border">
              <div className="max-w-4xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                      <Link2 className="text-primary-foreground text-lg" />
                    </div>
                    <div>
                      <h1 className="text-xl font-semibold text-foreground">
                        URL Bypass Tool
                      </h1>
                      <p className="text-sm text-muted-foreground">
                        Qalab Otomatik ah
                      </p>
                    </div>
                  </div>
                  <ThemeToggle />
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 py-8">
              <Router />
            </main>

            {/* Footer */}
            <footer className="bg-card border-t border-border mt-12">
              <div className="max-w-4xl mx-auto px-4 py-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    © 2024 URL Bypass Tool. Dhammaan xuquuqda way dhowran yihiin.
                  </p>
                  <div className="flex justify-center space-x-4 mt-2">
                    <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                      Privacy
                    </a>
                    <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                      Terms
                    </a>
                    <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                      Support
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
