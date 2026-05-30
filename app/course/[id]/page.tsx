'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Clock, TrendingUp } from 'lucide-react';
import { courseAPI, studyPlanAPI } from '@/lib/api';

interface Topic {
  id: string;
  name: string;
  description: string;
  estimatedHours: number;
}

interface Course {
  _id: string;
  name: string;
  description: string;
  subject: string;
  topics: Topic[];
  totalEstimatedHours: number;
  progress: number;
  status: string;
}

export default function CoursePage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [studyPlans, setStudyPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const courseData = await courseAPI.getOne(courseId);
        setCourse(courseData);
        const plansData = await studyPlanAPI.getByCourse(courseId);
        setStudyPlans(plansData);
      } catch (error) {
        console.error('Error loading course:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [courseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center">
        <p>Course not found</p>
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
            Back to Courses
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Course Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2">{course.name}</h1>
          <p className="text-slate-300 text-lg mb-6">{course.subject}</p>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Progress</p>
                  <p className="text-2xl font-bold">{course.progress}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Estimated Hours</p>
                  <p className="text-2xl font-bold">{course.totalEstimatedHours}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Topics</p>
                  <p className="text-2xl font-bold">{course.topics.length}</p>
                </div>
                <BookOpen className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <Link href={`/planner?courseId=${courseId}`}>
              <Button className="bg-blue-600 hover:bg-blue-700">Create Study Plan</Button>
            </Link>
            <Link href={`/revision?courseId=${courseId}`}>
              <Button variant="outline" className="border-slate-600 text-white hover:bg-slate-700">
                Revision Schedule
              </Button>
            </Link>
          </div>
        </div>

        {/* Topics */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Course Topics</h2>
          <div className="space-y-4">
            {course.topics.map((topic) => (
              <div key={topic.id} className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold">{topic.name}</h3>
                  <span className="text-xs bg-blue-600 px-3 py-1 rounded-full">{topic.estimatedHours}h</span>
                </div>
                <p className="text-slate-400">{topic.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Study Plans */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Study Plans</h2>
          {studyPlans.length === 0 ? (
            <div className="bg-slate-800/50 rounded-lg p-12 text-center border border-slate-700">
              <p className="text-slate-400 mb-4">No study plans yet. Create one to get started!</p>
              <Link href={`/planner?courseId=${courseId}`}>
                <Button className="bg-blue-600 hover:bg-blue-700">Create Study Plan</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {studyPlans.map((plan) => (
                <Link key={plan._id} href={`/planner/${plan._id}`}>
                  <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700 hover:border-slate-600 transition cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-semibold">{plan.title}</h3>
                      <span className="text-xs bg-green-600 px-3 py-1 rounded-full">{plan.status}</span>
                    </div>
                    <p className="text-slate-400 text-sm">{plan.completedSessions} / {plan.totalSessions} sessions completed</p>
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
