'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Clock, TrendingUp, Trash2, X } from 'lucide-react';
import { courseAPI, studyPlanAPI, revisionAPI } from '@/lib/api';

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
  const [revisionSchedules, setRevisionSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletePlanConfirm, setDeletePlanConfirm] = useState<string | null>(null);
  const [deletingPlan, setDeletingPlan] = useState(false);
  const [deleteRevisionConfirm, setDeleteRevisionConfirm] = useState<string | null>(null);
  const [deletingRevision, setDeletingRevision] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const courseData = await courseAPI.getOne(courseId);
        setCourse(courseData);
        const plansData = await studyPlanAPI.getByCourse(courseId);
        setStudyPlans(plansData);
        const revisionsData = await revisionAPI.getByCourse(courseId);
        setRevisionSchedules(revisionsData);
      } catch (error) {
        console.error('Error loading course:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [courseId]);

  const handlePlanDelete = async (planId: string) => {
    setDeletingPlan(true);
    try {
      await studyPlanAPI.delete(planId);
      setStudyPlans((prev) => prev.filter((p) => p._id !== planId));
      setDeletePlanConfirm(null);
    } catch (err) {
      console.error('Failed to delete study plan', err);
    } finally {
      setDeletingPlan(false);
    }
  };

  const handleRevisionDelete = async (scheduleId: string) => {
    setDeletingRevision(true);
    try {
      await revisionAPI.delete(scheduleId);
      setRevisionSchedules((prev) => prev.filter((s) => s._id !== scheduleId));
      setDeleteRevisionConfirm(null);
    } catch (err) {
      console.error('Failed to delete revision schedule', err);
    } finally {
      setDeletingRevision(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p>Course not found</p>
      </div>
    );
  }

  const planToDelete = studyPlans.find((p) => p._id === deletePlanConfirm);
  const revisionToDelete = revisionSchedules.find((s) => s._id === deleteRevisionConfirm);

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground w-fit">
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Course Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2">{course.name}</h1>
          <p className="text-muted-foreground text-lg mb-6">{course.subject}</p>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Progress</p>
                  <p className="text-2xl font-bold">{course.progress}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Estimated Hours</p>
                  <p className="text-2xl font-bold">{course.totalEstimatedHours}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Topics</p>
                  <p className="text-2xl font-bold">{course.topics?.length || 0}</p>
                </div>
                <BookOpen className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <Link href={`/planner?courseId=${courseId}`}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Create Study Plan</Button>
            </Link>
            <Link href={`/revision?courseId=${courseId}`}>
              <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                Revision Schedule
              </Button>
            </Link>
          </div>
        </div>

        {/* Topics */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Course Topics</h2>
          <div className="space-y-4">
            {course.topics?.map((topic) => (
              <div key={topic.id} className="bg-card rounded-lg p-6 border border-border">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold">{topic.name}</h3>
                  <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full">{topic.estimatedHours}h</span>
                </div>
                <p className="text-muted-foreground">{topic.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Study Plans */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Study Plans</h2>
          {studyPlans.length === 0 ? (
            <div className="bg-card rounded-lg p-12 text-center border border-border">
              <p className="text-muted-foreground mb-4">No study plans yet. Create one to get started!</p>
              <Link href={`/planner?courseId=${courseId}`}>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Create Study Plan</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {studyPlans.map((plan) => (
                <div key={plan._id} className="relative group">
                  <Link href={`/planner/${plan._id}`}>
                    <div className="bg-card rounded-lg p-6 border border-border hover:border-primary transition cursor-pointer">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold pr-8">{plan.title}</h3>
                        <span className="text-xs bg-green-600 text-white px-3 py-1 rounded-full">{plan.status}</span>
                      </div>
                      <p className="text-muted-foreground text-sm">{plan.completedSessions} / {plan.totalSessions} sessions completed</p>
                    </div>
                  </Link>

                  {/* Delete button — appears on hover */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeletePlanConfirm(plan._id);
                    }}
                    className="absolute top-4 right-16 md:right-24 w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 opacity-0 group-hover:opacity-100 hover:bg-red-500/25 hover:text-red-300 transition-all duration-200"
                    title="Delete study plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revision Schedules */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Revision Schedules</h2>
          {revisionSchedules.length === 0 ? (
            <div className="bg-card rounded-lg p-12 text-center border border-border">
              <p className="text-muted-foreground mb-4">No revision schedules yet.</p>
              <Link href={`/revision?courseId=${courseId}`}>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Create Revision Schedule</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {revisionSchedules.map((schedule) => (
                <div key={schedule._id} className="relative group">
                  <Link href={`/revision/${schedule._id}`}>
                    <div className="bg-card rounded-lg p-6 border border-border hover:border-primary transition cursor-pointer">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold pr-8">{schedule.topic}</h3>
                        <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full">Active</span>
                      </div>
                      <p className="text-muted-foreground text-sm">{schedule.masteredCards || 0} / {schedule.totalCards || 0} cards mastered</p>
                    </div>
                  </Link>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeleteRevisionConfirm(schedule._id);
                    }}
                    className="absolute top-4 right-16 md:right-24 w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 opacity-0 group-hover:opacity-100 hover:bg-red-500/25 hover:text-red-300 transition-all duration-200"
                    title="Delete revision schedule"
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
      {deletePlanConfirm && planToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h2 className="text-xl font-bold">Delete Study Plan</h2>
              </div>
              <button
                onClick={() => setDeletePlanConfirm(null)}
                className="text-muted-foreground hover:text-foreground transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-muted-foreground mb-2">
              Are you sure you want to delete:
            </p>
            <p className="font-semibold text-foreground mb-6 truncate">"{planToDelete.title}"</p>
            <p className="text-sm text-muted-foreground mb-8">
              This will permanently delete this study plan and its schedule. This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-border"
                onClick={() => setDeletePlanConfirm(null)}
                disabled={deletingPlan}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => handlePlanDelete(deletePlanConfirm)}
                disabled={deletingPlan}
              >
                {deletingPlan ? 'Deleting...' : 'Delete Plan'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Revision Confirmation Modal */}
      {deleteRevisionConfirm && revisionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h2 className="text-xl font-bold">Delete Revision Schedule</h2>
              </div>
              <button
                onClick={() => setDeleteRevisionConfirm(null)}
                className="text-muted-foreground hover:text-foreground transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-muted-foreground mb-2">
              Are you sure you want to delete:
            </p>
            <p className="font-semibold text-foreground mb-6 truncate">"{revisionToDelete.topic}"</p>
            <p className="text-sm text-muted-foreground mb-8">
              This will permanently delete this revision schedule and its flashcards. This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-border"
                onClick={() => setDeleteRevisionConfirm(null)}
                disabled={deletingRevision}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => handleRevisionDelete(deleteRevisionConfirm)}
                disabled={deletingRevision}
              >
                {deletingRevision ? 'Deleting...' : 'Delete Schedule'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

