"use client";

import {
  Check,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  getCountryByCode,
  searchCountries,
  SUPPORTED_COUNTRIES,
} from "@/lib/auth/countries";
import { cn } from "@/lib/utils";

type CountrySelectorProps = {
  value: string;
  onChange: (countryCode: string) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  name?: string;
};

export function CountrySelector({
  value,
  onChange,
  label = "Country",
  placeholder = "Select your country",
  searchPlaceholder = "Search country or dialing code",
  error,
  disabled = false,
  required = false,
  className,
  name = "countryCode",
}: CountrySelectorProps) {
  const generatedId = useId();
  const triggerId = `${generatedId}-trigger`;
  const listboxId = `${generatedId}-listbox`;
  const errorId = `${generatedId}-error`;

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] =
    useState(0);

  const selectedCountry = useMemo(
    () => getCountryByCode(value),
    [value],
  );

  const filteredCountries = useMemo(() => {
    return searchCountries(searchQuery);
  }, [searchQuery]);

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
    function handlePointerDown(event: MouseEvent) {
      const target = event.target;

      if (
        target instanceof Node &&
        !containerRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handlePointerDown,
    );
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handlePointerDown,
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
  }, [filteredCountries.length, highlightedIndex]);

  function selectCountry(countryCode: string) {
    onChange(countryCode);
    setIsOpen(false);
    setSearchQuery("");
    setHighlightedIndex(0);
  }

  function handleTriggerKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) {
    if (
      event.key === "ArrowDown" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function handleSearchKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      setHighlightedIndex((currentIndex) => {
        if (
          currentIndex >=
          filteredCountries.length - 1
        ) {
          return 0;
        }

        return currentIndex + 1;
      });
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setHighlightedIndex((currentIndex) => {
        if (currentIndex <= 0) {
          return Math.max(
            filteredCountries.length - 1,
            0,
          );
        }

        return currentIndex - 1;
      });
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
      <input
        type="hidden"
        name={name}
        value={value}
      />

      <label
        htmlFor={triggerId}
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

      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onClick={() => {
          setIsOpen((currentValue) => !currentValue);
        }}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          [
            "flex h-12 w-full items-center",
            "justify-between gap-3",
            "rounded-[14px] border",
            "bg-white px-4",
            "text-left",
            "shadow-[0_2px_8px_rgba(15,23,42,0.04)]",
            "transition duration-200",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-blue-500/20",
            "disabled:cursor-not-allowed",
            "disabled:bg-slate-100",
            "disabled:opacity-70",
          ],
          error
            ? "border-red-500"
            : [
                "border-slate-300",
                "hover:border-slate-400",
                "focus-visible:border-blue-500",
              ],
        )}
      >
        <span className="flex min-w-0 items-center gap-3">
          {selectedCountry ? (
            <>
              <span
                aria-hidden="true"
                className="text-[22px] leading-none"
              >
                {selectedCountry.flag}
              </span>

              <span className="min-w-0">
                <span className="block truncate text-[14px] font-medium text-slate-950">
                  {selectedCountry.name}
                </span>

                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {selectedCountry.dialCode}
                </span>
              </span>
            </>
          ) : (
            <span className="text-[14px] text-slate-400">
              {placeholder}
            </span>
          )}
        </span>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-5 shrink-0 text-slate-500 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          strokeWidth={1.9}
        />
      </button>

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
            "absolute inset-x-0 top-[calc(100%+8px)]",
            "z-50 overflow-hidden",
            "rounded-[18px]",
            "border border-slate-200",
            "bg-white",
            "shadow-[0_18px_55px_rgba(15,23,42,0.16)]",
          ].join(" ")}
        >
          <div className="border-b border-slate-100 p-3">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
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
                  setSearchQuery(event.target.value);
                  setHighlightedIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                className={[
                  "h-11 w-full rounded-[12px]",
                  "border border-slate-200",
                  "bg-slate-50",
                  "pl-10 pr-10",
                  "text-[13px] text-slate-950",
                  "placeholder:text-slate-400",
                  "focus:border-blue-500",
                  "focus:bg-white",
                  "focus:outline-none",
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
                  className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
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
            aria-label="Supported countries"
            className="max-h-[260px] overflow-y-auto overscroll-contain p-2"
          >
            {filteredCountries.length > 0 ? (
              filteredCountries.map(
                (country, index) => {
                  const isSelected =
                    selectedCountry?.code === country.code;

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
                          "rounded-[12px]",
                          "px-3 py-2.5",
                          "text-left",
                          "transition-colors duration-150",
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
                  Try a country name, ISO code or dialing
                  code.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5">
            <p className="text-center text-[10px] leading-4 text-slate-400">
              {SUPPORTED_COUNTRIES.length} supported
              countries across Europe, North America and
              Asia.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}