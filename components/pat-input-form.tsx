'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface PATInputFormProps {
  onSubmit: (org: string, token: string) => Promise<void>;
  isLoading: boolean;
}

export function PATInputForm({ onSubmit, isLoading }: PATInputFormProps) {
  const [organization, setOrganization] = useState('');
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!organization.trim()) {
      setError('Please enter an organization name');
      return;
    }

    if (!token.trim()) {
      setError('Please enter a GitHub Personal Access Token');
      return;
    }

    try {
      await onSubmit(organization.trim(), token.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <Card className="w-full max-w-md border-slate-700 bg-slate-900">
      <CardHeader>
        <CardTitle className="text-white">GitHub Access Report</CardTitle>
        <CardDescription className="text-slate-400">
          Enter your organization and personal access token
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="org" className="text-sm font-medium text-slate-200">
              Organization Name
            </label>
            <Input
              id="org"
              placeholder="e.g., vercel"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              disabled={isLoading}
              className="border-slate-600 bg-slate-800 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="token" className="text-sm font-medium text-slate-200">
              GitHub Personal Access Token
            </label>
            <div className="relative">
              <Input
                id="token"
                type={showToken ? 'text' : 'password'}
                placeholder="ghp_..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={isLoading}
                className="border-slate-600 bg-slate-800 text-white placeholder:text-slate-500 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                tabIndex={-1}
              >
                {showToken ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Alert className="border-slate-700 bg-slate-800">
            <AlertCircle className="h-4 w-4 text-blue-400" />
            <AlertDescription className="text-slate-300">
              Your token is only used for this request and never stored. Create a token at{' '}
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-medium text-blue-400 hover:text-blue-300"
              >
                github.com/settings/tokens
              </a>{' '}
              with repo and read:org permissions.
            </AlertDescription>
          </Alert>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Report...
              </>
            ) : (
              'Generate Report'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
