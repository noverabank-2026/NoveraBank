import HelpCategoryCard from "@/components/support/help-center/help-category-card";
import type {
  SupportCategoryCode,
} from "@/lib/support/types";

export type HelpCategoryItem = {
  code: SupportCategoryCode;
  title: string;
  description: string;
  href: string;
  articleCount?: number;
};

type HelpCategoryGridProps = {
  categories: HelpCategoryItem[];
  emptyMessage?: string;
};

export default function HelpCategoryGrid({
  categories,
  emptyMessage = "No help categories are available.",
}: HelpCategoryGridProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-[22px] border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-500">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <HelpCategoryCard
          key={category.code}
          {...category}
        />
      ))}
    </div>
  );
}
