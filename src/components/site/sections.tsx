import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Aperture,
  Camera,
  CircleArrowRight,
  Clapperboard,
  Film,
  Music,
  Pause,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import { useState, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import type { Category, MediaItem, Project } from "@/lib/site.functions";
import { cn } from "@/lib/utils";
import { Lightbox, type LightboxItem } from "./lightbox";
import { SectionTag, Spark } from "./marks";

const TICKER = [
  "Wedding photography",
  "Cinematic films",
  "Promotional videos",
  "Concert photography",
  "Event coverage",
  "Creative production",
];

function HeroLines() {
  return (
    <>
      <span className="block text-(length:--hero-big)">Capturing</span>
      <span className="block text-(length:--hero-big)">Moments.</span>
      <span className="block whitespace-nowrap text-(length:--hero-small)">Creating Stories.</span>
    </>
  );
}

export function Hero({ showreel }: { showreel: LightboxItem | null }) {
  const { settings } = useSite();
  const [playing, setPlaying] = useState<number | null>(null);
  const stats = [
    { value: settings?.events_count, label: "Events covered" },
    { value: settings?.clients_count, label: "Happy clients" },
    { value: settings?.videos_count, label: "Videos created" },
  ].filter((stat) => stat.value);
  const headline = "display leading-[1.12]";

  return (
    <section
      className="relative isolate overflow-hidden bg-royal pb-24 text-chalk lg:min-h-[min(54rem,calc(100svh_-_5rem))] lg:pb-28"
      style={
        {
          "--hero-big": "clamp(4.5rem, min(11.8vw, 19svh), 12.5rem)",
          "--hero-small": "clamp(2.45rem, min(6.7vw, 10.8svh), 7.1rem)",
        } as CSSProperties
      }
    >
      <div className="shell relative grid gap-10 pt-8 lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-10 lg:pt-10">
        <dl className="order-2 grid grid-cols-3 gap-4 lg:order-1 lg:block lg:space-y-7 lg:pt-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse border-chalk/40 lg:border-b lg:pb-5"
            >
              <dt className="mt-1 font-display text-xs uppercase tracking-wide">{stat.label}</dt>
              <dd className="font-display text-4xl tracking-wide lg:text-5xl">
                {stat.value?.replace(/\+$/, "")}
                {stat.value?.endsWith("+") && <sup className="ml-1 text-xl text-lime">+</sup>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="order-1 lg:order-2">
          <h1 className={cn(headline, "relative z-0 text-lime")}>
            <HeroLines />
          </h1>
          <div className="relative z-20 mt-6 max-w-md lg:mt-7">
            <p className="font-display text-lg uppercase tracking-wide">
              Professional Photography &amp; Videography
            </p>
            <p className="mt-2 text-base leading-relaxed text-chalk/90">
              Turning real moments into timeless memories and powerful visual stories.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="lime" size="site">
                <Link to="/portfolio">
                  Explore my work <CircleArrowRight />
                </Link>
              </Button>
              <Button asChild variant="onDark" size="site" className="bg-royal/70">
                <Link to="/contact">Let's connect</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* The headline's outline runs over the portrait, so type and person interlock. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 hidden gap-10 px-[clamp(1.250rem,4vw,3rem)] pt-10 lg:grid lg:grid-cols-[9rem_minmax(0,1fr)]"
        >
          <div />
          <div className={cn(headline, "stroke-lime")}>
            <HeroLines />
          </div>
        </div>
      </div>

      {settings?.hero_image_url && (
        <img
          src={settings.hero_image_url}
          alt="Photographer and filmmaker holding a cinema camera on his shoulder"
          width={1122}
          height={1503}
          fetchPriority="high"
          className="hero-rise relative z-[5] mx-auto -mb-24 mt-6 w-[88%] max-w-md object-contain object-bottom lg:absolute lg:bottom-0 lg:left-[calc(max(3rem,50vw_-_39rem)_+_11.5rem_+_var(--hero-big)*2.7)] lg:m-0 lg:h-[94%] lg:w-auto lg:max-w-[54%]"
        />
      )}

      {showreel && (
        <button
          type="button"
          onClick={() => setPlaying(0)}
          aria-label="Play a sample film"
          className="absolute bottom-28 right-6 z-20 cursor-pointer sm:right-12 lg:bottom-36 lg:right-[max(3rem,calc(50vw_-_39rem))]"
        >
          <span className="play-pulse isolate grid size-20 place-items-center rounded-full">
            <span className="grid size-20 place-items-center rounded-full border-4 border-royal bg-lime text-ink transition-transform hover:scale-105">
              <Play className="ml-1 size-7 fill-current" />
            </span>
          </span>
        </button>
      )}
      <Lightbox items={showreel ? [showreel] : []} index={playing} onIndexChange={setPlaying} />
    </section>
  );
}

export function Ticker() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="relative z-20 -mt-10 h-24 overflow-x-clip lg:-mt-14 lg:h-28">
      <div className="absolute inset-x-[-2%] top-2 rotate-[1.6deg] overflow-hidden bg-lime text-ink">
        <p className="sr-only">{TICKER.join(", ")}</p>
        <div
          aria-hidden="true"
          className="ticker-track flex w-max py-3.5 lg:py-4"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0">
              {[...TICKER, ...TICKER].map((text, i) => (
                <span
                  key={i}
                  className="flex items-center whitespace-nowrap font-display text-2xl uppercase lg:text-4xl"
                >
                  {text}
                  <Spark className="mx-6 size-5 lg:mx-8 lg:size-6" />
                </span>
              ))}
            </div>
          ))}
        </div>
        <Button
          variant="lime"
          size="icon"
          className="absolute inset-y-0 right-[2%] h-full w-14 rounded-none border-l-2 border-ink"
          aria-label={paused ? "Resume moving text" : "Pause moving text"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play /> : <Pause />}
        </Button>
      </div>
    </div>
  );
}

export function ServiceCards({ detailed = false }: { detailed?: boolean }) {
  const { categories } = useSite();
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, i) => {
        const blue = i % 2 === 1;
        return (
          <Link
            key={category.id}
            to="/portfolio/$slug"
            params={{ slug: category.slug }}
            className={cn(
              "reveal group flex flex-col p-5 text-chalk transition-colors focus-visible:outline-3 focus-visible:outline-lime",
              blue ? "bg-royal hover:bg-royal-deep" : "bg-coal hover:bg-ink",
            )}
          >
            <div className={cn("grid flex-1 content-start gap-4", blue && "order-2 pt-6")}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                <h3 className="display text-2xl leading-[1.2] xl:text-[1.7rem]">
                  {category.service_title}
                </h3>
                <span className="grid size-12 place-items-center rounded-full bg-lime text-ink transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="size-6" aria-hidden="true" />
                </span>
              </div>
              <p className="text-sm leading-relaxed text-chalk/85">{category.service_blurb}</p>
              <ul className={cn("grid gap-x-4 gap-y-1.5 text-sm", !detailed && "sm:grid-cols-2")}>
                {category.service_points.map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <Spark className="size-3 text-lime" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className={cn("aspect-[4/3] overflow-hidden bg-ink", blue ? "order-1" : "mt-6")}>
              {category.service_image_url && (
                <img
                  src={category.service_image_url}
                  alt=""
                  loading="lazy"
                  width={800}
                  height={600}
                  className="size-full object-cover object-[50%_22%] transition-transform duration-700 group-hover:scale-105"
                />
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function Services() {
  return (
    <section className="-mt-20 bg-charcoal pb-20 pt-32 text-chalk lg:pb-28 lg:pt-40">
      <div className="shell">
        <div className="grid items-end gap-6 lg:grid-cols-[11rem_minmax(0,1fr)_auto]">
          <SectionTag className="self-start lg:pt-3">What I do</SectionTag>
          <h2 className="display text-4xl sm:text-5xl lg:text-6xl">
            Visual stories.
            <br />
            Unforgettable experiences.
          </h2>
          <Button asChild variant="onDark" size="site" className="justify-self-start">
            <Link to="/services">
              All services <CircleArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-12">
          <ServiceCards />
        </div>
      </div>
    </section>
  );
}

const TILE_SPANS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-7",
  "lg:col-span-5",
];

export function CategoryTile({
  category,
  number,
  photosOnly = false,
  className,
}: {
  category: Category;
  number: number;
  photosOnly?: boolean;
  className?: string;
}) {
  return (
    <Link
      to="/portfolio/$slug"
      params={{ slug: category.slug }}
      search={photosOnly ? { show: "photos" } : {}}
      className={cn(
        "reveal group relative flex min-h-[26rem] flex-col justify-between overflow-hidden bg-charcoal p-6 text-chalk focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-royal lg:min-h-[32rem] lg:p-8",
        className,
      )}
    >
      {category.cover_url && (
        <img
          src={category.cover_url}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-105"
        />
      )}
      <span className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/20 to-ink/40" />
      <span className="absolute inset-x-0 bottom-0 h-2 origin-left scale-x-0 bg-lime transition-transform duration-500 group-hover:scale-x-100" />
      <span className="relative font-display text-xl text-lime">
        {String(number).padStart(2, "0")}
      </span>
      <span className="relative block">
        <span className="display block max-w-lg text-4xl leading-[1.120] lg:text-5xl">
          {category.title}
        </span>
        <span className="mt-3 block max-w-md text-sm leading-relaxed text-chalk/90">
          {category.description}
        </span>
        <span className="mt-6 inline-flex h-12 items-center gap-2 bg-chalk px-6 font-display text-sm uppercase tracking-wide text-ink transition-colors group-hover:bg-lime">
          {photosOnly ? "View photos" : "View projects"}{" "}
          <ArrowUpRight className="size-5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

export function CategoryGrid({ photosOnly = false }: { photosOnly?: boolean }) {
  const { categories } = useSite();
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {categories.map((category, i) => (
        <CategoryTile
          key={category.id}
          category={category}
          number={i + 1}
          photosOnly={photosOnly}
          className={TILE_SPANS[i % 6] ?? ""}
        />
      ))}
    </div>
  );
}

export function PortfolioSection() {
  return (
    <section className="bg-background py-20 lg:py-28">
      <div className="shell">
        <div className="mb-12 grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <h2 className="display text-5xl text-ink sm:text-7xl lg:text-8xl">
            My creative <span className="text-royal">portfolio</span>
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground lg:text-lg">
            A collection of moments, emotions, celebrations and visual stories.
          </p>
        </div>
        <CategoryGrid />
      </div>
    </section>
  );
}

const CRAFT = [
  { label: "Photography", Icon: Camera },
  { label: "Cinematography", Icon: Film },
  { label: "Direction", Icon: Clapperboard },
  { label: "Portraiture", Icon: Users },
  { label: "Colour & light", Icon: Aperture },
  { label: "Live music", Icon: Music },
  { label: "Storytelling", Icon: Sparkles },
];

export function AboutSection({ page = false }: { page?: boolean }) {
  const { settings } = useSite();
  const strengths = [
    { title: "Weddings", text: "Rituals, portraits and the quiet in-between." },
    { title: "Live events", text: "Concert stages, festivals and conferences." },
    { title: "Brand films", text: "Promotional work for screens of every size." },
  ];
  const Heading = page ? "h1" : "h2";
  return (
    <section className="grain bg-paper pt-20 text-ink lg:pt-24">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.050fr)_minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-8">
          <div className="lg:pb-16">
            <SectionTag className="[&>svg]:text-royal">Who I am</SectionTag>
            <Heading className="display mt-6 text-5xl xl:text-6xl">
              Creativity meets storytelling
            </Heading>
            <p className="mt-6 text-base leading-relaxed text-ink/80">{settings?.about_text}</p>
            {!page && (
              <Button asChild variant="onLight" size="site" className="mt-8">
                <Link to="/about">
                  Know more <CircleArrowRight />
                </Link>
              </Button>
            )}
          </div>
          <div className="relative flex min-h-[26rem] items-end justify-center">
            <div className="absolute inset-x-[10%] bottom-0 top-[14%] rounded-t-[2.5rem] border-[6px] border-b-0 border-lime bg-charcoal" />
            {settings?.about_image_url && (
              <img
                src={settings.about_image_url}
                alt="Photographer checking a shot on his camera"
                loading={page ? "eager" : "lazy"}
                width={932}
                height={1526}
                className="relative max-h-[38rem] w-auto max-w-full object-contain object-bottom"
              />
            )}
          </div>
          <div className="self-center lg:pb-16">
            <dl>
              {strengths.map((item) => (
                <div key={item.title} className="reveal border-b-4 border-royal py-5">
                  <dt className="font-display text-2xl uppercase">{item.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-ink/80">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <ul className="relative flex flex-wrap items-center justify-center gap-x-10 gap-y-6 rounded-t-3xl bg-charcoal px-8 py-9 text-chalk lg:justify-between">
          {CRAFT.map(({ label, Icon }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-2.5 font-display text-xs uppercase tracking-wide"
            >
              <Icon className="size-9 text-lime" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: "Understand the vision",
    text: "We talk through the day, the people and the feeling you want to keep.",
  },
  {
    title: "Plan the concept",
    text: "Locations, light, shot list and schedule come together before the camera does.",
  },
  {
    title: "Shoot & create",
    text: "Photo and film captured with care, then edited, graded and set to sound.",
  },
  {
    title: "Deliver the story",
    text: "Finished photographs and films, ready to share, print and watch again.",
  },
];

export function Process() {
  return (
    <section className="bg-charcoal py-20 text-chalk lg:py-28">
      <div className="shell">
        <h2 className="display max-w-4xl text-5xl lg:text-7xl">
          My creative <span className="text-lime">process</span>
        </h2>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={cn(
                "reveal flex min-h-80 flex-col justify-between p-6",
                i % 2 === 0 ? "bg-royal lg:mb-10" : "bg-coal lg:mt-10",
              )}
            >
              <span aria-hidden="true" className="font-display text-8xl leading-none text-lime">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <h3 className="display text-2xl leading-tight">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-chalk/85">{step.text}</p>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ProjectCard({
  project,
  wide = false,
  eager = false,
}: {
  project: Project;
  wide?: boolean;
  eager?: boolean;
}) {
  const { categories } = useSite();
  const category = categories.find((c) => c.id === project.category_id);
  return (
    <Link
      to="/work/$slug"
      params={{ slug: project.slug }}
      className="reveal group block focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-royal"
    >
      <span
        className={cn(
          "block overflow-hidden bg-charcoal",
          wide ? "aspect-[4/3] lg:aspect-[21/9]" : "aspect-[4/3]",
        )}
      >
        {project.cover_url && (
          <img
            src={project.cover_url}
            alt=""
            loading={eager ? "eager" : "lazy"}
            className="size-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
        )}
      </span>
      <span className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-5">
        <span>
          <span className={cn("display block", wide ? "text-3xl lg:text-5xl" : "text-3xl")}>
            {project.title}
          </span>
          <span className="mt-2 block text-sm text-current/75">
            {category?.title} / {project.year}
          </span>
        </span>
        <span className="inline-flex h-12 items-center gap-2 border border-royal bg-royal px-5 font-display text-sm uppercase tracking-wide text-chalk transition-colors group-hover:bg-lime group-hover:text-ink">
          View <span className="hidden sm:inline">project</span>{" "}
          <ArrowUpRight className="size-5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

export function FeaturedProjects() {
  const { projects } = useSite();
  const featured = projects.filter((p) => p.featured && p.published).slice(0, 5);
  const [first, ...rest] = featured;
  if (!first) return null;
  return (
    <section className="bg-background py-20 lg:py-28">
      <div className="shell">
        <h2 className="display mb-12 text-5xl lg:text-7xl">
          Featured <span className="text-royal">projects</span>
        </h2>
        <ProjectCard project={first} wide />
        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {rest.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  const { testimonials } = useSite();
  if (testimonials.length === 0) return null;
  return (
    <section className="grain bg-paper py-20 text-ink lg:py-28">
      <div className="shell">
        <h2 className="display max-w-4xl text-5xl lg:text-7xl">What people say about my work</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, i) => (
            <figure
              key={item.id}
              className={cn(
                "reveal flex flex-col justify-between gap-10 p-7 text-chalk",
                i % 2 === 1 ? "bg-royal" : "bg-charcoal",
              )}
            >
              <blockquote className="text-lg leading-relaxed">
                <Spark className="mb-5 size-8 text-lime" />
                {item.quote}
              </blockquote>
              <figcaption className="flex items-center gap-4">
                {item.photo_url && (
                  <img
                    src={item.photo_url}
                    alt=""
                    loading="lazy"
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-full border-2 border-lime object-cover"
                  />
                )}
                <span className="min-w-0">
                  <span className="block font-display text-lg uppercase tracking-wide">
                    {item.name}
                  </span>
                  <span className="block text-sm text-chalk/80">{item.project_category}</span>
                  {item.is_sample && (
                    <span className="mt-1.5 inline-block border border-lime px-2 py-0.5 text-xs text-lime">
                      Sample review
                    </span>
                  )}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Blue title band that opens every inner page. */
export function PageBand({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-royal pb-14 pt-10 text-chalk lg:pb-20 lg:pt-16">
      <div className="shell relative">
        <h1 className="display max-w-6xl text-6xl leading-[1.120] text-lime sm:text-7xl lg:text-9xl">
          {title}
        </h1>
        {text && (
          <p className="mt-5 max-w-xl text-base leading-relaxed text-chalk/90 lg:text-lg">{text}</p>
        )}
        {children}
      </div>
    </section>
  );
}

export function pickShowreel(
  videos: MediaItem[],
  showreelUrl: string | undefined,
): LightboxItem | null {
  if (showreelUrl) {
    return {
      id: "showreel",
      kind: "video",
      title: "Showreel",
      description: "",
      url: showreelUrl,
      poster_url: null,
    };
  }
  return videos[0] ?? null;
}
