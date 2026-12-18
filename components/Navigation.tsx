"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // On the home page, scroll to the section; from any other page, go home
  // first (the browser then jumps to the #hash once the page has rendered).
  const scrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    if (!isHome) {
      router.push(sectionId === "home" ? "/" : `/#${sectionId}`);
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navItems = ["About", "Projects", "Contact"];
  const resumeLinkClass = (extra: string) =>
    `${extra} transition-colors duration-200 ${
      pathname === "/resume" ? "text-fg" : "text-fg/85 hover:text-fg"
    }`;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "glass backdrop-blur-md shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <button
              onClick={() => scrollToSection("home")}
              className="group flex items-center cursor-pointer transition-opacity hover:opacity-90 md:translate-y-2"
            >
              <Image
                src="/images/ap-logo.png"
                alt="AP Logo"
                width={96}
                height={96}
                className="h-[72px] w-[72px] md:h-[80px] md:w-[80px] object-contain transition-all duration-300 [[data-theme=light]_&]:invert group-hover:drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]"
              />
            </button>
          </div>

          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-8">
              {navItems.map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item.toLowerCase())}
                  className="text-fg/85 hover:text-fg transition-colors duration-200"
                >
                  {item}
                </button>
              ))}
              <Link
                href="/resume"
                className={resumeLinkClass("")}
                aria-current={pathname === "/resume" ? "page" : undefined}
              >
                Resume
              </Link>
              <ThemeToggle />
            </div>
          </div>

          <div className="md:hidden flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg glass hover:bg-fg/10 transition-colors duration-200"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden glass overflow-hidden"
          >
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navItems.map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item.toLowerCase())}
                  className="block w-full text-left px-3 py-2 rounded-md text-fg/85 hover:text-fg hover:bg-fg/10 transition-colors duration-200"
                >
                  {item}
                </button>
              ))}
              <Link
                href="/resume"
                onClick={() => setIsMobileMenuOpen(false)}
                className={resumeLinkClass(
                  "block w-full text-left px-3 py-2 rounded-md hover:bg-fg/10"
                )}
                aria-current={pathname === "/resume" ? "page" : undefined}
              >
                Resume
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
