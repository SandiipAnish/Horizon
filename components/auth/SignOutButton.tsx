// components/auth/SignOutButton.tsx
'use client'

import { signOut } from '@/lib/auth';

export default function SignOutButton() {

  return (
    <button
      onClick={signOut}
      className="text-sm font-medium text-red-600 hover:text-red-700"
    >
      Sign Out
    </button>
  );
}