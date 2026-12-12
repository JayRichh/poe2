"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "~/components/ui/Button";

const Portal = ({ children }: { children: React.ReactNode }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(children, document.body);
};

export function ScrollToTopButton() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || 0;
      setShowScrollTop(scrollPos > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {showScrollTop && (
        <Portal>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            // Phones: sit above the AdSense anchor ad (up to ~100px) and the home indicator,
            // and away from the bottom-right thumb zone. Mounted once, in the client layout (PD.4).
            className="fixed bottom-[calc(7.5rem+env(safe-area-inset-bottom))] right-3 z-[200] sm:bottom-10 sm:right-10"
          >
            <Button
              onClick={scrollToTop}
              variant="secondary"
              size="sm"
              className="flex items-center gap-2 bg-background/50 hover:bg-background/80 border-border/50 hover:border-accent/50 shadow-lg backdrop-blur-sm transition-all"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
              Top
            </Button>
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  );
}
