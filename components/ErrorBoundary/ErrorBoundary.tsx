'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="as-section">
          <div className="as-container">
            <div className="as-studio-notice">
              <p className="as-eyebrow">Something went wrong</p>
              <h2 className="as-section-title">Unable to load this view</h2>
              <p className="as-section-desc">
                Please refresh the page or try again in a moment.
              </p>
              <button
                type="button"
                className="as-btn as-btn-gold"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
