import React from 'react';

export default function Login() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 text-center">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Login Page</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          Welcome back to FlexSpace client portal. Please sign in to your workspace.
        </p>
        <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-300">
          [Authentication Form Component Placeholder]
        </div>
      </div>
    </div>
  );
}
