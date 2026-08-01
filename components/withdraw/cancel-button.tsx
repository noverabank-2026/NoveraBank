import Link from "next/link";

export default function CancelButton({
  href = "/withdraw",
}: {
  href?: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl text-sm font-bold text-violet-600 hover:bg-violet-50"
    >
      Cancel
    </Link>
  );
}
