'use client';

import { useState } from 'react';
import { PATInputForm } from '@/components/pat-input-form';
import { AccessReportComponent } from '@/components/access-report';
import { AccessReport } from '@/lib/github';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function Page() {
  const [report, setReport] = useState<AccessReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (org: string, token: string) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          organization: org,
          token: token,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to generate report: ${response.statusText}`);
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewReport = () => {
    setReport(null);
    setError('');
  };

  return (
    <main className="min-h-screen bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-16 text-center">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-white md:text-5xl">
            GitHub Access Report
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Analyze and visualize who has access to your organization's repositories
          </p>
        </div>

        {/* Main content */}
        {error && (
          <div className="mb-6 max-w-md mx-auto">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}

        {report ? (
          <div className="space-y-6">
            <div className="flex justify-center">
              <Button onClick={handleNewReport} variant="outline">
                Generate Another Report
              </Button>
            </div>
            <AccessReportComponent report={report} />
          </div>
        ) : (
          <div className="flex justify-center">
            <PATInputForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>
        )}
      </div>
    </main>
  );
}
