import { Link } from "@tanstack/react-router";

import { useSite } from "@/hooks/use-site";
import { formatPhone, whatsappLink } from "@/lib/links";
import { WhatsappIcon } from "./marks";
import { NAV, Wordmark } from "./site-header";
import { SocialLinks } from "./social-links";

export function SiteFooter() {
  const { categories, settings } = useSite();
  const chat = whatsappLink(settings?.whatsapp ?? "");
  return (
    <footer className="bg-ink text-chalk">
      <div className="shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.400fr_0.700fr_1.400fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-chalk/75">
            Turning real moments into timeless memories and powerful visual stories.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-display text-sm uppercase tracking-wide text-lime">Explore</h2>
          <ul className="mt-4 space-y-1">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="inline-block py-1.5 text-sm hover:text-lime">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Portfolio categories">
          <h2 className="font-display text-sm uppercase tracking-wide text-lime">Portfolio</h2>
          <ul className="mt-4 space-y-1">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to="/portfolio/$slug"
                  params={{ slug: category.slug }}
                  className="inline-block py-1.5 text-sm hover:text-lime"
                >
                  {category.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-sm uppercase tracking-wide text-lime">Say hello</h2>
          {chat && settings && (
            <a
              href={chat}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex min-h-11 items-center gap-3 text-sm hover:text-lime"
            >
              <WhatsappIcon className="text-lime" />
              {formatPhone(settings.whatsapp)}
            </a>
          )}
          <SocialLinks className="flex-col gap-y-0" />
        </div>
      </div>
      <div className="border-t border-chalk/15">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-chalk/70">
          <p>© {new Date().getFullYear()} Roumyaraj Chanda. All rights reserved.</p>
          <Link to="/admin" className="py-1 hover:text-lime">
            Studio login
          </Link>
        </div>
      </div>
    </footer>
  );
}
