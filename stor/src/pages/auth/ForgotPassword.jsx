import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Smartphone, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Enter email/phone, 2: Enter OTP, 3: Reset password
  const [resetType, setResetType] = useState('email');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const identifier = formData.get('identifier');

    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      if (step === 1) {
        toast.success(`Reset code sent to your ${resetType}`);
        setStep(2);
      } else if (step === 2) {
        toast.success('Code verified successfully');
        setStep(3);
      } else {
        toast.success('Password reset successfully');
        // Redirect to login after successful reset
        window.location.href = '/login';
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md w-full">
        {/* Back to Login */}
        <Link
          to="/login"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Link>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
              <Lock className="h-6 w-6 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {step === 1 && 'Reset Your Password'}
              {step === 2 && 'Enter Verification Code'}
              {step === 3 && 'Create New Password'}
            </h1>
            <p className="text-gray-600 mt-2">
              {step === 1 && 'Enter your email or phone to receive a reset code'}
              {step === 2 && 'Enter the 6-digit code sent to your account'}
              {step === 3 && 'Create a new password for your account'}
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                    step === stepNumber
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : step > stepNumber
                      ? 'bg-green-100 border-green-500 text-green-600'
                      : 'bg-gray-100 border-gray-300 text-gray-500'
                  }`}
                >
                  {step > stepNumber ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    stepNumber
                  )}
                </div>
                {stepNumber < 3 && (
                  <div
                    className={`h-1 w-16 ${
                      step > stepNumber ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <>
                {/* Reset Type Toggle */}
                <div className="flex border rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setResetType('email')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${
                      resetType === 'email'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Mail className="inline h-4 w-4 mr-2" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetType('phone')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${
                      resetType === 'phone'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Smartphone className="inline h-4 w-4 mr-2" />
                    Phone
                  </button>
                </div>

                {/* Identifier Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {resetType === 'email' ? 'Email Address' : 'Phone Number'}
                  </label>
                  <Input
                    type={resetType === 'email' ? 'email' : 'tel'}
                    name="identifier"
                    placeholder={
                      resetType === 'email'
                        ? 'you@example.com'
                        : '+1 (555) 123-4567'
                    }
                    required
                    startIcon={
                      resetType === 'email' ? (
                        <Mail className="h-5 w-5" />
                      ) : (
                        <Smartphone className="h-5 w-5" />
                      )
                    }
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    6-Digit Verification Code
                  </label>
                  <div className="flex space-x-3">
                    {[...Array(6)].map((_, i) => (
                      <Input
                        key={i}
                        type="text"
                        maxLength="1"
                        name={`code-${i}`}
                        className="text-center text-lg font-semibold"
                        required
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Enter the code sent to your {resetType}
                  </p>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => toast.success('New code sent')}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Didn't receive code? Resend
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                  </label>
                  <Input
                    type="password"
                    name="newPassword"
                    placeholder="Enter new password"
                    required
                    minLength="8"
                    startIcon={<Lock className="h-5 w-5" />}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum 8 characters with letters and numbers
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                  </label>
                  <Input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm new password"
                    required
                    minLength="8"
                    startIcon={<Lock className="h-5 w-5" />}
                  />
                </div>
              </>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
            >
              {step === 1 && 'Send Reset Code'}
              {step === 2 && 'Verify Code'}
              {step === 3 && 'Reset Password'}
            </Button>
          </form>

          {/* Help Text */}
          <div className="mt-6 pt-6 border-t text-center">
            <p className="text-sm text-gray-600">
              Need help?{' '}
              <a href="mailto:support@inventorypro.com" className="text-blue-600 hover:text-blue-800">
                Contact Support
              </a>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            By proceeding, you agree to our{' '}
            <a href="#" className="text-blue-600 hover:text-blue-800">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-blue-600 hover:text-blue-800">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;