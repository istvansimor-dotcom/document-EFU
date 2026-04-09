import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { AlertCircle, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'wouter';

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Fetch user's projects
  const { data: projects, isLoading: projectsLoading } = trpc.efu.listProjects.useQuery();

  // Fetch alerts
  const selectedProject = projects?.[0];
  const { data: alerts } = trpc.efu.getAlerts.useQuery(
    { projectId: selectedProject?.id || 0 },
    { enabled: !!selectedProject?.id }
  );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">EFU System</h1>
          <p className="text-xl text-slate-300 mb-8">Metabolic Audit Platform</p>
          <p className="text-slate-400">Please log in to continue</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">EFU Dashboard</h1>
              <p className="text-slate-600 mt-1">Civilization Metabolic Monitoring</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600">Welcome, {user.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Projects Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Your Projects</h2>
            <Button onClick={() => setLocation('/projects/new')} variant="default">
              Create Project
            </Button>
          </div>

          {projectsLoading ? (
            <div className="text-center py-12">
              <p className="text-slate-600">Loading projects...</p>
            </div>
          ) : projects && projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setLocation(`/projects/${project.id}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <CardDescription>{project.projectType}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {project.location && <p className="text-slate-600">📍 {project.location}</p>}
                      {project.populationServed && (
                        <p className="text-slate-600">👥 {project.populationServed.toLocaleString()} people</p>
                      )}
                      <p className="text-slate-500 text-xs">
                        Created {new Date(project.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-slate-600 mb-4">No projects yet. Create one to get started.</p>
                <Button onClick={() => setLocation('/projects/new')}>Create Your First Project</Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Alerts Section */}
        {selectedProject && alerts && alerts.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Active Alerts (CEWS)</h2>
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
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <AlertCircle
                          className={`mt-1 ${
                            alert.severity === 'critical'
                              ? 'text-red-600'
                              : alert.severity === 'warning'
                                ? 'text-yellow-600'
                                : 'text-blue-600'
                          }`}
                        />
                        <div>
                          <p className="font-semibold text-slate-900 capitalize">{alert.alertType.replace('_', ' ')}</p>
                          <p className="text-sm text-slate-600 mt-1">
                            Current value: {alert.currentValue} | Threshold: {alert.threshold}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Acknowledge alert
                        }}
                      >
                        Acknowledge
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Key Metrics Info */}
        <div className="bg-white rounded-lg border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Key Metrics Explained</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Zap className="text-blue-600" />
                <h3 className="font-semibold text-slate-900">UME (Urban Metabolic Efficiency)</h3>
              </div>
              <p className="text-sm text-slate-600">
                Percentage of incoming resources that actually reach the population. Higher is better. Target: &gt; 70%
              </p>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-3">
                <TrendingDown className="text-red-600" />
                <h3 className="font-semibold text-slate-900">FLR (Leakage Rate)</h3>
              </div>
              <p className="text-sm text-slate-600">
                Percentage of resources lost in the system. Lower is better. Target: &lt; 30%
              </p>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-3">
                <TrendingUp className="text-green-600" />
                <h3 className="font-semibold text-slate-900">MROI (Metabolic ROI)</h3>
              </div>
              <p className="text-sm text-slate-600">
                Return on human/financial investment in metabolic terms. Target: &gt; 10 (high alpha)
              </p>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-3">
                <AlertCircle className="text-orange-600" />
                <h3 className="font-semibold text-slate-900">CEWS Alerts</h3>
              </div>
              <p className="text-sm text-slate-600">
                Early warning signals when metabolic thresholds are crossed. Enables proactive management.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
