'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import AuthPage from '@/components/auth/auth-page'
import StudentDashboard from '@/components/dashboard/student-dashboard'
import LibrarianDashboard from '@/components/dashboard/librarian-dashboard'
import AdminDashboard from '@/components/dashboard/admin-dashboard'

type UserRole = 'student' | 'librarian' | 'admin' | null

export default function Home() {
  const [userRole, setUserRole] = useState<UserRole>(null)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        setLoading(false)
        return
      }

      setUserId(user.id)

      // Get user role from database
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!userError && userData) {
        setUserRole(userData.role as UserRole)
      }
    } catch (error) {
      console.error('Auth check error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!userRole) {
    return <AuthPage onAuthSuccess={checkAuth} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {userRole === 'student' && <StudentDashboard userId={userId} />}
      {userRole === 'librarian' && <LibrarianDashboard userId={userId} />}
      {userRole === 'admin' && <AdminDashboard userId={userId} />}
    </div>
  )
}
