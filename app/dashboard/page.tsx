'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookOpen, Upload, BarChart3, MessageSquare, Settings, LogOut, Plus, Trash2, X } from 'lucide-react';
import { courseAPI, authAPI } from '@/lib/api';

interface Course {
  _id: string;
  name: string;
  subject: string;
  progress: number;
  status: string;
  totalEstimatedHours: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null); // holds course._id
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const userData = await authAPI.getMe();
        setUser(userData);
        const coursesData = await courseAPI.getAll();
        setCourses(coursesData);
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router]);

  const handleLogout = () => {
    const { clearAuthToken } = require('@/lib/api');
    clearAuthToken();
    router.push('/');
  };

  const handleDelete = async (courseId: string) => {
    setDeleting(true);
    try {
      await courseAPI.delete(courseId);
      setCourses((prev) => prev.filter((c) => c._id !== courseId));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete course', err);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const courseToDelete = courses.find((c) => c._id === deleteConfirm);

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold">Sleek</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:bg-muted">
                <Settings className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:bg-muted" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">Dashboard</h1>
          <p className="text-muted-foreground text-lg mb-8">Manage your courses, create study plans, and track your progress</p>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4">
            <Link href="/upload">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Upload className="w-5 h-5 mr-2" />
                Upload Syllabus
              </Button>
            </Link>
            <Link href="/analytics">
              <Button variant="outline" className="border-border text-foreground hover:bg-muted">
                <BarChart3 className="w-5 h-5 mr-2" />
                View Analytics
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" className="border-border text-foreground hover:bg-muted">
                <MessageSquare className="w-5 h-5 mr-2" />
                AI Tutor
              </Button>
            </Link>
          </div>
        </div>

        {/* Courses Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Your Courses</h2>

          {courses.length === 0 ? (
            <div className="bg-card rounded-xl p-12 border border-border text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No courses yet</h3>
              <p className="text-muted-foreground mb-6">Upload a syllabus to create your first course</p>
              <Link href="/upload">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="w-5 h-5 mr-2" />
                  Create Course
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div key={course._id} className="relative group">
                  <Link href={`/course/${course._id}`}>
                    <div className="bg-card rounded-xl p-6 border border-border hover:border-primary transition cursor-pointer h-full">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold flex-1 pr-2">{course.name}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{course.subject}</p>

                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-foreground">Progress</span>
                          <span className="font-semibold">{course.progress}%</span>
                        </div>
                        <div className="bg-muted rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-blue-500 h-full transition-all"
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground">{course.totalEstimatedHours} hours estimated</p>
                    </div>
                  </Link>

                  {/* Delete button — appears on hover */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeleteConfirm(course._id);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 opacity-0 group-hover:opacity-100 hover:bg-red-500/25 hover:text-red-300 transition-all duration-200"
                    title="Delete course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h2 className="text-xl font-bold">Delete Course</h2>
              </div>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="text-muted-foreground hover:text-foreground transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-muted-foreground mb-2">
              Are you sure you want to delete:
            </p>
            <p className="font-semibold text-foreground mb-6 truncate">"{courseToDelete.name}"</p>
            <p className="text-sm text-muted-foreground mb-8">
              This will permanently delete the course and all related study plans. This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-border"
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Course'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
