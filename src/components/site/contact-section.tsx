import { useServerFn } from "@tanstack/react-start";
import { format, parseISO } from "date-fns";
import { CalendarDays, CircleCheck, LoaderCircle } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSite } from "@/hooks/use-site";
import { enquirySchema, PROJECT_TYPES } from "@/lib/enquiry";
import { sendEnquiry } from "@/lib/enquiry.functions";
import { whatsappLink } from "@/lib/links";
import { WhatsappIcon } from "./marks";
import { SocialLinks } from "./social-links";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  eventDate: "",
  message: "",
  website: "",
};
type Field = keyof typeof EMPTY;

const control =
  "h-12 rounded-none border-chalk/40 bg-transparent text-base text-chalk shadow-none placeholder:text-chalk/60 focus-visible:ring-2 focus-visible:ring-lime md:text-base";

export function ContactSection({ page = false }: { page?: boolean }) {
  const { settings } = useSite();
  const send = useServerFn(sendEnquiry);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [dateOpen, setDateOpen] = useState(false);
  const chat = whatsappLink(
    settings?.whatsapp ?? "",
    "Hi Roumyaraj, I found your website and would like to talk about a project.",
  );
  const Heading = page ? "h1" : "h2";

  const set = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const { [field]: _removed, ...rest } = current;
      return rest;
    });
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    const parsed = enquirySchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field;
        next[field] ??= issue.message;
      }
      setErrors(next);
      const first = (Object.keys(EMPTY) as Field[]).find((field) => next[field]);
      if (first) document.getElementById(`enquiry-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const result = await send({ data: parsed.data });
      setStatus(result.ok ? "sent" : "failed");
      if (result.ok) setValues(EMPTY);
    } catch {
      setStatus("failed");
    }
  }

  const describe = (field: Field) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `enquiry-${field}-error` } : {};

  return (
    <section id="contact" className="overflow-hidden bg-royal py-16 text-chalk lg:py-24">
      <div className="shell grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.050fr)] lg:gap-16">
        <div className="flex flex-col">
          <Heading className="display text-6xl leading-[1.120] text-lime sm:text-7xl xl:text-8xl">
            Let's create something amazing.
          </Heading>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-chalk/90">
            Have a wedding, event, brand campaign or creative project in mind? Let's bring your
            vision to life.
          </p>
          {chat && (
            <Button asChild variant="onDark" size="site" className="mt-8 self-start">
              <a href={chat} target="_blank" rel="noreferrer">
                <WhatsappIcon /> Chat on WhatsApp
              </a>
            </Button>
          )}
          <SocialLinks className="mt-8" />
        </div>

        {status === "sent" ? (
          <div
            role="status"
            className="flex min-h-96 flex-col items-start justify-center bg-charcoal p-8 lg:p-12"
          >
            <CircleCheck className="size-14 text-lime" aria-hidden="true" />
            <p className="display mt-6 text-4xl">Enquiry sent.</p>
            <p className="mt-3 text-chalk/85">
              Thank you. Your message and project details have reached me.
            </p>
            <Button variant="onDark" size="site" className="mt-8" onClick={() => setStatus("idle")}>
              Send another
            </Button>
          </div>
        ) : (
          <form
            onSubmit={submit}
            noValidate
            className="relative grid gap-5 bg-charcoal p-6 sm:grid-cols-2 sm:p-8 lg:p-10"
          >
            <FormField id="name" label="Name" error={errors.name}>
              <Input
                id="enquiry-name"
                autoComplete="name"
                className={control}
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                {...describe("name")}
              />
            </FormField>
            <FormField id="email" label="Email" error={errors.email}>
              <Input
                id="enquiry-email"
                type="email"
                autoComplete="email"
                className={control}
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                {...describe("email")}
              />
            </FormField>
            <FormField id="phone" label="Phone number (optional)" error={errors.phone}>
              <Input
                id="enquiry-phone"
                type="tel"
                autoComplete="tel"
                className={control}
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                {...describe("phone")}
              />
            </FormField>
            <FormField id="projectType" label="Event / project type" error={errors.projectType}>
              <Select
                value={values.projectType}
                onValueChange={(value) => set("projectType", value)}
              >
                <SelectTrigger
                  id="enquiry-projectType"
                  className={`${control} data-[placeholder]:text-chalk/75 [&>svg]:text-lime [&>svg]:opacity-100`}
                  {...describe("projectType")}
                >
                  <SelectValue placeholder="Choose one" />
                </SelectTrigger>
                <SelectContent>
                  {PROJECT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField id="eventDate" label="Event date (optional)" error={errors.eventDate} wide>
              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="enquiry-eventDate"
                    type="button"
                    variant="onDark"
                    className="h-12 justify-between rounded-none border-chalk/40 px-3 text-base font-normal"
                  >
                    {values.eventDate
                      ? format(parseISO(values.eventDate), "d MMMM yyyy")
                      : "Pick a date"}
                    <CalendarDays className="text-lime" aria-hidden="true" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={values.eventDate ? parseISO(values.eventDate) : undefined}
                    disabled={{ before: new Date() }}
                    onSelect={(date) => {
                      set("eventDate", date ? format(date, "yyyy-MM-dd") : "");
                      setDateOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </FormField>
            <FormField id="message" label="Message" error={errors.message} wide>
              <Textarea
                id="enquiry-message"
                rows={5}
                className={`${control} h-auto min-h-32`}
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                {...describe("message")}
              />
            </FormField>
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="enquiry-website">Leave this empty</label>
              <input
                id="enquiry-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(e) => set("website", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Button
                type="submit"
                variant="lime"
                size="site"
                className="w-full"
                disabled={status === "sending"}
              >
                {status === "sending" && <LoaderCircle className="animate-spin" />}
                {status === "sending" ? "Sending" : "Send enquiry"}
              </Button>
              {status === "failed" && (
                <p role="alert" className="mt-4 border-l-4 border-lime pl-3 text-sm">
                  Your enquiry was not sent. Your details are still here, so please try again or use
                  WhatsApp.
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function FormField({
  id,
  label,
  error,
  wide = false,
  children,
}: {
  id: Field;
  label: string;
  error: string | undefined;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "grid gap-2 sm:col-span-2" : "grid content-start gap-2"}>
      <Label htmlFor={`enquiry-${id}`} className="text-sm text-chalk">
        {label}
      </Label>
      {children}
      {error && (
        <p id={`enquiry-${id}-error`} className="text-sm text-lime">
          {error}
        </p>
      )}
    </div>
  );
}
