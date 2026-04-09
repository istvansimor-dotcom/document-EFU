import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { AlertCircle, CheckCircle, Clock, Zap } from 'lucide-react';
import { useParams } from 'wouter';
import { useState } from 'react';

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const [activeTab, setActiveTab] = useState<'overview' | 'audits' | 'data'>('overview');

  const projectIdNum = parseInt(projectId || '0');

  // Fetch project overview
  const { data: projectData, isLoading } = trpc.efu.getProject.useQuery(
    { projectId: projectIdNum },
    { enabled: projectIdNum > 0 }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Loading project...</p>
      </div>
    );
  }

  if (!projectData?.project) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Project not found</p>
      </div>
    );
  }

  const { project, audits, latestResults, alerts } = projectData;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4">
            <a href="/dashboard" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              ← Back to Dashboard
            </a>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
          <p className="text-slate-600 mt-2">{project.description}</p>
          <div className="flex gap-4 mt-4 text-sm text-slate-600">
            {project.location && <span>📍 {project.location}</span>}
            {project.populationServed && <span>👥 {project.populationServed.toLocaleString()} people</span>}
            <span>Type: {project.projectType}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {(['overview', 'audits', 'data'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Latest Results */}
            {latestResults && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Latest Audit Results</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* UME Card */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-slate-600">UME</CardTitle>
                      <CardDescription>Urban Metabolic Efficiency</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-slate-900">
                        {(latestResults.ume / 100).toFixed(1)}%
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        {latestResults.ume / 100 > 70
                          ? '✓ High efficiency'
                          : latestResults.ume / 100 > 50
                            ? '⚠ Moderate efficiency'
                            : '✗ Low efficiency'}
                      </p>
                    </CardContent>
                  </Card>

                  {/* FLR Card */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-slate-600">FLR</CardTitle>
                      <CardDescription>Leakage Rate</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-slate-900">
                        {(latestResults.flr / 100).toFixed(1)}%
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        {latestResults.flr / 100 < 30
                          ? '✓ Good'
                          : latestResults.flr / 100 < 50
                            ? '⚠ Moderate'
                            : '✗ High'}
                      </p>
                    </CardContent>
                  </Card>

                  {/* MROI Card */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-slate-600">MROI</CardTitle>
                      <CardDescription>Metabolic ROI</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-slate-900">
                        {(latestResults.mroi / 100).toFixed(2)}
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        {latestResults.mroi / 100 > 10
                          ? '✓ High alpha'
                          : latestResults.mroi / 100 > 1
                            ? '✓ Positive'
                            : '✗ Negative'}
                      </p>
                    </CardContent>
                  </Card>

                  {/* Classification Card */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-slate-600">Classification</CardTitle>
                      <CardDescription>Metabolic Filter</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold capitalize">
                        <span
                          className={`${
                            latestResults.classification === 'regenerative'
                              ? 'text-green-600'
                              : latestResults.classification === 'supportive'
                                ? 'text-blue-600'
                                : 'text-red-600'
                          }`}
                        >
                          {latestResults.classification}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">Level: {latestResults.metabolicFilterLevel}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Active Alerts */}
            {alerts && alerts.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Active Alerts</h2>
                <div className="space-y-4">
                  {alerts.map((alert) => (
                    <Card
                      key={alert.id}
                      className={`border-l-4 ${
                        alert.severity === 'critical'
                          ? 'border-l-red-500 bg-red-50'
                          : alert.severity === 'warning'
                            ? 'border-l-yellow-500 bg-yellow-50'
                            : 'border-l-blue-500 bg-blue-50'
                      }`}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <AlertCircle
                              className={
                                alert.severity === 'critical'
                                  ? 'text-red-600'
                                  : alert.severity === 'warning'
                                    ? 'text-yellow-600'
                                    : 'text-blue-600'
                              }
                            />
                            <div>
                              <p className="font-semibold capitalize">{alert.alertType.replace('_', ' ')}</p>
                              <p className="text-sm text-slate-600">
                                Value: {alert.currentValue} | Threshold: {alert.threshold}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'audits' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Audit Cycles</h2>
              <Button>Start New Audit</Button>
            </div>

            {audits && audits.length > 0 ? (
              <div className="space-y-4">
                {audits.map((audit) => (
                  <Card key={audit.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {audit.phase === 'completed' ? (
                            <CheckCircle className="text-green-600" />
                          ) : (
                            <Clock className="text-blue-600" />
                          )}
                          <div>
                            <p className="font-semibold text-slate-900 capitalize">{audit.phase} Phase</p>
                            <p className="text-sm text-slate-600">
                              Started {new Date(audit.startDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium capitalize text-slate-900">{audit.status}</p>
                          <p className="text-xs text-slate-500">
                            {audit.endDate
                              ? `Ended ${new Date(audit.endDate).toLocaleDateString()}`
                              : 'Ongoing'}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-slate-600 mb-4">No audits yet. Start the first audit cycle.</p>
                  <Button>Create First Audit</Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === 'data' && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Biophysical Data Entry</h2>
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-slate-600 mb-4">Data entry interface coming soon</p>
                <p className="text-sm text-slate-500">
                  Record energy, water, food, waste, and work hours data for your audits.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
