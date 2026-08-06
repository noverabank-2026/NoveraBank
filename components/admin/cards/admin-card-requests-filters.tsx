"use client";

import {
  CardRequestStatus,
  DeliveryStatus,
} from "@prisma/client";
import { Search } from "lucide-react";

interface AdminCardRequestsFiltersProps {
  search: string;
  status: string;
  deliveryStatus: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onDeliveryStatusChange: (
    value: string,
  ) => void;
}

export default function AdminCardRequestsFilters({
  search,
  status,
  deliveryStatus,
  onSearchChange,
  onStatusChange,
  onDeliveryStatusChange,
}: AdminCardRequestsFiltersProps) {
  return (
    <section className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1.5fr_1fr_1fr]">
      <label className="relative">
        <span className="sr-only">
          Search card requests
        </span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          placeholder="Search customer, email, tracking number..."
          className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
        />
      </label>

      <select
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value)
        }
        className="h-11 rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
      >
        <option value="">All request statuses</option>
        {Object.values(CardRequestStatus).map(
          (value) => (
            <option key={value} value={value}>
              {value
                .toLowerCase()
                .replaceAll("_", " ")}
            </option>
          ),
        )}
      </select>

      <select
        value={deliveryStatus}
        onChange={(event) =>
          onDeliveryStatusChange(
            event.target.value,
          )
        }
        className="h-11 rounded-2xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
      >
        <option value="">
          All delivery statuses
        </option>
        {Object.values(DeliveryStatus).map(
          (value) => (
            <option key={value} value={value}>
              {value
                .toLowerCase()
                .replaceAll("_", " ")}
            </option>
          ),
        )}
      </select>
    </section>
  );
}
