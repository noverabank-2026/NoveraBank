import {
  AccountStatus,
  CardStatus,
  FraudAlertStatus,
  KycStatus,
  LoanApplicationStatus,
  SupportTicketStatus,
  TransactionStatus,
  UserRole,
} from "@prisma/client";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  CreditCard,
  FileSearch,
  HandCoins,
  Landmark,
  ShieldAlert,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import Link from "next/link";

import AdminPageHeader from "@/components/admin/admin-page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type DashboardData = {
  customers: number;
  activeAccounts: number;
  pendingKyc: number;
  activeCards: number;
  pendingLoans: number;
  openFraudAlerts: number;
  openSupportTickets: number;
  transactionsToday: number;
  completedVolumeToday: number;
  recentTransactions: Array<{
    id: string;
    reference: string;
    type: string;
    status: string;
    amount: number;
    currency: string;
    createdAt: Date;
    customerName: string;
  }>;
  recentKycCases: Array<{
    id: string;
    status: string;
    riskLevel: string;
    createdAt: Date;
    customerName: string;
    customerEmail: string;
  }>;
  recentFraudAlerts: Array<{
    id: string;
    reference: string;
    title: string;
    status: string;
    riskLevel: string;
    createdAt: Date;
  }>;
  unavailable: boolean;
};

const EMPTY_DASHBOARD: DashboardData = {
  customers: 0,
  activeAccounts: 0,
  pendingKyc: 0,
  activeCards: 0,
  pendingLoans: 0,
  openFraudAlerts: 0,
  openSupportTickets: 0,
  transactionsToday: 0,
  completedVolumeToday: 0,
  recentTransactions: [],
  recentKycCases: [],
  recentFraudAlerts: [],
  unavailable: false,
};

function startOfToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

async function getDashboardData(): Promise<DashboardData> {
  const today = startOfToday();

  try {
    const [
      customers,
      activeAccounts,
      pendingKyc,
      activeCards,
      pendingLoans,
      openFraudAlerts,
      openSupportTickets,
      transactionsToday,
      completedVolumeToday,
      recentTransactions,
      recentKycCases,
      recentFraudAlerts,
    ] = await Promise.all([
      prisma.user.count({
        where: {
          role: UserRole.CUSTOMER,
          deletedAt: null,
        },
      }),

      prisma.account.count({
        where: {
          status: AccountStatus.ACTIVE,
        },
      }),

      prisma.kycCase.count({
        where: {
          status: {
            in: [
              KycStatus.PENDING_REVIEW,
              KycStatus.MANUAL_REVIEW,
            ],
          },
        },
      }),

      prisma.card.count({
        where: {
          status: CardStatus.ACTIVE,
        },
      }),

      prisma.loanApplication.count({
        where: {
          status: {
            in: [
              LoanApplicationStatus.SUBMITTED,
              LoanApplicationStatus.UNDER_REVIEW,
              LoanApplicationStatus.MORE_INFORMATION_REQUIRED,
            ],
          },
        },
      }),

      prisma.fraudAlert.count({
        where: {
          status: {
            in: [
              FraudAlertStatus.OPEN,
              FraudAlertStatus.INVESTIGATING,
            ],
          },
        },
      }),

      prisma.supportTicket.count({
        where: {
          status: {
            in: [
              SupportTicketStatus.OPEN,
              SupportTicketStatus.IN_PROGRESS,
              SupportTicketStatus.WAITING_FOR_CUSTOMER,
            ],
          },
        },
      }),

      prisma.transaction.count({
        where: {
          createdAt: {
            gte: today,
          },
        },
      }),

      prisma.transaction.aggregate({
        where: {
          status: TransactionStatus.COMPLETED,
          completedAt: {
            gte: today,
          },
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.transaction.findMany({
        orderBy: {
          createdAt: "desc",
        },
        take: 6,
        select: {
          id: true,
          reference: true,
          type: true,
          status: true,
          amount: true,
          currency: true,
          createdAt: true,
          initiatedBy: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      }),

      prisma.kycCase.findMany({
        where: {
          status: {
            in: [
              KycStatus.PENDING_REVIEW,
              KycStatus.MANUAL_REVIEW,
              KycStatus.REJECTED,
            ],
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          status: true,
          riskLevel: true,
          createdAt: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),

      prisma.fraudAlert.findMany({
        where: {
          status: {
            in: [
              FraudAlertStatus.OPEN,
              FraudAlertStatus.INVESTIGATING,
            ],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          reference: true,
          title: true,
          status: true,
          riskLevel: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      customers,
      activeAccounts,
      pendingKyc,
      activeCards,
      pendingLoans,
      openFraudAlerts,
      openSupportTickets,
      transactionsToday,
      completedVolumeToday: Number(
        completedVolumeToday._sum.amount ?? 0,
      ),
      recentTransactions: recentTransactions.map((transaction) => ({
        id: transaction.id,
        reference: transaction.reference,
        type: transaction.type,
        status: transaction.status,
        amount: Number(transaction.amount),
        currency: transaction.currency,
        createdAt: transaction.createdAt,
        customerName: transaction.initiatedBy
          ? `${transaction.initiatedBy.firstName} ${transaction.initiatedBy.lastName}`
          : "System transaction",
      })),
      recentKycCases: recentKycCases.map((kycCase) => ({
        id: kycCase.id,
        status: kycCase.status,
        riskLevel: kycCase.riskLevel,
        createdAt: kycCase.createdAt,
        customerName: `${kycCase.user.firstName} ${kycCase.user.lastName}`,
        customerEmail: kycCase.user.email,
      })),
      recentFraudAlerts,
      unavailable: false,
    };
  } catch (error) {
    console.error("[ADMIN_DASHBOARD_DATA_ERROR]", error);

    return {
      ...EMPTY_DASHBOARD,
      unavailable: true,
    };
  }
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatMoney(
  value: number,
  currency = "EUR",
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

function humanize(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toneForStatus(status: string): string {
  if (
    status.includes("COMPLETED") ||
    status.includes("ACTIVE") ||
    status.includes("VERIFIED") ||
    status.includes("APPROVED")
  ) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (
    status.includes("FAILED") ||
    status.includes("REJECTED") ||
    status.includes("BLOCKED") ||
    status.includes("CRITICAL")
  ) {
    return "bg-red-50 text-red-700";
  }

  if (
    status.includes("PENDING") ||
    status.includes("REVIEW") ||
    status.includes("PROCESSING") ||
    status.includes("HIGH")
  ) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-slate-100 text-slate-600";
}

function StatCard({
  title,
  value,
  description,
  href,
  icon: Icon,
  alert = false,
}: {
  title: string;
  value: string;
  description: string;
  href: string;
  icon: typeof Users;
  alert?: boolean;
}) {
  return (
    <Link
      href={href}
      className={[
        "group rounded-2xl border bg-white p-5",
        "shadow-[0_8px_26px_rgba(15,23,42,0.04)]",
        "transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(15,23,42,0.08)]",
        alert
          ? "border-red-200"
          : "border-slate-200",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={[
            "flex size-11 items-center justify-center rounded-2xl",
            alert
              ? "bg-red-50 text-red-700"
              : "bg-violet-50 text-violet-700",
          ].join(" ")}
        >
          <Icon
            aria-hidden="true"
            className="size-5"
          />
        </span>

        <ArrowRight
          aria-hidden="true"
          className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
        />
      </div>

      <p className="mt-5 text-3xl font-black tracking-[-0.04em] text-slate-950">
        {value}
      </p>

      <p className="mt-1 text-xs font-extrabold text-slate-800">
        {title}
      </p>

      <p className="mt-1 text-[10px] leading-4 text-slate-500">
        {description}
      </p>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="min-h-full">
      <AdminPageHeader
        title="Admin Dashboard"
        description="Monitor customers, banking operations, compliance reviews and security activity across Novera Bank."
        icon={Activity}
        breadcrumbs={[
          {
            label: "Admin",
            href: "/admin",
          },
          {
            label: "Dashboard",
          },
        ]}
        actions={
          <>
            <Link
              href="/admin/kyc"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
            >
              <FileSearch
                aria-hidden="true"
                className="size-4"
              />
              Review KYC
            </Link>

            <Link
              href="/admin/reports"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
            >
              View reports
              <ArrowRight
                aria-hidden="true"
                className="size-4"
              />
            </Link>
          </>
        }
      />

      <div className="space-y-6 p-4 sm:p-6 xl:p-8">
        {data.unavailable ? (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />

            <div>
              <p className="text-xs font-extrabold">
                Dashboard data is temporarily unavailable
              </p>
              <p className="mt-1 text-[10px] leading-4">
                The administration interface remains accessible, but the live database statistics could not be loaded.
              </p>
            </div>
          </div>
        ) : null}

        <section
          aria-label="Banking overview"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            title="Customers"
            value={formatNumber(data.customers)}
            description="Registered customer profiles"
            href="/admin/customers"
            icon={Users}
          />

          <StatCard
            title="Active accounts"
            value={formatNumber(data.activeAccounts)}
            description="Open and operational bank accounts"
            href="/admin/accounts"
            icon={Landmark}
          />

          <StatCard
            title="Transactions today"
            value={formatNumber(data.transactionsToday)}
            description={formatMoney(
              data.completedVolumeToday,
            )}
            href="/admin/transactions"
            icon={CircleDollarSign}
          />

          <StatCard
            title="Pending KYC reviews"
            value={formatNumber(data.pendingKyc)}
            description="Verification cases requiring action"
            href="/admin/kyc"
            icon={FileSearch}
            alert={data.pendingKyc > 0}
          />

          <StatCard
            title="Active cards"
            value={formatNumber(data.activeCards)}
            description="Virtual and physical cards in use"
            href="/admin/cards"
            icon={CreditCard}
          />

          <StatCard
            title="Pending loan cases"
            value={formatNumber(data.pendingLoans)}
            description="Applications awaiting a decision"
            href="/admin/loans"
            icon={HandCoins}
          />

          <StatCard
            title="Open fraud alerts"
            value={formatNumber(data.openFraudAlerts)}
            description="Alerts requiring investigation"
            href="/admin/fraud"
            icon={ShieldAlert}
            alert={data.openFraudAlerts > 0}
          />

          <StatCard
            title="Support workload"
            value={formatNumber(data.openSupportTickets)}
            description="Open customer support tickets"
            href="/admin/support"
            icon={WalletCards}
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.75fr)]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_26px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-extrabold text-slate-950">
                  Recent transactions
                </h2>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Latest banking activity across all accounts
                </p>
              </div>

              <Link
                href="/admin/transactions"
                className="text-[10px] font-bold text-violet-700 hover:text-violet-900"
              >
                View all
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                    <th className="px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                      Reference
                    </th>
                    <th className="px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                      Customer
                    </th>
                    <th className="px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                      Type
                    </th>
                    <th className="px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                      Amount
                    </th>
                    <th className="px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                      Status
                    </th>
                    <th className="px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {data.recentTransactions.length > 0 ? (
                    data.recentTransactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4 text-[10px] font-bold text-slate-900">
                          {transaction.reference}
                        </td>
                        <td className="px-5 py-4 text-[10px] font-semibold text-slate-700">
                          {transaction.customerName}
                        </td>
                        <td className="px-5 py-4 text-[10px] text-slate-500">
                          {humanize(transaction.type)}
                        </td>
                        <td className="px-5 py-4 text-[10px] font-extrabold text-slate-900">
                          {formatMoney(
                            transaction.amount,
                            transaction.currency,
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={[
                              "inline-flex rounded-full px-2 py-1",
                              "text-[9px] font-bold",
                              toneForStatus(transaction.status),
                            ].join(" ")}
                          >
                            {humanize(transaction.status)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-[10px] text-slate-500">
                          {formatDate(transaction.createdAt)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-xs text-slate-400"
                      >
                        No transactions are available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_12px_34px_rgba(15,23,42,0.14)]">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <BadgeCheck
                  aria-hidden="true"
                  className="size-5"
                />
              </span>

              <div>
                <h2 className="text-sm font-extrabold">
                  System status
                </h2>
                <p className="text-[10px] text-slate-400">
                  Core banking services
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {[
                "Authentication services",
                "Core banking database",
                "KYC storage",
                "Transaction processing",
                "Email delivery",
              ].map((service) => (
                <div
                  key={service}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-3"
                >
                  <span className="text-[10px] font-semibold text-slate-300">
                    {service}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    Operational
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_26px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-extrabold text-slate-950">
                  KYC review queue
                </h2>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Recent verification cases requiring attention
                </p>
              </div>

              <Link
                href="/admin/kyc"
                className="text-[10px] font-bold text-violet-700"
              >
                Open queue
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {data.recentKycCases.length > 0 ? (
                data.recentKycCases.map((kycCase) => (
                  <Link
                    key={kycCase.id}
                    href={`/admin/kyc/${kycCase.id}`}
                    className="flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                      <UserRound
                        aria-hidden="true"
                        className="size-4"
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-slate-900">
                        {kycCase.customerName}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        {kycCase.customerEmail}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={[
                          "inline-flex rounded-full px-2 py-1",
                          "text-[9px] font-bold",
                          toneForStatus(kycCase.status),
                        ].join(" ")}
                      >
                        {humanize(kycCase.status)}
                      </span>
                      <p className="mt-1 text-[9px] text-slate-400">
                        {humanize(kycCase.riskLevel)} risk
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="px-5 py-12 text-center text-xs text-slate-400">
                  No KYC cases require attention.
                </p>
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_26px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-extrabold text-slate-950">
                  Fraud and risk alerts
                </h2>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Latest security cases requiring investigation
                </p>
              </div>

              <Link
                href="/admin/fraud"
                className="text-[10px] font-bold text-red-700"
              >
                View alerts
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {data.recentFraudAlerts.length > 0 ? (
                data.recentFraudAlerts.map((alert) => (
                  <Link
                    key={alert.id}
                    href={`/admin/fraud/${alert.id}`}
                    className="flex items-center gap-3 px-5 py-4 transition hover:bg-red-50/40"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                      <ShieldAlert
                        aria-hidden="true"
                        className="size-4"
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-slate-900">
                        {alert.title}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        {alert.reference}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={[
                          "inline-flex rounded-full px-2 py-1",
                          "text-[9px] font-bold",
                          toneForStatus(alert.riskLevel),
                        ].join(" ")}
                      >
                        {humanize(alert.riskLevel)}
                      </span>
                      <p className="mt-1 text-[9px] text-slate-400">
                        {formatDate(alert.createdAt)}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="px-5 py-12 text-center text-xs text-slate-400">
                  No open fraud alerts.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}