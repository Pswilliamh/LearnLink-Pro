import React from 'react';
import { ShieldAlert, RotateCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('LearnLink Pro ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Something went wrong while communicating with LearnLink Pro services.';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyMessage =
          'Daily database quota has been reached. Quota resets automatically tomorrow.';
      } else if (
        this.state.errorMessage.includes('Missing or insufficient permissions')
      ) {
        friendlyMessage =
          'Your account does not have permission for that action. Please sign in with an approved LearnLink Pro account or contact us on WhatsApp.';
      }

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-950 text-amber-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-blue-950 font-display">
              LearnLink Pro Needs a Quick Refresh
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <RotateCw className="w-4 h-4 text-amber-300" />
              Reload LearnLink Pro
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
