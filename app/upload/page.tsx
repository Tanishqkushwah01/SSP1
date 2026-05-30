'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, ArrowLeft, Upload as UploadIcon } from 'lucide-react';
import { syllabusAPI } from '@/lib/api';

export default function UploadPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    semester: '',
    content: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, content: event.target?.result as string });
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.subject || !formData.content) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const result = await syllabusAPI.upload(formData.title, formData.subject, formData.content, formData.semester);
      const courseResult = await syllabusAPI.createCourse(result.syllabus._id, formData.title);
      router.push(`/course/${courseResult.course._id}`);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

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
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-2">Upload Syllabus</h1>
        <p className="text-slate-300 mb-8">Create a new course by uploading your syllabus</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Course Title *</label>
            <Input
              type="text"
              placeholder="e.g., Advanced Mathematics"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="bg-slate-700 border-slate-600 text-white"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Subject *</label>
              <Input
                type="text"
                placeholder="e.g., Mathematics"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="bg-slate-700 border-slate-600 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Semester (Optional)</label>
              <Input
                type="text"
                placeholder="e.g., Fall 2024"
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Upload Syllabus *</label>
            <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-slate-500 transition">
              <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <input
                type="file"
                accept=".txt,.pdf"
                onChange={handleFileChange}
                className="hidden"
                id="file-input"
                required
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <p className="text-slate-300 mb-1">Drag and drop your file here, or click to select</p>
                <p className="text-xs text-slate-400">Supported formats: TXT, PDF</p>
              </label>
              {formData.content && <p className="text-sm text-green-400 mt-3">File loaded successfully</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Or paste syllabus content:</label>
            <textarea
              placeholder="Paste your syllabus content here..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg p-4 min-h-64 focus:outline-none focus:border-blue-500"
            />
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
            {loading ? 'Creating Course...' : 'Create Course'}
          </Button>
        </form>
      </div>
    </main>
  );
}
