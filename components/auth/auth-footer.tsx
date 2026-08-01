import {
  ExternalLink,
  Globe2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type AuthFooterLink = {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  ariaLabel?: string;
};

export type AuthFooterProps = {
  /**
   * Texte principal affiché avant les liens légaux.
   */
  agreementText?: string;

  /**
   * Liens légaux affichés après le texte principal.
   */
  legalLinks?: readonly AuthFooterLink[];

  /**
   * Affiche ou masque le texte d’acceptation des conditions.
   */
  showAgreement?: boolean;

  /**
   * Affiche ou masque la ligne de sécurité.
   */
  showSecurityNotice?: boolean;

  /**
   * Texte de la ligne de sécurité.
   */
  securityNotice?: string;

  /**
   * Affiche ou masque le copyright.
   */
  showCopyright?: boolean;

  /**
   * Nom de la marque utilisé dans le copyright.
   */
  brandName?: string;

  /**
   * Année du copyright.
   * Par défaut, l’année courante est utilisée.
   */
  copyrightYear?: number;

  /**
   * Affiche ou masque le sélecteur de langue.
   */
  showLanguage?: boolean;

  /**
   * Langue affichée.
   */
  languageLabel?: string;

  /**
   * URL vers la page de sélection de langue.
   */
  languageHref?: string;

  /**
   * Variante d’affichage.
   */
  variant?: "default" | "compact" | "minimal";

  /**
   * Contenu personnalisé affiché avant le copyright.
   */
  children?: ReactNode;

  className?: string;
  agreementClassName?: string;
  linksClassName?: string;
  securityClassName?: string;
  copyrightClassName?: string;
};

const DEFAULT_LEGAL_LINKS: readonly AuthFooterLink[] = [
  {
    id: "terms",
    label: "Terms of Service",
    href: "/terms",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    href: "/privacy",
  },
];

function FooterLink({
  link,
}: {
  link: AuthFooterLink;
}) {
  const linkClassName = cn(
    "inline-flex items-center gap-1",
    "rounded-sm",
    "font-medium text-slate-600",
    "underline decoration-slate-300",
    "underline-offset-2",
    "transition-colors duration-200",
    "hover:text-violet-700",
    "hover:decoration-violet-400",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-violet-500/30",
  );

  if (link.external) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          link.ariaLabel ??
          `${link.label} opens in a new tab`
        }
        className={linkClassName}
      >
        <span>{link.label}</span>

        <ExternalLink
          aria-hidden="true"
          className="size-3"
          strokeWidth={1.8}
        />
      </a>
    );
  }

  return (
    <Link
      href={link.href}
      aria-label={link.ariaLabel}
      className={linkClassName}
    >
      {link.label}
    </Link>
  );
}

function LegalAgreement({
  agreementText,
  legalLinks,
  className,
  linksClassName,
}: {
  agreementText: string;
  legalLinks: readonly AuthFooterLink[];
  className?: string;
  linksClassName?: string;
}) {
  return (
    <div
      className={cn(
        "text-center",
        className,
      )}
    >
      <p className="text-[10px] leading-5 text-slate-400 min-[380px]:text-[11px]">
        {agreementText}
      </p>

      {legalLinks.length > 0 ? (
        <div
          className={cn(
            [
              "mt-1 flex flex-wrap",
              "items-center justify-center",
              "gap-x-2 gap-y-1",
              "text-[10px] leading-5",
              "min-[380px]:text-[11px]",
            ],
            linksClassName,
          )}
        >
          {legalLinks.map((link, index) => (
            <span
              key={link.id}
              className="inline-flex items-center gap-2"
            >
              <FooterLink link={link} />

              {index < legalLinks.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="text-slate-300"
                >
                  •
                </span>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SecurityNotice({
  text,
  compact,
  className,
}: {
  text: string;
  compact: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        [
          "flex items-center justify-center",
          "gap-2 text-center",
          "text-slate-500",
        ],
        compact
          ? "text-[9px] leading-4"
          : "text-[10px] leading-5 min-[380px]:text-[11px]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          [
            "flex shrink-0 items-center justify-center",
            "rounded-full",
            "bg-emerald-50 text-emerald-700",
          ],
          compact ? "size-6" : "size-7",
        )}
      >
        <ShieldCheck
          className={
            compact ? "size-3.5" : "size-4"
          }
          strokeWidth={2}
        />
      </span>

      <span>{text}</span>
    </div>
  );
}

function LanguageLink({
  label,
  href,
  compact,
}: {
  label: string;
  href: string;
  compact: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={`Change language. Current language: ${label}`}
      className={cn(
        [
          "inline-flex items-center justify-center",
          "gap-1.5 rounded-full",
          "border border-slate-200",
          "bg-white text-slate-600",
          "transition-colors duration-200",
          "hover:border-violet-200",
          "hover:bg-violet-50",
          "hover:text-violet-700",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/30",
        ],
        compact
          ? "min-h-8 px-2.5 text-[9px]"
          : "min-h-9 px-3 text-[10px]",
      )}
    >
      <Globe2
        aria-hidden="true"
        className={
          compact ? "size-3.5" : "size-4"
        }
        strokeWidth={1.9}
      />

      <span>{label}</span>
    </Link>
  );
}

export function AuthFooter({
  agreementText =
    "By continuing, you acknowledge that you have read and agree to Novera Bank’s legal terms.",
  legalLinks = DEFAULT_LEGAL_LINKS,
  showAgreement = true,
  showSecurityNotice = true,
  securityNotice =
    "Secure connection protected with bank-level encryption.",
  showCopyright = true,
  brandName = "Novera Bank",
  copyrightYear = new Date().getFullYear(),
  showLanguage = false,
  languageLabel = "English",
  languageHref = "/language",
  variant = "default",
  children,
  className,
  agreementClassName,
  linksClassName,
  securityClassName,
  copyrightClassName,
}: AuthFooterProps) {
  const isCompact = variant === "compact";
  const isMinimal = variant === "minimal";

  return (
    <footer
      className={cn(
        [
          "w-full",
          !isMinimal &&
            "border-t border-slate-100",
          isCompact
            ? "pt-4"
            : isMinimal
              ? "pt-0"
              : "pt-5",
        ],
        className,
      )}
    >
      {showAgreement ? (
        <LegalAgreement
          agreementText={agreementText}
          legalLinks={legalLinks}
          className={agreementClassName}
          linksClassName={linksClassName}
        />
      ) : null}

      {children ? (
        <div
          className={cn(
            "text-center",
            showAgreement
              ? isCompact
                ? "mt-3"
                : "mt-4"
              : "",
          )}
        >
          {children}
        </div>
      ) : null}

      {showSecurityNotice && !isMinimal ? (
        <SecurityNotice
          text={securityNotice}
          compact={isCompact}
          className={cn(
            showAgreement || children
              ? isCompact
                ? "mt-3"
                : "mt-4"
              : "",
            securityClassName,
          )}
        />
      ) : null}

      {(showCopyright || showLanguage) ? (
        <div
          className={cn(
            [
              "flex items-center",
              "justify-center gap-3",
              isCompact ? "mt-3" : "mt-4",
            ],
            showCopyright && showLanguage
              ? "flex-wrap"
              : "",
          )}
        >
          {showCopyright ? (
            <p
              className={cn(
                [
                  "text-center text-slate-400",
                  isCompact
                    ? "text-[9px] leading-4"
                    : "text-[10px] leading-5",
                ],
                copyrightClassName,
              )}
            >
              © {copyrightYear} {brandName}. All
              rights reserved.
            </p>
          ) : null}

          {showLanguage ? (
            <LanguageLink
              label={languageLabel}
              href={languageHref}
              compact={isCompact}
            />
          ) : null}
        </div>
      ) : null}

      {!isMinimal ? (
        <div
          aria-hidden="true"
          className={cn(
            [
              "mx-auto flex items-center",
              "justify-center gap-1.5",
              isCompact ? "mt-3" : "mt-4",
            ],
          )}
        >
          <LockKeyhole
            className="size-3 text-slate-300"
            strokeWidth={1.8}
          />

          <span className="text-[8px] font-semibold uppercase tracking-[0.12em] text-slate-300">
            Protected Banking Access
          </span>
        </div>
      ) : null}
    </footer>
  );
}

export default AuthFooter;