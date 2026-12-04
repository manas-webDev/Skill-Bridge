import { Component } from 'react';

import { AlertTriangle } from 'lucide-react';

import { Button } from '../common/Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    const readable =
      error?.message ||
      (typeof error === 'string' ? error : 'Something went wrong while loading this page.');
    return { hasError: true, message: readable };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-line rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-3 text-danger">
              <AlertTriangle className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h1 className="text-xl text-ink">
                Unexpected Application Error
              </h1>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Something went wrong. Please reload the page.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <Button
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
              >
                Return Home
              </Button>
              <Button variant="secondary" onClick={() => window.location.reload()}>
                Reload Page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
