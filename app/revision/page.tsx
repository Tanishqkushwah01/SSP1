'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft } from 'lucide-react';
import { revisionAPI } from '@/lib/api';

export default function RevisionPage() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get('courseId');
  const [formData, setFormData] = useState({
    topic: '',
    cards: [{ question: '', answer: '' }],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCardChange = (index: number, field: string, value: string) => {
    const newCards = [...formData.cards];
    newCards[index] = { ...newCards[index], [field]: value };
    setFormData({ ...formData, cards: newCards });
  };

  const handleAddCard = () => {
    setFormData({
      ...formData,
      cards: [...formData.cards, { question: '', answer: '' }],
    });
  };

  const handleRemoveCard = (index: number) => {
    setFormData({
      ...formData,
      cards: formData.cards.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!courseId || !formData.topic || formData.cards.some((c) => !c.question || !c.answer)) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await revisionAPI.create(courseId, formData.topic, formData.cards);
      // Redirect to course page
      window.location.href = `/course/${courseId}`;
    } catch (err: any) {
      setError(err.message || 'Failed to create revision schedule');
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
        <h1 className="text-4xl font-bold mb-2">Revision Schedule</h1>
        <p className="text-muted-foreground mb-8">Create flashcards for spaced repetition learning</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Topic *</label>
            <Input
              type="text"
              placeholder="e.g., Photosynthesis"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              className="bg-input border-border text-foreground"
              required
            />
          </div>

          {/* Flashcards */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Flashcards</h2>
            <div className="space-y-4">
              {formData.cards.map((card, index) => (
                <div key={index} className="bg-card rounded-lg p-6 border border-border">
                  <h3 className="font-semibold mb-4">Card {index + 1}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Question</label>
                      <textarea
                        placeholder="Enter question..."
                        value={card.question}
                        onChange={(e) => handleCardChange(index, 'question', e.target.value)}
                        className="w-full bg-input border border-border text-foreground rounded-lg p-3 min-h-20 focus:outline-none focus:border-ring"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Answer</label>
                      <textarea
                        placeholder="Enter answer..."
                        value={card.answer}
                        onChange={(e) => handleCardChange(index, 'answer', e.target.value)}
                        className="w-full bg-input border border-border text-foreground rounded-lg p-3 min-h-20 focus:outline-none focus:border-ring"
                        required
                      />
                    </div>
                    {formData.cards.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRemoveCard(index)}
                        className="w-full"
                      >
                        Remove Card
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full mt-4 border-border text-foreground hover:bg-accent"
              onClick={handleAddCard}
            >
              + Add Card
            </Button>
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
            {loading ? 'Creating Schedule...' : 'Create Revision Schedule'}
          </Button>
        </form>
      </div>
    </main>
  );
}
