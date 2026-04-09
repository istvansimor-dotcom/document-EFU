import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { getLoginUrl } from '@/const';
import { useLocation } from 'wouter';
import { Zap, TrendingUp, AlertCircle, Map } from 'lucide-react';
import { useEffect } from 'react';

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation('/dashboard');
    }
  }, [isAuthenticated, user, setLocation]);

  if (isAuthenticated && user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Zap className="text-blue-400" size={32} />
            <h1 className="text-2xl font-bold text-white">EFU System</h1>
          </div>
          <a href={getLoginUrl()} className="text-slate-300 hover:text-white">
            Sign In
          </a>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-6">Metabolic Audit Platform</h2>
          <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
            Convert biophysical urban data into standardized EFU units. Calculate key metabolic efficiency metrics
            for cities and projects. Monitor civilization health in real-time.
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              Get Started
            </Button>
          </a>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <Zap className="text-blue-400 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">EFU Calculator</h3>
            <p className="text-slate-400 text-sm">
              Convert kWh, m³, kcal, and work hours into standardized EFU units using the 876 kWh/year constant.
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <TrendingUp className="text-green-400 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">UME & MROI</h3>
            <p className="text-slate-400 text-sm">
              Calculate Urban Metabolic Efficiency, Leakage Rates, and Metabolic ROI with temporal dimensions.
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <AlertCircle className="text-yellow-400 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">CEWS Alerts</h3>
            <p className="text-slate-400 text-sm">
              Early warning signals when metabolic thresholds are crossed. Proactive system management.
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <Map className="text-purple-400 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Geographic Mapping</h3>
            <p className="text-slate-400 text-sm">
              Visualize metabolic efficiency, leakage hotspots, and regenerative zones on interactive maps.
            </p>
          </div>
        </div>

        {/* Key Metrics Section */}
        <div className="mt-20 bg-slate-800 rounded-lg p-12 border border-slate-700">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="bg-blue-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold mb-4">
                1
              </div>
              <h4 className="font-semibold text-white mb-2">Record Data</h4>
              <p className="text-slate-400 text-sm">
                Enter biophysical measurements: energy consumption, water usage, food intake, waste, and work hours.
              </p>
            </div>
            <div>
              <div className="bg-green-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold mb-4">
                2
              </div>
              <h4 className="font-semibold text-white mb-2">Calculate Metrics</h4>
              <p className="text-slate-400 text-sm">
                Automatically convert to EFU units and compute UME, FLR, MROI, and metabolic classifications.
              </p>
            </div>
            <div>
              <div className="bg-purple-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold mb-4">
                3
              </div>
              <h4 className="font-semibold text-white mb-2">Monitor & Improve</h4>
              <p className="text-slate-400 text-sm">
                Track efficiency over 30-60-90 day cycles. Receive alerts and recommendations for metabolic improvements.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 mt-20">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 text-center text-slate-400 text-sm">
          <p>EFU System v5.1 Diamond - Civilization Metabolic Monitoring Platform</p>
        </div>
      </div>
    </div>
  );
}
