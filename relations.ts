import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { useParams } from 'wouter';

interface DataEntry {
  dataType: 'energy' | 'water' | 'food' | 'waste' | 'work_hours';
  value: number;
  unit: string;
  source: string;
}

export default function DataEntryForm() {
  const { auditId } = useParams<{ auditId: string }>();
  const [entries, setEntries] = useState<DataEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<DataEntry>({
    dataType: 'energy',
    value: 0,
    unit: 'kWh',
    source: '',
  });

  const recordDataMutation = trpc.efu.recordData.useMutation();

  const dataTypeConfigs = {
    energy: { unit: 'kWh', label: 'Energy Consumption' },
    water: { unit: 'm³', label: 'Water Usage' },
    food: { unit: 'kcal', label: 'Food Intake' },
    waste: { unit: 'kg', label: 'Waste Generated' },
    work_hours: { unit: 'hours', label: 'Work Hours' },
  };

  const handleAddEntry = () => {
    if (currentEntry.value > 0) {
      setEntries([...entries, currentEntry]);
      setCurrentEntry({
        dataType: 'energy',
        value: 0,
        unit: 'kWh',
        source: '',
      });
    }
  };

  const handleRemoveEntry = (index: number) => {
    setEntries(entries.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!auditId) return;

    try {
      for (const entry of entries) {
        await recordDataMutation.mutateAsync({
          auditId: parseInt(auditId),
          dataType: entry.dataType,
          value: entry.value,
          unit: entry.unit,
          source: entry.source || undefined,
        });
      }
      setEntries([]);
      alert('Data recorded successfully');
    } catch (error) {
      alert('Error recording data');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Record Biophysical Data</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>New Data Entry</CardTitle>
            <CardDescription>Add measurements for energy, water, food, waste, or work hours</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Data Type</label>
              <select
                value={currentEntry.dataType}
                onChange={(e) => {
                  const newType = e.target.value as keyof typeof dataTypeConfigs;
                  setCurrentEntry({
                    ...currentEntry,
                    dataType: newType,
                    unit: dataTypeConfigs[newType].unit,
                  });
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900"
              >
                {Object.entries(dataTypeConfigs).map(([key, config]) => (
                  <option key={key} value={key}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Value</label>
                <input
                  type="number"
                  value={currentEntry.value}
                  onChange={(e) => setCurrentEntry({ ...currentEntry, value: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Unit</label>
                <input
                  type="text"
                  value={currentEntry.unit}
                  disabled
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-600 bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Source (Optional)</label>
              <input
                type="text"
                value={currentEntry.source}
                onChange={(e) => setCurrentEntry({ ...currentEntry, source: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900"
                placeholder="e.g., utility meter, survey, estimate"
              />
            </div>

            <Button onClick={handleAddEntry} className="w-full">
              Add Entry
            </Button>
          </CardContent>
        </Card>

        {entries.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Entries to Submit ({entries.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {entries.map((entry, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-md">
                  <div>
                    <p className="font-medium text-slate-900">
                      {dataTypeConfigs[entry.dataType].label}
                    </p>
                    <p className="text-sm text-slate-600">
                      {entry.value} {entry.unit}
                      {entry.source && ` (${entry.source})`}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveEntry(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove
                  </Button>
                </div>
              ))}

              <Button
                onClick={handleSubmit}
                disabled={recordDataMutation.isPending}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {recordDataMutation.isPending ? 'Submitting...' : 'Submit All Entries'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
