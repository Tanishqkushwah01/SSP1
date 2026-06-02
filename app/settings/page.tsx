'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save, LogOut } from 'lucide-react';
import { authAPI, clearAuthToken } from '@/lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    notifications: true,
    dailyReminder: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await authAPI.getMe();
        setUser(userData);
        setFormData(prev => ({
          ...prev,
          name: userData.name,
          email: userData.email,
          notifications: userData.preferences?.notifications ?? true,
          dailyReminder: userData.preferences?.dailyReminder ?? true,
        }));
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps — run once on mount only. setTheme is stable.

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await authAPI.updatePreferences({
        name: formData.name,
        preferences: {
          theme: resolvedTheme || 'dark',
          notifications: formData.notifications,
          dailyReminder: formData.dailyReminder,
        },
      });
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage(error.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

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
        <h1 className="text-4xl font-bold mb-8">Settings</h1>

        <form onSubmit={handleSave} className="space-y-8">
          {message && (
            <div className={`px-4 py-3 rounded-lg text-sm ${
              message.includes('success')
                ? 'bg-green-500/10 border border-green-500 text-green-600'
                : 'bg-red-500/10 border border-red-500 text-red-500'
            }`}>
              {message}
            </div>
          )}

          {/* Account Section */}
          <div className="bg-card rounded-xl p-8 border border-border">
            <h2 className="text-2xl font-bold mb-6 text-card-foreground">Account Settings</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Full Name</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled
                />
                <p className="text-xs text-muted-foreground mt-2">Contact support to change your email</p>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="bg-card rounded-xl p-8 border border-border">
            <h2 className="text-2xl font-bold mb-6 text-card-foreground">Preferences</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">Theme</label>
                {/* Value driven by resolvedTheme (live from next-themes) — not from DB/formData */}
                <select
                  value={resolvedTheme || 'dark'}
                  onChange={(e) => handleThemeChange(e.target.value)}
                  className="w-full bg-input border border-border text-foreground rounded-lg p-2 focus:outline-none focus:border-blue-500"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-foreground">Email Notifications</label>
                  <p className="text-xs text-muted-foreground">Receive updates about your study progress</p>
                </div>
                <input
                  type="checkbox"
                  checked={formData.notifications}
                  onChange={(e) => setFormData({ ...formData, notifications: e.target.checked })}
                  className="w-5 h-5 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-foreground">Daily Reminders</label>
                  <p className="text-xs text-muted-foreground">Get daily study reminders</p>
                </div>
                <input
                  type="checkbox"
                  checked={formData.dailyReminder}
                  onChange={(e) => setFormData({ ...formData, dailyReminder: e.target.checked })}
                  className="w-5 h-5 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={saving}>
            <Save className="w-5 h-5 mr-2" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </form>

        {/* Danger Zone */}
        <div className="mt-12 bg-destructive/10 rounded-xl p-8 border border-destructive">
          <h2 className="text-2xl font-bold mb-4 text-destructive">Danger Zone</h2>
          <p className="text-foreground mb-6">Logging out will clear your session. You can log back in anytime.</p>
          <Button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </main>
  );
}
