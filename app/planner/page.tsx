'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus } from 'lucide-react';
import { studyPlanAPI, courseAPI } from '@/lib/api';

export default function PlannerPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams.get('courseId');
  const [course, setCourse] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dailyHours: 2,
    learningStyle: 'mixed',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (courseId) {
      const loadCourse = async () => {
        try {
          const data = await courseAPI.getOne(courseId);
          setCourse(data);
        } catch (err) {
          console.error('Error loading course:', err);
        }
      };
      loadCourse();
    }
  }, [courseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!courseId || !formData.title) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const result = await studyPlanAPI.create(courseId, {
        title: formData.title,
        description: formData.description,
        dailyHours: formData.dailyHours,
        learningStyle: formData.learningStyle,
      });
      router.push(`/planner/${result.studyPlan._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create study plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href={courseId ? `/course/${courseId}` : '/dashboard'} className="flex items-center gap-2 text-slate-300 hover:text-white w-fit">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-2">Create Study Plan</h1>
        <p className="text-slate-300 mb-8">{course ? `For: ${course.name}` : 'Create a personalized study plan'}</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Plan Title *</label>
            <Input
              type="text"
              placeholder="e.g., Week 1 Study Plan"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="bg-slate-700 border-slate-600 text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description (Optional)</label>
            <textarea
              placeholder="Add notes about this study plan..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg p-3 min-h-24 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Daily Study Hours</label>
              <Input
                type="number"
                min="1"
                max="8"
                step="0.5"
                value={formData.dailyHours}
                onChange={(e) => setFormData({ ...formData, dailyHours: parseFloat(e.target.value) })}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Learning Style</label>
              <select
                value={formData.learningStyle}
                onChange={(e) => setFormData({ ...formData, learningStyle: e.target.value })}
                className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg p-2 focus:outline-none focus:border-blue-500"
              >
                <option value="visual">Visual</option>
                <option value="auditory">Auditory</option>
                <option value="reading">Reading/Writing</option>
                <option value="kinesthetic">Kinesthetic</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
            <h3 className="font-semibold mb-3">Smart Scheduling</h3>
            <p className="text-slate-400 text-sm">
              Our intelligent algorithm will create personalized study sessions based on your daily availability and learning style. Sessions will be optimized for better retention.
            </p>
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
            {loading ? 'Creating Plan...' : 'Create Study Plan'}
          </Button>
        </form>
      </div>
    </main>
  );
}
