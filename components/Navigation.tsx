"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

interface NavChild {
  href: string;
  label: string;
  desc: string;
}

interface NavGroup {
  label: string;
  children: NavChild[];
}

interface NavDirect {
  href: string;
  label: string;
}

type NavItem = NavGroup | NavDirect;

function isGroup(item: NavItem): item is NavGroup {
  return "children" in item;
}

const navItems: NavItem[] = [
  {
    label: "About",
    children: [
      { href: "/about", label: "About APRN", desc: "Mission, vision and institutional mandate" },
      { href: "/leadership", label: "Leadership", desc: "Executive team and advisory board" },
      { href: "/partnerships", label: "Partnerships", desc: "Strategic alliances and EITEP collaboration" },
    ],
  },
  {
    label: "Research",
    children: [
      { href: "/research", label: "Research", desc: "Reports, publications and policy analysis" },
      { href: "/insights", label: "Insights", desc: "Editorial commentary and industry perspectives" },
      { href: "/intelligence", label: "Intelligence", desc: "Market data, corridor tracking and briefings" },
    ],
  },
  {
    label: "Training",
    children: [
      { href: "/training", label: "Programmes", desc: "EITEP-partnered training and certifications" },
      { href: "/programs", label: "Initiatives", desc: "Strategic programs and institutional mandate" },
      { href: "/certification", label: "Certification", desc: "Professional credentials and pathways" },
      { href: "/talent", label: "Pipeline Talent", desc: "Apply for the Pipeline Talent Initiative" },
    ],
  },
  { href: "/events", label: "Events" },
  { href: "/contact", label: "Contact" },
];

function useGroupActive(group: NavGroup, pathname: string) {
  return group.children.some(
    (c) => pathname === c.href || pathname.startsWith(c.href + "/")
  );
}

function DesktopDropdown({
  group,
  pathname,
}: {
  group: NavGroup;
  pathname: string;
}) {
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const isActive = useGroupActive(group, pathname);
  const isOpen = hovering || focused;

  const scheduleClose = useCallback(() => {
    closeTimer.current = setTimeout(() => {
      setHovering(false);
      setFocused(false);
    }, 150);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const handleEnter = useCallback(() => {
    cancelClose();
    setHovering(true);
  }, [cancelClose]);

  return (
    <div
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={scheduleClose}
    >
      <button
        className={`group relative py-1.5 transition-colors duration-200 hover:text-gold-500 flex items-center gap-1.5 ${
          isActive ? "text-gold-500" : "text-slate-300"
        }`}
        onClick={() => setFocused((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setFocused(false);
        }}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {group.label}
        <i
          className={`fa-solid fa-chevron-down text-[8px] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
        {isActive && (
          <motion.span
            layoutId="nav-underline"
            className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-gold-500"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          />
        )}
        {!isActive && (
          <span className="absolute -bottom-0.5 left-0 h-0.5 w-0 bg-gold-500/40 transition-[width] duration-200 group-hover:w-full" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute top-full left-1/2 pt-3"
            style={{ transform: "translateX(-50%)" }}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            onMouseEnter={handleEnter}
            onMouseLeave={scheduleClose}
          >
            <div
              className="min-w-64 border border-white/[0.06] p-1.5"
              style={{
                background: "rgba(13, 36, 54, 0.97)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                boxShadow: "0 16px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(21,50,74,0.4)",
              }}
            >
              {group.children.map((child) => {
                const childActive =
                  pathname === child.href ||
                  pathname.startsWith(child.href + "/");
                return (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={() => { setHovering(false); setFocused(false); }}
                    className={`block px-4 py-3 border-l-2 group/item transition-all duration-150 ${
                      childActive
                        ? "bg-gold-500/10 border-gold-500"
                        : "border-transparent hover:bg-gold-500/[0.07] hover:border-gold-500/50"
                    }`}
                  >
                    <span
                      className={`block text-sm font-medium transition-colors duration-150 ${
                        childActive
                          ? "text-gold-500"
                          : "text-white group-hover/item:text-gold-500"
                      }`}
                    >
                      {child.label}
                    </span>
                    <span className="block text-xs text-slate-500 mt-0.5 leading-snug transition-colors duration-150 group-hover/item:text-slate-400">
                      {child.desc}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileAccordion({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate: () => void;
}) {
  const isActive = useGroupActive(group, pathname);
  const [expanded, setExpanded] = useState(isActive);

  return (
    <motion.div
      variants={{
        open: { opacity: 1, x: 0, transition: { duration: 0.22, ease: "easeOut" as const } },
        closed: { opacity: 0, x: -14 },
      }}
      className="border-b border-navy-800/60"
    >
      <button
        onClick={() => setExpanded((v) => !v)}
        className={`flex items-center justify-between w-full py-3.5 group ${
          isActive ? "text-gold-500" : "text-slate-300"
        }`}
        aria-expanded={expanded}
      >
        <span className="flex items-center gap-3">
          <motion.span
            className="w-0.75 h-4 bg-gold-500 rounded-full"
            initial={{ scaleY: 0, opacity: 0 }}
            animate={isActive ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <span className="text-sm font-medium group-hover:text-gold-500 transition-colors">
            {group.label}
          </span>
        </span>
        <i
          className={`fa-solid fa-chevron-down text-xs transition-all duration-200 ${
            expanded ? "rotate-180 text-gold-500" : "text-navy-700 group-hover:text-gold-500"
          }`}
        />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="pl-6 pb-3 flex flex-col gap-0.5">
              {group.children.map((child) => {
                const childActive =
                  pathname === child.href ||
                  pathname.startsWith(child.href + "/");
                return (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={onNavigate}
                    className={`flex items-center justify-between py-2.5 px-3 group/child transition-colors ${
                      childActive ? "bg-gold-500/[0.06]" : ""
                    }`}
                  >
                    <span>
                      <span
                        className={`block text-sm transition-colors ${
                          childActive
                            ? "text-gold-500 font-medium"
                            : "text-slate-400 group-hover/child:text-gold-500"
                        }`}
                      >
                        {child.label}
                      </span>
                      <span className="block text-xs text-slate-600 mt-0.5 leading-snug">
                        {child.desc}
                      </span>
                    </span>
                    <i
                      className={`fa-solid fa-arrow-right text-[10px] transition-all duration-200 group-hover/child:translate-x-0.5 ${
                        childActive ? "text-gold-500" : "text-navy-700 group-hover/child:text-gold-500"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const MotionLink = motion(Link);

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      id="header"
      className="fixed w-full z-50 anim-reveal-down"
      style={{
        background: scrolled ? "rgba(7, 27, 42, 0.97)" : "rgba(7, 27, 42, 0.55)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: scrolled
          ? "1px solid rgba(21, 50, 74, 0.9)"
          : "1px solid rgba(21, 50, 74, 0.4)",
        boxShadow: scrolled ? "0 4px 32px rgba(0,0,0,0.35)" : "none",
        transition: "background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease",
      }}
    >
      <div className="max-w-360 mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/images/logo.png"
            alt="African Pipeline Resource Network"
            width={999}
            height={453}
            className="h-10 w-auto"
            priority
          />
        </Link>

        <div className="hidden md:flex items-center gap-7 text-sm font-medium tracking-wide">
          {navItems.map((item) => {
            if (isGroup(item)) {
              return (
                <DesktopDropdown
                  key={item.label}
                  group={item}
                  pathname={pathname}
                />
              );
            }
            const isActive =
              pathname === item.href ||
              pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative py-1.5 transition-colors duration-200 hover:text-gold-500 ${
                  isActive ? "text-gold-500" : "text-slate-300"
                }`}
              >
                {item.label}
                {!isActive && (
                  <span className="absolute -bottom-0.5 left-0 h-0.5 w-0 bg-gold-500/40 transition-[width] duration-200 group-hover:w-full" />
                )}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-gold-500"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/login"
            className="hidden md:inline-flex px-4 py-2 text-sm font-medium text-slate-300 border border-navy-700/70 hover:border-gold-500/40 hover:text-gold-500 transition-all rounded-sm"
          >
            Member Portal
          </Link>
          <Link
            href="/membership"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-navy-900 bg-gold-500 hover:bg-gold-400 rounded-sm transition-all duration-200 shadow-[0_0_16px_rgba(212,160,23,0.3)] hover:shadow-[0_0_24px_rgba(212,160,23,0.5)] hover:gap-3"
          >
            Join Network
            <i className="fa-solid fa-arrow-right text-xs" />
          </Link>

          <button
            className="md:hidden relative w-10 h-10 flex flex-col justify-center items-center gap-1.5 rounded-sm hover:bg-navy-700/50 transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
          >
            <motion.span
              animate={open ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="block w-5 h-0.5 bg-white rounded-full origin-center"
            />
            <motion.span
              animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="block w-5 h-0.5 bg-white rounded-full origin-center"
            />
            <motion.span
              animate={open ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="block w-5 h-0.5 bg-white rounded-full origin-center"
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav-drawer"
            className="md:hidden overflow-hidden"
            style={{ borderTop: "1px solid rgba(21, 50, 74, 0.6)" }}
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <motion.div
              className="px-6 pt-3 pb-6 flex flex-col bg-navy-900/98 backdrop-blur-xl overflow-y-auto max-h-[calc(100dvh-5rem)]"
              initial="closed"
              animate="open"
              exit="closed"
              variants={{
                open: { transition: { staggerChildren: 0.055, delayChildren: 0.04 } },
                closed: {},
              }}
            >
              {navItems.map((item) => {
                if (isGroup(item)) {
                  return (
                    <MobileAccordion
                      key={item.label}
                      group={item}
                      pathname={pathname}
                      onNavigate={() => setOpen(false)}
                    />
                  );
                }
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <MotionLink
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    variants={{
                      open: { opacity: 1, x: 0, transition: { duration: 0.22, ease: "easeOut" as const } },
                      closed: { opacity: 0, x: -14 },
                    }}
                    className={`flex items-center justify-between py-3.5 border-b border-navy-800/60 last:border-0 group ${
                      isActive ? "text-gold-500" : "text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <motion.span
                        className="w-0.75 h-4 bg-gold-500 rounded-full"
                        initial={{ scaleY: 0, opacity: 0 }}
                        animate={isActive ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      />
                      <span className="text-sm font-medium group-hover:text-gold-500 transition-colors">
                        {item.label}
                      </span>
                    </span>
                    <i
                      className={`fa-solid fa-arrow-right text-xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-gold-500 ${
                        isActive ? "text-gold-500" : "text-navy-700"
                      }`}
                    />
                  </MotionLink>
                );
              })}

              <motion.div
                className="pt-5 flex flex-col gap-3"
                variants={{
                  open: { opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.38, ease: "easeOut" as const } },
                  closed: { opacity: 0, y: 8 },
                }}
              >
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="w-full px-5 py-3 text-sm font-medium text-slate-300 border border-navy-700 hover:border-gold-500/40 hover:text-gold-500 transition-all rounded-sm text-center"
                >
                  Member Portal
                </Link>
                <Link
                  href="/membership"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-5 py-3.5 text-sm font-semibold text-navy-900 bg-gold-500 hover:bg-gold-400 transition-colors rounded-sm shadow-[0_0_16px_rgba(212,160,23,0.3)]"
                >
                  Join Network
                  <i className="fa-solid fa-arrow-right text-xs" />
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
