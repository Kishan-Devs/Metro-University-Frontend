"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/public/mu-ts.png";
import LoginModal from "@/components/LoginModal";
import SignupModal from "@/components/SignupModal";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Course", href: "/#courses" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const openLogin = () => {
    setOpen(false);
    setLoginOpen(true);
  };

  const openSignup = () => {
    setOpen(false);
    setSignupOpen(true);
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm"
          : "bg-white/60 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Image
            src={logo}
            alt="EdCU Logo"
            width={70}
            height={70}
            priority
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl object-contain"
          />
          <h1 className="font-bold text-lg sm:text-xl text-slate-900">
            Metro University
          </h1>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-8 text-slate-700 font-medium">
          {LINKS.map(({ label, href }) => (
            <Link key={label} href={href} className="relative group py-1">
              {label}
              <span className="absolute left-0 -bottom-0.5 h-[2px] w-0 bg-green-600 transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </div>

        {/* Desktop Buttons */}
        <div className="hidden lg:flex items-center gap-4">
          <button
            onClick={openLogin}
            className="text-slate-700 hover:text-green-600 transition-colors duration-200 font-medium"
          >
            Login
          </button>

          <button
            onClick={openSignup}
            className="bg-green-600 hover:bg-green-700 active:scale-[0.98] transition-all duration-300 px-5 py-2.5 rounded-full text-white font-semibold shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30"
          >
            Sign Up
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="lg:hidden text-slate-800 p-1 -mr-1 transition-transform duration-200 active:scale-90"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-out ${
          open ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-white border-t border-slate-100 px-6 py-6 space-y-1 shadow-lg">
          {LINKS.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="block py-2.5 text-slate-700 font-medium hover:text-green-600 transition-colors duration-200"
            >
              {label}
            </Link>
          ))}

          <div className="pt-4 flex flex-col gap-3">
            <button
              onClick={openLogin}
              className="w-full py-3 border border-slate-200 rounded-full text-slate-700 font-medium hover:border-slate-300 hover:bg-slate-50 transition-colors duration-200"
            >
              Login
            </button>

            <button
              onClick={openSignup}
              className="w-full py-3 bg-green-600 hover:bg-green-700 transition-colors duration-200 rounded-full text-white font-semibold shadow-md"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>

      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
      {signupOpen && <SignupModal onClose={() => setSignupOpen(false)} />}
    </nav>
  );
}