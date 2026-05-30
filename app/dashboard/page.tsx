'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookOpen, Upload, BarChart3, MessageSquare, Settings, LogOut, Plus } from 'lucide-react';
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold">Sleek</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">Welcome, {user?.name}</span>
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="text-slate-300 hover:bg-slate-700">
                <Settings className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="text-slate-300 hover:bg-slate-700" onClick={handleLogout}>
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
          <p className="text-slate-300 text-lg mb-8">Manage your courses, create study plans, and track your progress</p>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4">
            <Link href="/upload">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Upload className="w-5 h-5 mr-2" />
                Upload Syllabus
              </Button>
            </Link>
            <Link href="/analytics">
              <Button variant="outline" className="border-slate-600 text-white hover:bg-slate-700">
                <BarChart3 className="w-5 h-5 mr-2" />
                View Analytics
              </Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" className="border-slate-600 text-white hover:bg-slate-700">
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
            <div className="bg-slate-800/50 rounded-xl p-12 border border-slate-700 text-center">
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No courses yet</h3>
              <p className="text-slate-400 mb-6">Upload a syllabus to create your first course</p>
              <Link href="/upload">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-5 h-5 mr-2" />
                  Create Course
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Link key={course._id} href={`/course/${course._id}`}>
                  <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition cursor-pointer">
                    <h3 className="text-lg font-bold mb-2">{course.name}</h3>
                    <p className="text-sm text-slate-400 mb-4">{course.subject}</p>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-300">Progress</span>
                        <span className="font-semibold">{course.progress}%</span>
                      </div>
                      <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-blue-500 h-full transition-all"
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">{course.totalEstimatedHours} hours estimated</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
