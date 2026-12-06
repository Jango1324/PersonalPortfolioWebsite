import { Component, type ReactNode } from 'react';

/**
 * Catches a `useGLTF` load failure (missing file → 404) so the demo can fall back to a
 * procedural placeholder instead of crashing the panel. React only supports error boundaries as
 * classes — there's no hook equivalent.
 */
export default class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
