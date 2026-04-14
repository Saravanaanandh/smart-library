'use client'

import { Button } from '@/components/ui/button'
import { BookOpen, LogOut } from 'lucide-react'

interface NavBarProps {
  onLogout: () => void
  userRole: string
}

export default function NavBar({ onLogout, userRole }: NavBarProps) {
  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      student: 'Student',
      librarian: 'Librarian',
      admin: 'Administrator',
    }
    return labels[role] || role
  }

  return (
    <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          <span className="text-xl font-bold text-gray-900">SmartLib</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {getRoleLabel(userRole)}
          </span>
          <Button
            onClick={onLogout}
            variant="outline"
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>
    </nav>
  )
}
