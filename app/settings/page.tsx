'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save, LogOut } from 'lucide-react';
import { authAPI, clearAuthToken } from '@/lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    theme: 'dark',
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
        setFormData({
          name: userData.name,
          email: userData.email,
          theme: userData.preferences?.theme || 'dark',
          notifications: userData.preferences?.notifications ?? true,
          dailyReminder: userData.preferences?.dailyReminder ?? true,
        });
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await authAPI.updatePreferences({
        theme: formData.theme,
        notifications: formData.notifications,
        dailyReminder: formData.dailyReminder,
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
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold mb-8">Settings</h1>

        <form onSubmit={handleSave} className="space-y-8">
          {message && (
            <div className={`px-4 py-3 rounded-lg text-sm ${
              message.includes('success')
                ? 'bg-green-500/10 border border-green-500 text-green-200'
                : 'bg-red-500/10 border border-red-500 text-red-200'
            }`}>
              {message}
            </div>
          )}

          {/* Account Section */}
          <div className="bg-slate-800/50 rounded-xl p-8 border border-slate-700">
            <h2 className="text-2xl font-bold mb-6">Account Settings</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                  disabled
                />
                <p className="text-xs text-slate-400 mt-2">Contact support to change your name</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                  disabled
                />
                <p className="text-xs text-slate-400 mt-2">Contact support to change your email</p>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="bg-slate-800/50 rounded-xl p-8 border border-slate-700">
            <h2 className="text-2xl font-bold mb-6">Preferences</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Theme</label>
                <select
                  value={formData.theme}
                  onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg p-2 focus:outline-none focus:border-blue-500"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium">Email Notifications</label>
                  <p className="text-xs text-slate-400">Receive updates about your study progress</p>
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
                  <label className="block text-sm font-medium">Daily Reminders</label>
                  <p className="text-xs text-slate-400">Get daily study reminders</p>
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
        <div className="mt-12 bg-red-900/20 rounded-xl p-8 border border-red-700">
          <h2 className="text-2xl font-bold mb-4 text-red-300">Danger Zone</h2>
          <p className="text-slate-300 mb-6">Logging out will clear your session. You can log back in anytime.</p>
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
