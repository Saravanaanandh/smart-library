'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, BookOpen, TrendingUp, LogOut } from 'lucide-react'
import NavBar from '@/components/navigation/nav-bar'

interface AdminDashboardProps {
  userId: string | null
}

export default function AdminDashboard({ userId }: AdminDashboardProps) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBooks: 0,
    totalRequests: 0,
    pendingRequests: 0,
  })
  const [requestsByStatus, setRequestsByStatus] = useState<any[]>([])
  const [usersByRole, setUsersByRole] = useState<any[]>([])
  const [booksByCategory, setBooksByCategory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      // Get users count
      const { count: usersCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })

      // Get books count
      const { count: booksCount } = await supabase
        .from('books')
        .select('*', { count: 'exact', head: true })

      // Get requests
      const { data: requestsData } = await supabase
        .from('book_requests')
        .select('request_status')

      // Users by role
      const { data: usersData } = await supabase
        .from('users')
        .select('role')

      // Books by category
      const { data: booksData } = await supabase
        .from('books')
        .select('category')

      setStats({
        totalUsers: usersCount || 0,
        totalBooks: booksCount || 0,
        totalRequests: requestsData?.length || 0,
        pendingRequests: requestsData?.filter(r => r.request_status === 'pending').length || 0,
      })

      // Process requests by status
      if (requestsData) {
        const statusCounts = requestsData.reduce((acc: any, req) => {
          const status = req.request_status
          acc[status] = (acc[status] || 0) + 1
          return acc
        }, {})

        setRequestsByStatus(
          Object.entries(statusCounts).map(([status, count]) => ({
            name: status,
            value: count,
          }))
        )
      }

      // Process users by role
      if (usersData) {
        const roleCounts = usersData.reduce((acc: any, user) => {
          const role = user.role
          acc[role] = (acc[role] || 0) + 1
          return acc
        }, {})

        setUsersByRole(
          Object.entries(roleCounts).map(([role, count]) => ({
            name: role,
            value: count,
          }))
        )
      }

      // Process books by category
      if (booksData) {
        const categoryCounts = booksData.reduce((acc: any, book) => {
          const category = book.category
          acc[category] = (acc[category] || 0) + 1
          return acc
        }, {})

        setBooksByCategory(
          Object.entries(categoryCounts).map(([category, count]) => ({
            name: category,
            value: count,
          }))
        )
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar onLogout={handleLogout} userRole="admin" />

      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-indigo-600" />
            Admin Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">System overview and statistics</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                </div>
                <Users className="w-10 h-10 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Books</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalBooks}</p>
                </div>
                <BookOpen className="w-10 h-10 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div>
                <p className="text-sm text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRequests}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div>
                <p className="text-sm text-gray-600">Pending Requests</p>
                <p className="text-2xl font-bold text-amber-600">{stats.pendingRequests}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="charts" className="space-y-6">
          <TabsList>
            <TabsTrigger value="charts">Analytics Charts</TabsTrigger>
          </TabsList>

          <TabsContent value="charts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Requests by Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Requests by Status</CardTitle>
                </CardHeader>
                <CardContent>
                  {requestsByStatus.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={requestsByStatus}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {requestsByStatus.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-gray-500 py-8">No data available</p>
                  )}
                </CardContent>
              </Card>

              {/* Users by Role */}
              <Card>
                <CardHeader>
                  <CardTitle>Users by Role</CardTitle>
                </CardHeader>
                <CardContent>
                  {usersByRole.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={usersByRole}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#4F46E5" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-gray-500 py-8">No data available</p>
                  )}
                </CardContent>
              </Card>

              {/* Books by Category */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Books by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  {booksByCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={booksByCategory}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#10B981" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-gray-500 py-8">No data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
