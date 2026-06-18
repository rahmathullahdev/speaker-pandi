import Link from 'next/link'
import { ShieldX } from 'lucide-react'

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
          <ShieldX className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))] mb-2">Access Denied</h1>
        <p className="text-[hsl(var(--muted-foreground))] mb-6">
          You don&apos;t have permission to access this page.
        </p>
        <Link
          href="/login"
          className="px-6 py-2.5 rounded-xl gradient-primary text-white font-medium text-sm hover:opacity-90 transition-all"
        >
          Back to Login
        </Link>
      </div>
    </div>
  )
}
