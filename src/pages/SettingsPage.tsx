import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Bell, Database, LogOut, Shield, Key, Mail, Eye, EyeOff } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { clsx } from 'clsx';

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;

export function SettingsPage() {
  const { user, session, signOut, updatePassword } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'data'>('profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const handlePasswordChange = async (data: PasswordFormValues) => {
    setUpdatingPassword(true);
    try {
      const { error } = await updatePassword(data.newPassword);
      if (error) {
        showToast(error.message, 'error');
      } else {
        showToast('Password updated successfully', 'success');
        passwordForm.reset();
      }
    } catch (error) {
      showToast('Failed to update password', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    showToast('Signed out successfully', 'success');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data & Sync', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 safe-top safe-bottom">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-surface-900/80 backdrop-blur-lg border-b border-surface-200 dark:border-surface-700">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-surface-900 dark:text-surface-100">Settings</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-1 bg-surface-100 dark:bg-surface-800 rounded-xl p-1" role="tablist">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={clsx(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                activeTab === tab.id
                  ? 'bg-white dark:bg-surface-900 text-primary-600 dark:text-primary-400 shadow-card'
                  : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Manage your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-surface-900 dark:text-surface-100">
                    {user?.email || 'User'}
                  </p>
                  <p className="text-sm text-surface-500 dark:text-surface-400">
                    Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                  </p>
                </div>
              </div>
              <div className="border-t border-surface-200 dark:border-surface-700 pt-6">
                <h4 className="font-medium text-surface-900 dark:text-surface-100 mb-4">Account Details</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-surface-400" />
                      <span className="text-surface-600 dark:text-surface-400">Email</span>
                    </div>
                    <span className="font-medium text-surface-900 dark:text-surface-100">{user?.email}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-surface-400" />
                      <span className="text-surface-600 dark:text-surface-400">Auth Provider</span>
                    </div>
                    <span className="font-medium text-surface-900 dark:text-surface-100 capitalize">{session?.user?.app_metadata?.provider || 'Email'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Manage your password and security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium text-surface-900 dark:text-surface-100 mb-4">Change Password</h4>
                <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-4">
                  <div className="relative">
                    <Input
                      label="Current Password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      error={passwordForm.formState.errors.currentPassword?.message}
                      {...passwordForm.register('currentPassword')}
                      autoComplete="current-password"
                      disabled={updatingPassword}
                    >
                      <Key className="w-5 h-5 text-surface-400" />
                    </Input>
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300"
                    >
                      {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="relative">
                    <Input
                      label="New Password"
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      error={passwordForm.formState.errors.newPassword?.message}
                      {...passwordForm.register('newPassword')}
                      autoComplete="new-password"
                      disabled={updatingPassword}
                    >
                      <Key className="w-5 h-5 text-surface-400" />
                    </Input>
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="relative">
                    <Input
                      label="Confirm New Password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      error={passwordForm.formState.errors.confirmPassword?.message}
                      {...passwordForm.register('confirmPassword')}
                      autoComplete="new-password"
                      disabled={updatingPassword}
                    >
                      <Key className="w-5 h-5 text-surface-400" />
                    </Input>
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  <Button type="submit" loading={updatingPassword} className="w-full sm:w-auto">
                    Update Password
                  </Button>
                </form>
              </div>

              <div className="border-t border-surface-200 dark:border-surface-700 pt-6">
                <h4 className="font-medium text-surface-900 dark:text-surface-100 mb-4">Sessions</h4>
                <p className="text-surface-500 dark:text-surface-400 mb-4">
                  You're currently signed in on this device. Signing out will end this session.
                </p>
                <Button variant="outline" onClick={handleSignOut} className="w-full sm:w-auto">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Configure how you receive updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-surface-500 dark:text-surface-400">
                Notification settings will be available in a future update. Currently, the app uses in-app toast notifications for actions.
              </p>
              <div className="space-y-3">
                <label className="flex items-center justify-between cursor-pointer p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-surface-400" />
                    <span className="text-surface-700 dark:text-surface-300">Push Notifications</span>
                  </div>
                  <input type="checkbox" className="w-5 h-5 accent-primary-600" disabled />
                </label>
                <label className="flex items-center justify-between cursor-pointer p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-surface-400" />
                    <span className="text-surface-700 dark:text-surface-300">Email Reports</span>
                  </div>
                  <input type="checkbox" className="w-5 h-5 accent-primary-600" disabled />
                </label>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Data & Sync Tab */}
        {activeTab === 'data' && (
          <Card>
            <CardHeader>
              <CardTitle>Data & Sync</CardTitle>
              <CardDescription>Manage your data synchronization and backup</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium text-surface-900 dark:text-surface-100 mb-4">Sync Status</h4>
                <div className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-primary-600" />
                    <span className="text-surface-700 dark:text-surface-300">Cloud Sync</span>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-medium text-green-600 dark:text-green-400">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Active
                  </span>
                </div>
              </div>

              <div className="border-t border-surface-200 dark:border-surface-700 pt-6">
                <h4 className="font-medium text-surface-900 dark:text-surface-100 mb-4">Data Management</h4>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full sm:w-auto justify-start">
                    <Database className="w-4 h-4" />
                    Export Data (JSON)
                  </Button>
                  <Button variant="outline" className="w-full sm:w-auto justify-start">
                    <Database className="w-4 h-4" />
                    Import Data
                  </Button>
                </div>
              </div>

              <div className="border-t border-surface-200 dark:border-surface-700 pt-6">
                <h4 className="font-medium text-surface-900 dark:text-surface-100 mb-4">Danger Zone</h4>
                <p className="text-surface-500 dark:text-surface-400 mb-4">
                  These actions are irreversible. Please proceed with caution.
                </p>
                <Button variant="danger" className="w-full sm:w-auto">
                  <Shield className="w-4 h-4" />
                  Delete All Data
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}