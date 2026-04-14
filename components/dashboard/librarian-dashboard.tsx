'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { BookOpen, Plus, CheckCircle, XCircle, LogOut } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import NavBar from '@/components/navigation/nav-bar'

interface BookRequest {
  id: string
  student_id: string
  book_id: string
  request_date: string
  request_status: 'pending' | 'approved' | 'rejected' | 'borrowed' | 'returned'
  books: any
  users: any
}

interface Book {
  id: string
  title: string
  author: string
  isbn: string
  category: string
}

interface LibrarianDashboardProps {
  userId: string | null
}

export default function LibrarianDashboard({ userId }: LibrarianDashboardProps) {
  const [pendingRequests, setPendingRequests] = useState<BookRequest[]>([])
  const [allRequests, setAllRequests] = useState<BookRequest[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: '' })
  const [filterStatus, setFilterStatus] = useState('pending')

  useEffect(() => {
    fetchRequests()
    fetchBooks()
  }, [])

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('book_requests')
        .select('*, books:book_id(id, title, author), users:student_id(id, full_name, email)')
        .order('request_date', { ascending: false })
      if (error) throw error
      setAllRequests(data || [])
      setPendingRequests((data || []).filter(r => r.request_status === 'pending'))
    } catch (error) {
      console.error('Error fetching requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchBooks = async () => {
    try {
      const { data, error } = await supabase.from('books').select('*')
      if (error) throw error
      setBooks(data || [])
    } catch (error) {
      console.error('Error fetching books:', error)
    }
  }

  const handleApproveRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('book_requests')
        .update({ request_status: 'approved', approval_date: new Date().toISOString() })
        .eq('id', requestId)
      if (error) throw error
      fetchRequests()
    } catch (error) {
      console.error('Error approving request:', error)
    }
  }

  const handleRejectRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('book_requests')
        .update({ request_status: 'rejected' })
        .eq('id', requestId)
      if (error) throw error
      fetchRequests()
    } catch (error) {
      console.error('Error rejecting request:', error)
    }
  }

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data, error } = await supabase
        .from('books')
        .insert([newBook])
        .select()
      if (error) throw error

      // Create inventory entry
      if (data && data[0]) {
        await supabase.from('book_inventory').insert([
          { book_id: data[0].id, available_copies: 1, borrowed_copies: 0 },
        ])
      }

      setNewBook({ title: '', author: '', isbn: '', category: '' })
      fetchBooks()
    } catch (error) {
      console.error('Error adding book:', error)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  const filteredRequests = allRequests.filter(r => r.request_status === filterStatus)

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar onLogout={handleLogout} userRole="librarian" />

      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-indigo-600" />
            Librarian Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Manage book requests and inventory</p>
        </div>

        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="requests">Book Requests</TabsTrigger>
            <TabsTrigger value="inventory">Manage Books</TabsTrigger>
          </TabsList>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-6">
            {/* Status Filter */}
            <Card>
              <CardContent className="pt-6">
                <FieldGroup>
                  <Field>
                    <FieldLabel>Filter by Status</FieldLabel>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="borrowed">Borrowed</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            {/* Requests List */}
            <div className="space-y-4">
              {filteredRequests.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center">
                    <p className="text-gray-500">No {filterStatus} requests</p>
                  </CardContent>
                </Card>
              ) : (
                filteredRequests.map(request => (
                  <Card key={request.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{request.books?.title || 'Unknown Book'}</h3>
                          <p className="text-sm text-gray-600 mb-2">{request.users?.full_name || 'Unknown User'}</p>
                          <p className="text-xs text-gray-500">
                            Email: {request.users?.email || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Requested: {new Date(request.request_date).toLocaleDateString()}
                          </p>
                        </div>
                        {request.request_status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleApproveRequest(request.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleRejectRequest(request.id)}
                              variant="destructive"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        )}
                        {request.request_status !== 'pending' && (
                          <span className="text-sm font-medium capitalize">
                            {request.request_status}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Inventory Tab */}
          <TabsContent value="inventory" className="space-y-6">
            {/* Add New Book Form */}
            <Card>
              <CardHeader>
                <CardTitle>Add New Book</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddBook} className="space-y-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel>Title</FieldLabel>
                      <Input
                        type="text"
                        placeholder="Book title"
                        value={newBook.title}
                        onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <FieldGroup>
                    <Field>
                      <FieldLabel>Author</FieldLabel>
                      <Input
                        type="text"
                        placeholder="Author name"
                        value={newBook.author}
                        onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <FieldGroup>
                    <Field>
                      <FieldLabel>ISBN</FieldLabel>
                      <Input
                        type="text"
                        placeholder="ISBN"
                        value={newBook.isbn}
                        onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <FieldGroup>
                    <Field>
                      <FieldLabel>Category</FieldLabel>
                      <Input
                        type="text"
                        placeholder="Category"
                        value={newBook.category}
                        onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Book
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Books List */}
            <Card>
              <CardHeader>
                <CardTitle>Book Inventory</CardTitle>
                <CardDescription>{books.length} books in library</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Title</th>
                        <th className="text-left py-3 px-4">Author</th>
                        <th className="text-left py-3 px-4">ISBN</th>
                        <th className="text-left py-3 px-4">Category</th>
                      </tr>
                    </thead>
                    <tbody>
                      {books.map(book => (
                        <tr key={book.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{book.title}</td>
                          <td className="py-3 px-4">{book.author}</td>
                          <td className="py-3 px-4">{book.isbn}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
                              {book.category}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
