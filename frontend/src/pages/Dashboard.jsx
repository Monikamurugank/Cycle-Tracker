import { useEffect, useState } from 'react';
import { getCycles } from '../services';
import StatCard from '../components/StatCard';
import Disclaimer from '../components/Disclaimer';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

const REMINDERS = [
  { title: 'Stay Hydrated', tip: 'Drink at least 8 glasses of water today to reduce bloating and cramps.' },
  { title: 'Eat Iron-Rich Foods', tip: 'Include spinach, lentils, or red meat to replenish iron levels during your period.' },
  { title: 'Eat More Fruits', tip: 'Bananas, oranges and berries help with mood swings and energy levels.' },
  { title: 'Light Exercise', tip: 'A short walk or gentle yoga can reduce cramps and improve your mood.' },
  { title: 'Rest Well', tip: 'Aim for 7-8 hours of sleep. Your body needs extra rest during your cycle.' },
  { title: 'Manage Stress', tip: 'Try deep breathing or meditation to ease anxiety and hormonal mood shifts.' },
  { title: 'Heat Therapy', tip: 'A warm heating pad on your abdomen can help relieve cramps naturally.' },
  { title: 'Avoid Junk Food', tip: 'Cut down on salty and processed food to reduce bloating and water retention.' },
  { title: 'Limit Caffeine', tip: 'Too much coffee can worsen cramps and anxiety. Try herbal tea instead.' },
  { title: 'Take Your Vitamins', tip: 'Magnesium and Vitamin D can help reduce period pain and fatigue.' },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getCycles();
        setData(res.data);
      } catch {
        // silently fail — dashboard still renders with defaults
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cycles = data?.cycles || [];
  const prediction = data?.prediction || {};
  const lastCycle = cycles[0];

  const currentDay = lastCycle
    ? Math.ceil((Date.now() - new Date(lastCycle.startDate)) / (1000 * 60 * 60 * 24))
    : null;

  const daysRemaining =
    prediction.predictedDate
      ? Math.max(0, Math.ceil((new Date(prediction.predictedDate) - Date.now()) / (1000 * 60 * 60 * 24)))
      : null;

  const confidenceColor = {
    high: 'text-green-500',
    medium: 'text-yellow-500',
    low: 'text-red-400',
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Welcome header */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-3xl p-6 text-white shadow-lg">
        <p className="text-rose-100 text-sm font-medium">Welcome back</p>
        <h1 className="text-2xl font-bold mt-1">{user?.name}</h1>
        <p className="text-rose-100 text-sm mt-2">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <Disclaimer />

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current Cycle Day"
          value={currentDay ? `Day ${currentDay}` : 'No data'}
          sub={lastCycle ? `Started ${new Date(lastCycle.startDate).toLocaleDateString()}` : 'Log your first cycle'}
          color="rose"
        />
        <StatCard
          label="Next Period"
          value={
            prediction.predictedDate
              ? new Date(prediction.predictedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : 'Pending'
          }
          sub={prediction.confidence ? `Confidence: ${prediction.confidence}` : 'Need more data'}
          color="purple"
        />
        <StatCard
          label="Days Until Next"
          value={daysRemaining !== null ? `${daysRemaining} days` : '—'}
          sub={daysRemaining === 0 ? 'Expected today!' : undefined}
          color="blue"
        />
        <StatCard
          label="Avg Period Length"
          value={prediction.avgPeriodLength ? `${prediction.avgPeriodLength} days` : '5 days'}
          sub={cycles.length > 0 ? `${cycles.length} cycles logged` : 'Default estimate'}
          color="green"
        />
      </div>

      {/* Two-column section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent cycles */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Cycles</h2>
          {cycles.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
              No cycles logged yet. Head to <strong>Cycles</strong> to add your first entry.
            </p>
          ) : (
            <div className="space-y-3">
              {cycles.slice(0, 5).map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(c.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      Flow: {c.flow} · Pain: {c.painLevel}/10
                    </p>
                  </div>
                  {c.cycleLength && (
                    <span className="text-xs font-medium bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 px-2.5 py-1 rounded-full">
                      {c.cycleLength}d
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prediction card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Cycle Prediction</h2>
          {!prediction.predictedDate ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
              Log at least 1 cycle to generate predictions.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="text-center py-4">
                <p className="text-4xl font-bold text-rose-500">
                  {new Date(prediction.predictedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Predicted next period</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{prediction.avgGap ?? 25}d</p>
                  <p className="text-xs text-gray-400">Avg Gap</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className={`text-lg font-bold capitalize ${confidenceColor[prediction.confidence]}`}>
                    {prediction.confidence}
                  </p>
                  <p className="text-xs text-gray-400">Confidence</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{prediction.basedOn || '—'}</p>
                  <p className="text-xs text-gray-400">Cycles Used</p>
                </div>
              </div>
              <p className="text-xs text-center text-gray-400 dark:text-gray-500">
                Based on your average cycle history
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Wellness Reminders */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Wellness Reminders</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {REMINDERS.map((r) => (
            <div
              key={r.title}
              className="bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 rounded-xl p-4 flex flex-col gap-2"
            >
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{r.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{r.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
