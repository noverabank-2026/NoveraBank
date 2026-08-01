import { createHash, randomBytes } from "node:crypto";

import {
  DeviceStatus,
  LoginResult,
  Prisma,
  SessionStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";
import { compare } from "bcryptjs";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Admin Login | Novera Bank",
  description: "Secure administrator access to the Novera Bank control center.",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ADMIN_SESSION_COOKIE_NAME =
  process.env.ADMIN_SESSION_COOKIE_NAME?.trim() ||
  "novera_admin_session";

const ADMIN_ROLES: readonly UserRole[] = [
  UserRole.ADMIN,
  UserRole.SUPER_ADMIN,
  UserRole.SUPPORT,
  UserRole.COMPLIANCE,
  UserRole.RISK,
  UserRole.FINANCE,
  UserRole.OPERATIONS,
  UserRole.AUDITOR,
];

function hashValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function getTextValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function buildLoginError(message: string): string {
  return `/admin/login?error=${encodeURIComponent(message.slice(0, 220))}`;
}

async function loginAdmin(formData: FormData): Promise<never> {
  "use server";

  const email = getTextValue(formData, "email").toLowerCase();
  const password = getTextValue(formData, "password");
  const rememberMe = formData.get("rememberMe") === "on";

  if (!email || !password) {
    redirect(buildLoginError("Enter your email and password."));
  }

  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent")?.slice(0, 2000) ?? null;
  const ipAddress =
    requestHeaders.get("cf-connecting-ip") ??
    requestHeaders.get("x-real-ip") ??
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()?.slice(0, 64) ??
    null;

  const fingerprintHash = hashValue(
    [
      userAgent ?? "unknown",
      requestHeaders.get("accept-language") ?? "unknown",
      requestHeaders.get("sec-ch-ua-platform") ?? "unknown",
    ].join("|"),
  );

  const now = new Date();

  try {
    const user = await prisma.user.findUnique({
      where: { normalizedEmail: email },
      select: {
        id: true,
        normalizedEmail: true,
        passwordHash: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        lockedUntil: true,
        deletedAt: true,
      },
    });

    const validPassword = user
      ? await compare(password, user.passwordHash)
      : false;

    if (!user || !validPassword || !ADMIN_ROLES.includes(user.role)) {
      if (user) {
        await prisma.user
          .update({
            where: { id: user.id },
            data: { failedLoginAttempts: { increment: 1 } },
          })
          .catch(() => undefined);
      }

      await prisma.loginHistory
        .create({
          data: {
            userId: user?.id ?? null,
            emailAttempted: email,
            result: LoginResult.INVALID_CREDENTIALS,
            ipAddress,
            userAgent,
            failureReason: "Invalid credentials or unauthorized role.",
          },
        })
        .catch(() => undefined);

      redirect(buildLoginError("The email or password is incorrect."));
    }

    if (
      user.deletedAt ||
      user.status !== UserStatus.ACTIVE ||
      !user.emailVerifiedAt
    ) {
      redirect(
        buildLoginError(
          "This administrative account is not available for sign-in.",
        ),
      );
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
      redirect(
        buildLoginError(
          "This administrative account is temporarily locked.",
        ),
      );
    }

    const rawToken = randomBytes(48).toString("base64url");
    const tokenHash = hashValue(rawToken);
    const expiresAt = new Date(
      now.getTime() + (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000,
    );

    await prisma.$transaction(
      async (transaction) => {
        const device = await transaction.device.upsert({
          where: {
            userId_fingerprintHash: {
              userId: user.id,
              fingerprintHash,
            },
          },
          create: {
            userId: user.id,
            fingerprintHash,
            name: "Admin workstation",
            status: DeviceStatus.UNTRUSTED,
            lastIpAddress: ipAddress,
            firstSeenAt: now,
            lastSeenAt: now,
          } as Prisma.DeviceUncheckedCreateInput,
          update: {
            lastIpAddress: ipAddress,
            lastSeenAt: now,
          },
          select: { id: true },
        });

        await transaction.session.create({
          data: {
            userId: user.id,
            tokenHash,
            status: SessionStatus.ACTIVE,
            deviceId: device.id,
            ipAddress,
            userAgent,
            lastSeenAt: now,
            expiresAt,
          },
        });

        await transaction.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: now,
          },
        });

        await transaction.loginHistory.create({
          data: {
            userId: user.id,
            deviceId: device.id,
            emailAttempted: user.normalizedEmail,
            result: LoginResult.SUCCESS,
            ipAddress,
            userAgent,
            riskScore: 10,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      },
    );

    const cookieStore = await cookies();
    cookieStore.set({
      name: ADMIN_SESSION_COOKIE_NAME,
      value: rawToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
      maxAge: Math.floor((expiresAt.getTime() - now.getTime()) / 1000),
      priority: "high",
    });
  } catch (error: unknown) {
    console.error("[ADMIN_SERVER_LOGIN_ERROR]", error);
    redirect(
      buildLoginError(
        "The authentication service is temporarily unavailable.",
      ),
    );
  }

  redirect("/admin");
}

type AdminLoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  const error = params.error?.trim() || null;

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background:
          "linear-gradient(145deg, #020617 0%, #111827 55%, #1e1b4b 100%)",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "460px",
          borderRadius: "28px",
          background: "#ffffff",
          padding: "32px",
          boxShadow: "0 30px 90px rgba(2, 6, 23, 0.45)",
        }}
      >
        <div
          style={{
            width: "52px",
            height: "52px",
            display: "grid",
            placeItems: "center",
            borderRadius: "16px",
            background: "#ede9fe",
            color: "#5b21b6",
            fontWeight: 900,
            fontSize: "18px",
          }}
        >
          N
        </div>

        <h1
          style={{
            margin: "24px 0 0",
            color: "#0f172a",
            fontSize: "30px",
            lineHeight: 1.1,
            fontWeight: 900,
          }}
        >
          Administrator login
        </h1>

        <p
          style={{
            margin: "10px 0 0",
            color: "#64748b",
            fontSize: "14px",
            lineHeight: 1.6,
          }}
        >
          Sign in with your authorized Novera administrative account.
        </p>

        {error ? (
          <div
            role="alert"
            style={{
              marginTop: "20px",
              border: "1px solid #fecaca",
              borderRadius: "14px",
              background: "#fef2f2",
              padding: "12px 14px",
              color: "#b91c1c",
              fontSize: "13px",
              lineHeight: 1.5,
            }}
          >
            {error}
          </div>
        ) : null}

        <form
          action={loginAdmin}
          style={{ marginTop: "26px", display: "grid", gap: "18px" }}
        >
          <label
            style={{
              display: "grid",
              gap: "8px",
              color: "#334155",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            Admin email
            <input
              name="email"
              type="email"
              defaultValue="admin@my-novera.com"
              autoComplete="username"
              required
              maxLength={320}
              style={{
                width: "100%",
                minHeight: "50px",
                boxSizing: "border-box",
                border: "1px solid #cbd5e1",
                borderRadius: "14px",
                padding: "0 14px",
                color: "#0f172a",
                background: "#ffffff",
                fontSize: "14px",
              }}
            />
          </label>

          <label
            style={{
              display: "grid",
              gap: "8px",
              color: "#334155",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              maxLength={128}
              style={{
                width: "100%",
                minHeight: "50px",
                boxSizing: "border-box",
                border: "1px solid #cbd5e1",
                borderRadius: "14px",
                padding: "0 14px",
                color: "#0f172a",
                background: "#ffffff",
                fontSize: "14px",
              }}
            />
          </label>

          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              color: "#475569",
              fontSize: "12px",
            }}
          >
            <input name="rememberMe" type="checkbox" />
            Keep me signed in on this trusted device.
          </label>

          <button
            type="submit"
            style={{
              minHeight: "52px",
              border: 0,
              borderRadius: "15px",
              background:
                "linear-gradient(90deg, #6d28d9, #4f46e5, #2563eb)",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Access Admin Control Center
          </button>
        </form>
      </section>
    </main>
  );
}