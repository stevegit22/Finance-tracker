import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Wallet, Mail, Lock } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type SignupFormValues = z.infer<typeof signupSchema>;

export function AuthPage() {
  const { signIn, signUp, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const handleLogin = async (data: LoginFormValues) => {
    const { error } = await signIn(data.email, data.password);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Welcome back!', 'success');
    }
  };

  const handleSignup = async (data: SignupFormValues) => {
    const { error } = await signUp(data.email, data.password);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Account created! Please check your email to verify.', 'success');
    }
  };

  const switchMode = () => {
    setIsLogin(prev => !prev);
    loginForm.reset();
    signupForm.reset();
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex items-center justify-center p-4 safe-top safe-bottom">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-2">
            {isLogin ? 'Sign in to track your finances' : 'Start tracking your income, expenses, and WiFi usage'}
          </p>
        </div>

        <Card className="shadow-soft">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl">{isLogin ? 'Sign In' : 'Sign Up'}</CardTitle>
            <CardDescription>
              {isLogin
                ? 'Enter your credentials to access your account'
                : 'Create your free account to get started'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-2">
            {isLogin ? (
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  error={loginForm.formState.errors.email?.message}
                  {...loginForm.register('email')}
                  autoComplete="email"
                  disabled={authLoading}
                >
                  <Mail className="w-5 h-5 text-surface-400" />
                </Input>

                <div className="relative">
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    error={loginForm.formState.errors.password?.message}
                    {...loginForm.register('password')}
                    autoComplete="current-password"
                    disabled={authLoading}
                  >
                    <Lock className="w-5 h-5 text-surface-400" />
                  </Input>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <Button type="submit" className="w-full" loading={authLoading} size="lg">
                  {isLogin ? 'Sign In' : 'Create Account'}
                </Button>
              </form>
            ) : (
              <form onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  error={signupForm.formState.errors.email?.message}
                  {...signupForm.register('email')}
                  autoComplete="email"
                  disabled={authLoading}
                >
                  <Mail className="w-5 h-5 text-surface-400" />
                </Input>

                <div className="relative">
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    error={signupForm.formState.errors.password?.message}
                    {...signupForm.register('password')}
                    autoComplete="new-password"
                    disabled={authLoading}
                  >
                    <Lock className="w-5 h-5 text-surface-400" />
                  </Input>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <div className="relative">
                  <Input
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    error={signupForm.formState.errors.confirmPassword?.message}
                    {...signupForm.register('confirmPassword')}
                    autoComplete="new-password"
                    disabled={authLoading}
                  >
                    <Lock className="w-5 h-5 text-surface-400" />
                  </Input>
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-[38px] text-surface-400 hover:text-surface-600 dark:hover:text-surface-300"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <Button type="submit" className="w-full" loading={authLoading} size="lg">
                  Create Account
                </Button>
              </form>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pt-4">
            <Button
              variant="ghost"
              className="w-full"
              onClick={switchMode}
              disabled={authLoading}
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </Button>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-surface-500 dark:text-surface-400 mt-6 max-w-sm mx-auto">
          By continuing, you agree to our Terms of Service and Privacy Policy.
          Your data is encrypted and synced securely across devices.
        </p>
      </div>
    </div>
  );
}