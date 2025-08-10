import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Menu, ChevronDown, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";
import { useTempAuth } from "@/contexts/TempAuthContext";
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const {
    user,
    logout
  } = useTempAuth();

  // Navigation for authenticated users
  const authenticatedNavigation = [{
    name: "Home",
    href: "/"
  }, {
    name: "Practicals",
    href: "/practicals"
  }, {
    name: "About",
    href: "/about"
  }, {
    name: "Contact",
    href: "/contact"
  }, {
    name: "Community",
    href: "/community"
  }];

  // Navigation for non-authenticated users
  const publicNavigation = [{
    name: "Home",
    href: "/"
  }, {
    name: "Practicals",
    href: "/practicals"
  }, {
    name: "About",
    href: "/about"
  }, {
    name: "Contact",
    href: "/contact"
  }];
  const navigation = user ? authenticatedNavigation : publicNavigation;

  // Features available only to authenticated users
  const authenticatedFeatures = [{
    name: "Code Editor",
    href: "/practicals"
  }, {
    name: "AI Assistant",
    href: "/practicals"
  }, {
    name: "Chat",
    href: "/community"
  }, {
    name: "Fan Wall",
    href: "/community"
  }, {
    name: "Polls",
    href: "/community"
  }, {
    name: "Profile Customization",
    href: "/community"
  }];

  // Features available to all users
  const publicFeatures = [{
    name: "Code Editor",
    href: "/practicals"
  }, {
    name: "About Deadpool",
    href: "/about"
  }, {
    name: "Get in Touch",
    href: "/contact"
  }];
  const features = user ? authenticatedFeatures : publicFeatures;
  const isActive = (path: string) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };
  const handleLogout = () => {
    logout();
  };
  return <nav className="bg-white dark:bg-gray-900 shadow-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl text-deadpool font-bold">Deadpool 3.0 LAB</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navigation.map(item => <Link key={item.name} to={item.href} className={cn("px-3 py-2 rounded-md text-sm font-medium transition-colors", isActive(item.href) ? "text-deadpool bg-deadpool/10" : "text-gray-700 dark:text-gray-300 hover:text-deadpool hover:bg-deadpool/5")}>
                {item.name}
              </Link>)}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-1 text-gray-700 dark:text-gray-300 hover:text-deadpool">
                  {user ? "Features" : "Explore"}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {features.map(feature => <DropdownMenuItem key={feature.name} asChild>
                    <Link to={feature.href} className="cursor-pointer">
                      {feature.name}
                    </Link>
                  </DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex items-center space-x-4">
              <ThemeToggle />
              
              {user ? <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {user.username}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu> : <div className="flex items-center space-x-2">
                  <Link to="/temp-login">
                    <Button variant="ghost" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link to="/temp-signup">
                    <Button size="sm" className="deadpool-btn">
                      Sign Up
                    </Button>
                  </Link>
                </div>}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <ThemeToggle />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col gap-4">
                  {navigation.map(item => <Link key={item.name} to={item.href} onClick={() => setIsOpen(false)} className={cn("px-3 py-2 rounded-md text-base font-medium transition-colors", isActive(item.href) ? "text-deadpool bg-deadpool/10" : "text-gray-700 dark:text-gray-300 hover:text-deadpool hover:bg-deadpool/5")}>
                      {item.name}
                    </Link>)}
                  
                  <div className="border-t pt-4">
                    <p className="px-3 py-2 text-sm font-medium text-gray-500">
                      {user ? "Features" : "Explore"}
                    </p>
                    {features.map(feature => <Link key={feature.name} to={feature.href} onClick={() => setIsOpen(false)} className="block px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-deadpool hover:bg-deadpool/5 rounded-md">
                        {feature.name}
                      </Link>)}
                  </div>

                  <div className="border-t pt-4">
                    {user ? <div className="space-y-2">
                        <p className="px-3 py-2 text-sm font-medium text-gray-500">
                          Welcome, {user.username}
                        </p>
                        <Button variant="ghost" onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }} className="w-full justify-start">
                          <LogOut className="h-4 w-4 mr-2" />
                          Logout
                        </Button>
                      </div> : <div className="space-y-2">
                        <Link to="/temp-login" onClick={() => setIsOpen(false)}>
                          <Button variant="ghost" className="w-full justify-start">
                            Login
                          </Button>
                        </Link>
                        <Link to="/temp-signup" onClick={() => setIsOpen(false)}>
                          <Button className="w-full deadpool-btn">
                            Sign Up
                          </Button>
                        </Link>
                      </div>}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>;
};
export default Navbar;