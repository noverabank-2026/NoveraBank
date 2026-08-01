import AdminLoginForm from "@/components/admin/admin-login-form";

export default function AdminLoginPage() {
  return (
    <main className="min-h-dvh bg-slate-50 p-8">
      <div className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow">
        <h1 className="mb-6 text-2xl font-bold">
          Administrator login
        </h1>

        <AdminLoginForm />
      </div>
    </main>
  );
}