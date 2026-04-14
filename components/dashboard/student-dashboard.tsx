'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Book, Plus, Clock, CheckCircle, XCircle, LogOut, Bell } from 'lucide-react'
import NavBar from '@/components/navigation/nav-bar'
import BookRequestModal from '@/components/modals/book-request-modal'

interface Book {
  id: string
  title: string
  author: string
  isbn: string
  category: string
  description: string | null
}

interface BookRequest {
  id: string
  book_id: string
  request_date: string
  request_status: 'pending' | 'approved' | 'rejected' | 'borrowed' | 'returned'
  approval_date: string | null
  return_date: string | null
  books: Book
}

interface StudentDashboardProps {
  userId: string | null
}

export default function StudentDashboard({ userId }: StudentDashboardProps) {
  const [books, setBooks] = useState<Book[]>([])
  const [requests, setRequests] = useState<BookRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    if (userId) {
      fetchBooks()
      fetchRequests()
      fetchNotifications()
    }
  }, [userId])

  const fetchBooks = async () => {
    try {
      const { data, error } = await supabase.from('books').select('*')
      if (error) throw error
      setBooks(data || [])
    } catch (error) {
      console.error('Error fetching books:', error)
    }
  }

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('book_requests')
        .select('*, books:book_id(id, title, author, isbn, category, description)')
        .eq('student_id', userId)
      if (error) throw error
      setRequests(data || [])
    } catch (error) {
      console.error('Error fetching requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5)
      if (error) throw error
      setNotifications(data || [])
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  const handleRequestBook = (book: Book) => {
    setSelectedBook(book)
    setShowRequestModal(true)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = Array.from(new Set(books.map(b => b.category)))

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'approved':
      case 'borrowed':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar onLogout={handleLogout} userRole="student" />

      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Book className="w-8 h-8 text-indigo-600" />
            Student Library Portal
          </h1>
          <p className="text-gray-600 mt-2">Browse, request, and manage your book loans</p>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <Card className="mb-6 border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  {notifications.map(notif => (
                    <p key={notif.id} className="text-sm text-blue-800 mb-1">
                      {notif.message}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="browse">Browse Books</TabsTrigger>
            <TabsTrigger value="requests">My Requests</TabsTrigger>
          </TabsList>

          {/* Browse Books Tab */}
          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel>Search Books</FieldLabel>
                      <Input
                        type="text"
                        placeholder="Search by title or author..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </Field>
                  </FieldGroup>

                  <div>
                    <FieldLabel>Category</FieldLabel>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Button
                        variant={selectedCategory === 'all' ? 'default' : 'outline'}
                        onClick={() => setSelectedCategory('all')}
                        className="rounded-full"
                      >
                        All
                      </Button>
                      {categories.map(cat => (
                        <Button
                          key={cat}
                          variant={selectedCategory === cat ? 'default' : 'outline'}
                          onClick={() => setSelectedCategory(cat)}
                          className="rounded-full"
                        >
                          {cat}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Books Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBooks.map(book => (
                <Card key={book.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{book.title}</CardTitle>
                    <CardDescription>{book.author}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600 line-clamp-2">{book.description}</p>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">ISBN: {book.isbn}</span>
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">
                        {book.category}
                      </span>
                    </div>
                    <Button
                      onClick={() => handleRequestBook(book)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Request Book
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* My Requests Tab */}
          <TabsContent value="requests" className="space-y-4">
            {requests.length === 0 ? (
              <Card>
                <CardContent className="pt-12 text-center">
                  <p className="text-gray-500">No book requests yet</p>
                </CardContent>
              </Card>
            ) : (
              requests.map(request => (
                <Card key={request.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{request.books?.title || 'Unknown Book'}</h3>
                        <p className="text-sm text-gray-600">{request.books?.author || 'Unknown Author'}</p>
                        <div className="mt-2 flex gap-4 text-sm">
                          <span className="text-gray-500">
                            Requested: {new Date(request.request_date).toLocaleDateString()}
                          </span>
                          {request.approval_date && (
                            <span className="text-gray-500">
                              Approved: {new Date(request.approval_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(request.request_status)}
                        <span className="text-sm font-medium capitalize">
                          {request.request_status}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Request Modal */}
      {showRequestModal && selectedBook && (
        <BookRequestModal
          book={selectedBook}
          userId={userId}
          onClose={() => setShowRequestModal(false)}
          onSuccess={() => {
            setShowRequestModal(false)
            fetchRequests()
            fetchNotifications()
          }}
        />
      )}
    </div>
  )
}
