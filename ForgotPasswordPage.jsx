import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../components/Logo';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import { useFinance } from '../../context/FinanceContext';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useFinance();
  const [email, setEmail] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    await requestPasswordReset(email);
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="dashboard-gradient p-8 text-white sm:p-10">
          <Logo />
          <h1 className="mt-8 text-4xl font-bold">Forgot password</h1>
          <p className="mt-3 max-w-xl text-slate-300">
            This demo reset flow keeps the project presentation complete while staying educational.
          </p>
        </div>

        <div className="bg-white p-8 text-slate-900 sm:p-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <FormField
              label="Email address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your registered email"
            />
            <Button type="submit" variant="gradient" className="w-full">
              Send reset link
            </Button>
          </form>

          <p className="mt-6 text-sm text-slate-500">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Back to login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
