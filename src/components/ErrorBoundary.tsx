import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare props: ErrorBoundaryProps;
  declare state: ErrorBoundaryState;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Ocurrió un error inesperado al cargar la aplicación.';
    if (error.message.includes('Quota exceeded')) {
      message = 'Se alcanzó el límite diario de la base de datos. Inténtalo nuevamente mañana.';
    } else if (error.message.includes('Missing or insufficient permissions')) {
      message = 'No tienes permisos para completar esta acción. Verifica tu sesión.';
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('App ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[28px] liquid-glass-sheet border border-[#E5E7EB] dark:border-white/10 p-8 text-center space-y-5">
            <span className="font-display text-3xl font-extrabold tracking-tighter">
              N+
            </span>
            <h1 className="font-display text-xl font-bold uppercase tracking-tight">
              Algo salió mal
            </h1>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="editorial-blue-pill px-7 py-3 text-xs font-semibold cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
