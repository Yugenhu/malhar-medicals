import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-ivory px-5 py-16">
        <div className="max-w-md rounded-3xl border border-stone-line bg-paper p-8 text-center shadow-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brass-soft text-brass-deep">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-editorial text-2xl text-charcoal">Something went wrong</h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            {this.state.message || 'An unexpected display error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-medium text-ivory hover:bg-emerald-ink"
          >
            <RotateCcw className="h-4 w-4" />
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}
