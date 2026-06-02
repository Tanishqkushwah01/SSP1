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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        try {
          // Dynamically load pdf.js via CDN to avoid Next.js Webpack issues
          const pdfjsLib = await new Promise<any>((resolve, reject) => {
            if ((window as any).pdfjsLib) {
              resolve((window as any).pdfjsLib);
              return;
            }
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = () => {
              (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
              resolve((window as any).pdfjsLib);
            };
            script.onerror = () => reject(new Error('Failed to load pdf.js'));
            document.head.appendChild(script);
          });

          const arrayBuffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = '';
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n';
          }
          
          setFormData({ ...formData, content: fullText });
        } catch (err) {
          console.error('Error parsing PDF:', err);
          setError('Failed to extract text from PDF. Please ensure it is a valid text-based PDF.');
        }
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          setFormData({ ...formData, content: event.target?.result as string });
        };
        reader.readAsText(file);
      }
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
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-2">Upload Syllabus</h1>
        <p className="text-muted-foreground mb-8">Create a new course by uploading your syllabus</p>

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
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Upload Syllabus *</label>
            <label 
              htmlFor="file-input"
              className="block w-full border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition cursor-pointer bg-card"
            >
              <UploadIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <input
                type="file"
                accept=".txt,.pdf"
                onChange={handleFileChange}
                className="hidden"
                id="file-input"
                required={!formData.content}
              />
              <p className="text-foreground mb-1">Drag and drop your file here, or click to select</p>
              <p className="text-xs text-muted-foreground">Supported formats: TXT, PDF</p>
              {formData.content && <p className="text-sm text-green-500 mt-3 font-medium">File loaded successfully</p>}
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Or paste syllabus content:</label>
            <textarea
              placeholder="Paste your syllabus content here..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full bg-input border border-border text-foreground rounded-lg p-4 min-h-64 focus:outline-none focus:border-ring placeholder:text-muted-foreground"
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
