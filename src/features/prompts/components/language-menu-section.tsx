"use client";

import { Check } from "lucide-react";
import type { ReactElement } from "react";

import {
  MobileMenuClose,
  MobileMenuSection,
  mobileMenuItemClassName,
} from "@/components/layout/mobile-menu";
import { cn } from "@/utils/cn";

import { useLanguageSwitch } from "../hooks/use-language-switch";
import { LANGUAGE_LABELS, LANGUAGES } from "../utils/language";
import { getUiCopy } from "../utils/ui-copy";

/** The language choice for the mobile menu: every option visible, one tap to switch. */
function LanguageMenuSection(): ReactElement {
  const { language: activeLanguage, switchLanguage } = useLanguageSwitch();
  const copy = getUiCopy(activeLanguage);

  return (
    <MobileMenuSection title={copy.language} data-testid="mobile-menu-language">
      {LANGUAGES.map((language) => {
        const isActive = language === activeLanguage;

        return (
          <MobileMenuClose key={language} asChild>
            <button
              type="button"
              aria-current={isActive ? "true" : undefined}
              onClick={() => void switchLanguage(language)}
              className={cn(
                mobileMenuItemClassName,
                isActive && "bg-slate-900/5 font-medium text-slate-900",
              )}
              data-testid={`mobile-menu-language-${language}`}
            >
              <span
                className={cn(
                  "inline-flex h-7 w-9 items-center justify-center rounded-md text-xs font-semibold tracking-wider uppercase",
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-500",
                )}
                aria-hidden
              >
                {language}
              </span>
              <span lang={language} className="flex-1">
                {LANGUAGE_LABELS[language]}
              </span>
              {isActive ? (
                <Check className="size-5 text-slate-900" aria-hidden />
              ) : null}
            </button>
          </MobileMenuClose>
        );
      })}
    </MobileMenuSection>
  );
}

export { LanguageMenuSection };
