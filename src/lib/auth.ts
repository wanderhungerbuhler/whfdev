import { DrizzleAdapter } from '@auth/drizzle-adapter'
import NextAuth, { type DefaultSession } from 'next-auth'
import type { Provider } from 'next-auth/providers'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'

import { db } from '@/lib/db/client'
import { accounts, sessions, users, verificationTokens } from '@/lib/db/schema'

declare module 'next-auth' {
  interface Session {
    user: { id: string } & DefaultSession['user']
  }
}

/**
 * Allowlist of emails allowed to sign in, whatever the provider.
 * Comma-separated in ADMIN_EMAILS.
 */
function allowedEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? ''
  return raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
}

/**
 * A provider is on only when its two env vars are set, so production can run
 * with Google alone and local dev with whatever `.env.local` has. Both
 * providers verify the email they return and only allowlisted emails get in,
 * so the same email on Google and GitHub is linked to one admin user.
 */
export const authProviders: { id: 'google' | 'github'; enabled: boolean }[] = [
  {
    id: 'google',
    enabled: Boolean(process.env.GOOGLE_ID && process.env.GOOGLE_SECRET),
  },
  {
    id: 'github',
    enabled: Boolean(process.env.GITHUB_ID && process.env.GITHUB_SECRET),
  },
]

function isEnabled(id: 'google' | 'github') {
  return authProviders.some((p) => p.id === id && p.enabled)
}

const providers: Provider[] = []
if (isEnabled('google')) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  )
}
if (isEnabled('github')) {
  providers.push(
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  )
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers,
  session: { strategy: 'database' },
  pages: {
    signIn: '/admin/sign-in',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      const list = allowedEmails()
      const email = user.email?.toLowerCase()
      if (!email) return false
      // Google says whether the address was verified; refuse when it was not.
      if (account?.provider === 'google' && profile?.email_verified !== true) {
        return false
      }
      if (list.length === 0) {
        // No allowlist configured → fail closed in prod, allow in dev.
        return process.env.NODE_ENV !== 'production'
      }
      return list.includes(email)
    },
    async session({ session, user }) {
      if (session.user) session.user.id = user.id
      return session
    },
  },
})
