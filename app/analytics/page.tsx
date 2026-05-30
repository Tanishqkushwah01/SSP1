'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, TrendingUp, Flame, BookOpen, Target } from 'lucide-react';
import { courseAPI, analyticsAPI } from '@/lib/api';

interface AnalyticsData {
  totalStudyHours: number;
  currentStreak: number;
  longestStreak: number;
  averageAccuracy: string;
  totalSessions: number;
  totalReviews: number;
  dailyStats: any[];
}

export default function AnalyticsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const coursesData = await courseAPI.getAll();
        setCourses(coursesData);
        if (coursesData.length > 0) {
          setSelectedCourse(coursesData[0]._id);
        }
      } catch (error) {
        console.error('Error loading courses:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    const loadAnalytics = async () => {
      if (!selectedCourse) return;
      try {
        const data = await analyticsAPI.getSummary(selectedCourse);
        setAnalytics(data);
      } catch (error) {
        console.error('Error loading analytics:', error);
      }
    };

    loadAnalytics();
  }, [selectedCourse]);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-slate-300 hover:text-white w-fit">
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-8">Learning Analytics</h1>

        {/* Course Selector */}
        <div className="mb-8">
          <label className="block text-sm font-medium mb-3">Select Course</label>
          <select
            value={selectedCourse || ''}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full md:w-64 bg-slate-700 border border-slate-600 text-white rounded-lg p-3 focus:outline-none focus:border-blue-500"
          >
            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        {analytics ? (
          <>
            {/* Key Metrics */}
            <div className="grid md:grid-cols-4 gap-6 mb-12">
              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Total Study Hours</p>
                    <p className="text-3xl font-bold">{analytics.totalStudyHours}</p>
                  </div>
                  <BookOpen className="w-10 h-10 text-blue-500" />
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Current Streak</p>
                    <p className="text-3xl font-bold">{analytics.currentStreak}</p>
                  </div>
                  <Flame className="w-10 h-10 text-orange-500" />
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Longest Streak</p>
                    <p className="text-3xl font-bold">{analytics.longestStreak}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-green-500" />
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Avg Accuracy</p>
                    <p className="text-3xl font-bold">{analytics.averageAccuracy}%</p>
                  </div>
                  <Target className="w-10 h-10 text-purple-500" />
                </div>
              </div>
            </div>

            {/* Study Sessions */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <h2 className="text-xl font-bold mb-6">Summary</h2>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Total Sessions</span>
                    <span className="font-bold">{analytics.totalSessions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Total Reviews</span>
                    <span className="font-bold">{analytics.totalReviews}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Avg Daily Study</span>
                    <span className="font-bold">{(analytics.totalStudyHours / Math.max(1, analytics.totalSessions)).toFixed(1)}h</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {analytics.dailyStats.slice(-7).reverse().map((stat, index) => (
                    <div key={index} className="text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-300">{new Date(stat.date).toLocaleDateString()}</span>
                        <span className="font-bold">{stat.studyHours}h - {stat.accuracy.toFixed(0)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-slate-800/50 rounded-xl p-12 text-center border border-slate-700">
            <p className="text-slate-400">No analytics data yet. Start studying to track your progress!</p>
          </div>
        )}
      </div>
    </main>
  );
}
