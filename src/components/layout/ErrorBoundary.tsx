import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#0B0B0E] p-6">
          <div className="max-w-md rounded-2xl border border-[#30303A]/80 bg-[#16161B] p-6 text-center shadow-elevated">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-[#F43F70]" />
            <h1 className="font-heading text-xl font-bold text-[#F7F4F5]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#8E8E9B]">{this.state.message}</p>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              Reload Application
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
