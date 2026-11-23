"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/utils/cn";

/** Tailwind's `sm` breakpoint: from here up the header shows its controls inline. */
const DESKTOP_MEDIA_QUERY = "(min-width: 40rem)";

const ICON_BUTTON_CLASS_NAME =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-slate-700 transition duration-150 hover:bg-slate-900/5 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95";

/** A full-width, thumb-sized row. Shared by every link and button inside the menu. */
const mobileMenuItemClassName =
  "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-base text-slate-700 transition duration-150 hover:bg-slate-900/5 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:bg-slate-900/5 disabled:cursor-not-allowed disabled:opacity-50";

interface MobileMenuProps {
  children: ReactNode;
}

/**
 * The header's secondary controls on narrow screens: a burger button that opens a
 * full-screen menu. The close button sits exactly where the burger was, so the same
 * thumb position opens and closes it. Compose the body from `MobileMenuSection`s.
 */
function MobileMenu({ children }: MobileMenuProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  // The menu only exists below `sm`; don't leave it covering a window that grew past it.
  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);

    function handleChange(event: MediaQueryListEvent): void {
      if (event.matches) {
        setIsOpen(false);
      }
    }

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className={cn(ICON_BUTTON_CLASS_NAME, "sm:hidden")}
        data-testid="mobile-menu-trigger"
      >
        <Menu className="size-5" aria-hidden />
      </SheetTrigger>

      <SheetContent
        side="top"
        showCloseButton={false}
        aria-describedby={undefined}
        className="gap-0 overflow-y-auto shadow-none data-[side=top]:h-dvh data-[side=top]:border-b-0 motion-reduce:animate-none"
        data-testid="mobile-menu"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex shrink-0 items-center justify-between px-4 py-4">
          <SheetClose asChild>
            <Link
              href="/"
              className="rounded-md focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
            >
              <Image
                src="/Inktrospect-font-logo-04.svg"
                alt="Inktrospect"
                width={326}
                height={93}
                // A small vector logo; the image optimizer would only rasterize it.
                unoptimized
                className="h-8 w-auto"
              />
            </Link>
          </SheetClose>
          <SheetClose
            aria-label="Close menu"
            className={ICON_BUTTON_CLASS_NAME}
            data-testid="mobile-menu-close"
          >
            <X className="size-5" aria-hidden />
          </SheetClose>
        </div>
        <div className="flex flex-1 flex-col gap-8 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface MobileMenuSectionProps extends ComponentProps<"section"> {
  title: string;
}

/** A titled group of rows inside the mobile menu. */
function MobileMenuSection({
  title,
  className,
  children,
  ...props
}: MobileMenuSectionProps): ReactElement {
  return (
    <section className={cn("flex flex-col gap-1", className)} {...props}>
      <h2 className="px-3 pb-1 text-xs font-medium tracking-wide text-slate-500 uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Closes the menu when its child is activated. Wrap rows that navigate or apply a choice. */
const MobileMenuClose = SheetClose;

export {
  MobileMenu,
  MobileMenuClose,
  MobileMenuSection,
  mobileMenuItemClassName,
};
