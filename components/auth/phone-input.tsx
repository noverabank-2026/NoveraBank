"use client";

import {
  Check,
  ChevronDown,
  Phone,
  Search,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";

import {
  getCountryByCode,
  searchCountries,
  SUPPORTED_COUNTRIES,
} from "@/lib/auth/countries";
import { cn } from "@/lib/utils";

type PhoneInputProps = {
  value: string;
  onChange: (value: string) => void;
  countryCode: string;
  onCountryChange: (countryCode: string) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  countryName?: string;
  autoComplete?: string;
  className?: string;
};

const MAX_E164_DIGITS = 15;
const MAX_NATIONAL_DIGITS = 14;

function getDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function normalizeDialCode(dialCode?: string): string {
  if (!dialCode) {
    return "";
  }

  const digits = getDigits(dialCode);

  return digits ? `+${digits}` : "";
}

function normalizeNationalDigits(
  value: string,
  dialCode?: string,
): string {
  let digits = getDigits(value);
  const dialCodeDigits = getDigits(dialCode ?? "");

  /*
   * When the user pastes a complete international number,
   * remove the selected country's dialing code.
   *
   * Example:
   * +33 6 58 21 86 32 -> 658218632
   */
  if (
    dialCodeDigits &&
    digits.startsWith(dialCodeDigits) &&
    digits.length > dialCodeDigits.length
  ) {
    digits = digits.slice(dialCodeDigits.length);
  }

  /*
   * Remove the national trunk prefix when the international
   * dialing code is already selected.
   *
   * Example:
   * France: 06 58 21 86 32 -> +33658218632
   * Germany: 0151...       -> +49151...
   * United Kingdom: 07...  -> +447...
   */
  digits = digits.replace(/^0+/, "");

  return digits.slice(0, MAX_NATIONAL_DIGITS);
}

function buildInternationalNumber(
  nationalValue: string,
  dialCode?: string,
): string {
  const normalizedDialCode = normalizeDialCode(dialCode);
  const dialCodeDigits = getDigits(normalizedDialCode);

  const nationalDigits = normalizeNationalDigits(
    nationalValue,
    normalizedDialCode,
  );

  if (!nationalDigits) {
    return "";
  }

  if (!dialCodeDigits) {
    return `+${nationalDigits}`.slice(
      0,
      MAX_E164_DIGITS + 1,
    );
  }

  const availableNationalLength = Math.max(
    MAX_E164_DIGITS - dialCodeDigits.length,
    0,
  );

  const limitedNationalDigits = nationalDigits.slice(
    0,
    availableNationalLength,
  );

  return `+${dialCodeDigits}${limitedNationalDigits}`;
}

function getNationalNumber(
  value: string,
  dialCode?: string,
): string {
  if (!value) {
    return "";
  }

  const valueDigits = getDigits(value);
  const dialCodeDigits = getDigits(dialCode ?? "");

  if (
    dialCodeDigits &&
    valueDigits.startsWith(dialCodeDigits)
  ) {
    return valueDigits.slice(dialCodeDigits.length);
  }

  return valueDigits;
}

function formatNationalNumber(value: string): string {
  const digits = getDigits(value).slice(
    0,
    MAX_NATIONAL_DIGITS,
  );

  /*
   * Use small groups only for display.
   * The value sent to the form remains a clean E.164 number.
   */
  return digits.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

export function PhoneInput({
  value,
  onChange,
  countryCode,
  onCountryChange,
  label = "Phone number",
  placeholder = "Enter your phone number",
  searchPlaceholder = "Search country or dialing code",
  error,
  disabled = false,
  required = false,
  name = "phone",
  countryName = "countryCode",
  autoComplete = "tel-national",
  className,
}: PhoneInputProps) {
  const generatedId = useId();

  const inputId = `${generatedId}-input`;
  const selectorId = `${generatedId}-selector`;
  const listboxId = `${generatedId}-listbox`;
  const errorId = `${generatedId}-error`;

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] =
    useState(0);

  const selectedCountry = useMemo(
    () => getCountryByCode(countryCode),
    [countryCode],
  );

  const filteredCountries = useMemo(
    () => searchCountries(searchQuery),
    [searchQuery],
  );

  const nationalNumber = useMemo(
    () =>
      getNationalNumber(
        value,
        selectedCountry?.dialCode,
      ),
    [selectedCountry?.dialCode, value],
  );

  const displayedNationalNumber = useMemo(
    () => formatNationalNumber(nationalNumber),
    [nationalNumber],
  );

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setHighlightedIndex(0);

      return;
    }

    const timeoutId = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(
      event: globalThis.KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setIsOpen(false);
        phoneInputRef.current?.focus();
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );
    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, []);

  useEffect(() => {
    if (
      highlightedIndex >= filteredCountries.length
    ) {
      setHighlightedIndex(0);
    }
  }, [
    filteredCountries.length,
    highlightedIndex,
  ]);

  function handlePhoneChange(
    event: ChangeEvent<HTMLInputElement>,
  ): void {
    const rawValue = event.target.value;

    const internationalNumber =
      buildInternationalNumber(
        rawValue,
        selectedCountry?.dialCode,
      );

    onChange(internationalNumber);
  }

  function selectCountry(
    nextCountryCode: string,
  ): void {
    const nextCountry =
      getCountryByCode(nextCountryCode);

    const currentNationalNumber =
      getNationalNumber(
        value,
        selectedCountry?.dialCode,
      );

    onCountryChange(nextCountryCode);

    onChange(
      buildInternationalNumber(
        currentNationalNumber,
        nextCountry?.dialCode,
      ),
    );

    setIsOpen(false);
    setSearchQuery("");
    setHighlightedIndex(0);

    window.setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 0);
  }

  function handleSelectorKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ): void {
    if (
      event.key === "Enter" ||
      event.key === " " ||
      event.key === "ArrowDown"
    ) {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function handleSearchKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
  ): void {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      setHighlightedIndex((currentIndex) =>
        currentIndex >=
        filteredCountries.length - 1
          ? 0
          : currentIndex + 1,
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setHighlightedIndex((currentIndex) =>
        currentIndex <= 0
          ? Math.max(
              filteredCountries.length - 1,
              0,
            )
          : currentIndex - 1,
      );

      return;
    }

    if (
      event.key === "Enter" &&
      filteredCountries[highlightedIndex]
    ) {
      event.preventDefault();

      selectCountry(
        filteredCountries[highlightedIndex].code,
      );
    }
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full",
        className,
      )}
    >
      {/*
       * This hidden input contains the canonical E.164 value.
       *
       * Example:
       * +33658218632
       */}
      <input
        type="hidden"
        name={name}
        value={value}
      />

      <input
        type="hidden"
        name={countryName}
        value={countryCode}
      />

      <label
        htmlFor={inputId}
        className="mb-2 block text-[13px] font-semibold text-slate-800"
      >
        {label}

        {required ? (
          <span
            aria-hidden="true"
            className="ml-1 text-red-500"
          >
            *
          </span>
        ) : null}
      </label>

      <div
        className={cn(
          [
            "flex h-12 w-full items-stretch",
            "overflow-hidden rounded-[14px]",
            "border bg-white",
            "shadow-[0_2px_8px_rgba(15,23,42,0.04)]",
            "transition-colors duration-200",
            "focus-within:ring-2",
          ],
          error
            ? [
                "border-red-500",
                "focus-within:border-red-500",
                "focus-within:ring-red-500/15",
              ]
            : [
                "border-slate-300",
                "focus-within:border-blue-500",
                "focus-within:ring-blue-500/15",
              ],
          disabled &&
            "cursor-not-allowed bg-slate-100 opacity-70",
        )}
      >
        <button
          id={selectorId}
          type="button"
          disabled={disabled}
          aria-label="Select phone country code"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={
            isOpen ? listboxId : undefined
          }
          onClick={() => {
            setIsOpen(
              (currentValue) => !currentValue,
            );
          }}
          onKeyDown={handleSelectorKeyDown}
          className={[
            "flex shrink-0 items-center gap-2",
            "border-r border-slate-200 px-3",
            "text-left transition-colors",
            "hover:bg-slate-50",
            "focus-visible:outline-none",
            "disabled:cursor-not-allowed",
          ].join(" ")}
        >
          {selectedCountry ? (
            <>
              <span
                aria-hidden="true"
                className="text-[20px] leading-none"
              >
                {selectedCountry.flag}
              </span>

              <span className="text-[13px] font-semibold text-slate-800">
                {selectedCountry.dialCode}
              </span>
            </>
          ) : (
            <span className="text-[13px] font-medium text-slate-500">
              Code
            </span>
          )}

          <ChevronDown
            aria-hidden="true"
            className={cn(
              [
                "size-4 text-slate-400",
                "transition-transform duration-200",
              ],
              isOpen && "rotate-180",
            )}
            strokeWidth={2}
          />
        </button>

        <div className="relative min-w-0 flex-1">
          <Phone
            aria-hidden="true"
            className={[
              "pointer-events-none absolute",
              "left-3 top-1/2 size-[17px]",
              "-translate-y-1/2 text-slate-400",
            ].join(" ")}
            strokeWidth={1.9}
          />

          <input
            ref={phoneInputRef}
            id={inputId}
            type="tel"
            value={displayedNationalNumber}
            disabled={disabled}
            required={required}
            placeholder={placeholder}
            autoComplete={autoComplete}
            inputMode="numeric"
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : undefined
            }
            onChange={handlePhoneChange}
            className={[
              "h-full w-full min-w-0",
              "bg-transparent py-0 pl-9 pr-3",
              "text-[14px] font-medium",
              "text-slate-950",
              "placeholder:font-normal",
              "placeholder:text-slate-400",
              "focus:outline-none",
              "disabled:cursor-not-allowed",
            ].join(" ")}
          />
        </div>
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[12px] leading-5 text-red-600"
        >
          {error}
        </p>
      ) : null}

      {isOpen ? (
        <div
          className={[
            "absolute inset-x-0",
            "top-[calc(100%+8px)] z-50",
            "overflow-hidden rounded-[18px]",
            "border border-slate-200 bg-white",
            "shadow-[0_18px_55px_rgba(15,23,42,0.16)]",
          ].join(" ")}
        >
          <div className="border-b border-slate-100 p-3">
            <div className="relative">
              <Search
                aria-hidden="true"
                className={[
                  "pointer-events-none absolute",
                  "left-3.5 top-1/2 size-[18px]",
                  "-translate-y-1/2",
                  "text-slate-400",
                ].join(" ")}
                strokeWidth={1.9}
              />

              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                placeholder={searchPlaceholder}
                autoComplete="off"
                inputMode="search"
                onChange={(event) => {
                  setSearchQuery(
                    event.target.value,
                  );
                  setHighlightedIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                className={[
                  "h-11 w-full rounded-[12px]",
                  "border border-slate-200",
                  "bg-slate-50 pl-10 pr-10",
                  "text-[13px] text-slate-950",
                  "placeholder:text-slate-400",
                  "focus:border-blue-500",
                  "focus:bg-white focus:outline-none",
                  "focus:ring-2",
                  "focus:ring-blue-500/15",
                ].join(" ")}
              />

              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear country search"
                  onClick={() => {
                    setSearchQuery("");
                    setHighlightedIndex(0);
                    searchInputRef.current?.focus();
                  }}
                  className={[
                    "absolute right-2.5 top-1/2",
                    "flex size-7 -translate-y-1/2",
                    "items-center justify-center",
                    "rounded-full text-slate-400",
                    "transition-colors",
                    "hover:bg-slate-200",
                    "hover:text-slate-700",
                    "focus-visible:outline-none",
                    "focus-visible:ring-2",
                    "focus-visible:ring-blue-500",
                  ].join(" ")}
                >
                  <X
                    aria-hidden="true"
                    className="size-4"
                  />
                </button>
              ) : null}
            </div>
          </div>

          <div
            id={listboxId}
            role="listbox"
            aria-label="Phone country codes"
            className={[
              "max-h-[260px] overflow-y-auto",
              "overscroll-contain p-2",
            ].join(" ")}
          >
            {filteredCountries.length > 0 ? (
              filteredCountries.map(
                (country, index) => {
                  const isSelected =
                    selectedCountry?.code ===
                    country.code;

                  const isHighlighted =
                    highlightedIndex === index;

                  return (
                    <button
                      key={country.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => {
                        setHighlightedIndex(index);
                      }}
                      onClick={() => {
                        selectCountry(country.code);
                      }}
                      className={cn(
                        [
                          "flex w-full items-center",
                          "justify-between gap-3",
                          "rounded-[12px] px-3 py-2.5",
                          "text-left transition-colors",
                          "focus-visible:outline-none",
                          "focus-visible:ring-2",
                          "focus-visible:ring-blue-500",
                        ],
                        isHighlighted
                          ? "bg-blue-50"
                          : "hover:bg-slate-50",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="text-[21px] leading-none"
                        >
                          {country.flag}
                        </span>

                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium text-slate-900">
                            {country.name}
                          </span>

                          <span className="mt-0.5 block text-[11px] text-slate-500">
                            {country.code} ·{" "}
                            {country.dialCode}
                          </span>
                        </span>
                      </span>

                      {isSelected ? (
                        <Check
                          aria-hidden="true"
                          className="size-[18px] shrink-0 text-blue-600"
                          strokeWidth={2.4}
                        />
                      ) : null}
                    </button>
                  );
                },
              )
            ) : (
              <div className="px-4 py-8 text-center">
                <p className="text-[13px] font-medium text-slate-700">
                  No country found
                </p>

                <p className="mt-1 text-[12px] leading-5 text-slate-500">
                  Search by country name, ISO code or dialing
                  code.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5">
            <p className="text-center text-[10px] leading-4 text-slate-400">
              {SUPPORTED_COUNTRIES.length} supported countries
              across Europe, North America and Asia.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}