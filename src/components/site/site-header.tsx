import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSite } from "@/hooks/use-site";
import { formatPhone, whatsappLink } from "@/lib/links";
import { cn } from "@/lib/utils";
import { StudioMark, WhatsappIcon } from "./marks";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/videos", label: "Videos" },
  { to: "/contact", label: "Contact" },
] as const;

export function Wordmark() {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-3 text-chalk"
      aria-label="Roumyaraj Chanda, home"
    >
      <StudioMark />
      <span className="leading-none">
        <span className="block font-display text-xl uppercase leading-none tracking-wide">
          Roumyaraj
        </span>
        <span
          className="mt-1 flex justify-between font-display text-xs uppercase leading-none"
          aria-hidden="true"
        >
          {"CHANDA".split("").map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { settings } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const chat = whatsappLink(settings?.whatsapp ?? "");

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 text-chalk transition-colors duration-300",
        scrolled ? "bg-charcoal" : "bg-royal",
      )}
    >
      <div className="shell flex h-20 items-center justify-between gap-6">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="font-display text-sm uppercase tracking-wide text-chalk transition-colors hover:text-lime data-[status=active]:text-lime"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {chat && settings && (
            <a
              href={chat}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3"
              aria-label={`Chat on WhatsApp, ${formatPhone(settings.whatsapp)}`}
            >
              <span className="grid size-11 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110">
                <WhatsappIcon />
              </span>
              <span className="hidden leading-tight 2xl:block">
                <span className="block text-xs">WhatsApp</span>
                <span className="font-display text-sm tracking-wide">
                  {formatPhone(settings.whatsapp)}
                </span>
              </span>
            </a>
          )}
          <Button asChild variant="lime" size="site" className="hidden sm:inline-flex">
            <Link to="/contact">Let's connect</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="onDark"
                size="icon"
                className="size-11 rounded-none lg:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-full border-0 bg-royal p-6 text-chalk sm:max-w-md [&>button]:hidden"
              aria-describedby={undefined}
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex justify-end">
                <SheetClose asChild>
                  <Button
                    variant="onDark"
                    size="icon"
                    className="size-11 rounded-none"
                    aria-label="Close menu"
                  >
                    <X />
                  </Button>
                </SheetClose>
              </div>
              <nav aria-label="Mobile" className="mt-6 flex flex-col gap-2">
                {NAV.map((item) => (
                  <SheetClose asChild key={item.to}>
                    <Link
                      to={item.to}
                      activeOptions={{ exact: item.to === "/" }}
                      className="display py-1 text-5xl text-chalk data-[status=active]:text-lime"
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
