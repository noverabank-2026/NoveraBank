import type { Metadata } from "next";

import MorePageClient from "@/components/more/more-page-client";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const revalidate=0;

export const metadata: Metadata={
  title:"More | Novera Bank",
  description:"Access additional Novera Bank features and account options.",
};

export default function MorePage(){
  return <MorePageClient />;
}
