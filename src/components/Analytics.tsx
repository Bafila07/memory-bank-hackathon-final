import React, { useMemo } from 'react';
import { useMemory } from '../contexts/MemoryContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  Brain, 
  Bell, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  Heart,
  Smile,
  Clock,
  Target
} from 'lucide-react';
import { 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  isWithinInterval,
  parseISO,
  differenceInDays
} from 'date-fns';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

type TimeRange = 'week' | 'month';

export const Analytics: React.FC = () => {
  const { user } = useAuth();
  const { memories, reminders } = useMemory();
  const [timeRange, setTimeRange] = React.useState<TimeRange>('week');

  const userMemories = memories.filter(m => m.patientId === user?.id);
  const userReminders = reminders.filter(r => r.patientId === user?.id);

  // Calculate date range
  const dateRange = useMemo(() => {
    const now = new Date();
    if (timeRange === 'week') {
      return {
        start: startOfWeek(now),
        end: endOfWeek(now),
        label: 'This Week'
      };
    } else {
      return {
        start: startOfMonth(now),
        end: endOfMonth(now),
        label: 'This Month'
      };
    }
  }, [timeRange]);

  // Memory Analytics
  const memoryStats = useMemo(() => {
    const memoriesInRange = userMemories.filter(m => 
      isWithinInterval(parseISO(m.createdAt), { start: dateRange.start, end: dateRange.end })
    );

    const emotionCount: Record<string, number> = {};
    memoriesInRange.forEach(m => {
      if (m.emotion) {
        emotionCount[m.emotion] = (emotionCount[m.emotion] || 0) + 1;
      }
    });

    const mostCommonEmotion = Object.entries(emotionCount)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'N/A';

    return {
      total: userMemories.length,
      inRange: memoriesInRange.length,
      withPhotos: memoriesInRange.filter(m => m.mediaUrl).length,
      emotions: emotionCount,
      mostCommonEmotion,
      averagePerDay: timeRange === 'week' 
        ? (memoriesInRange.length / 7).toFixed(1)
        : (memoriesInRange.length / 30).toFixed(1)
    };
  }, [userMemories, dateRange, timeRange]);

  // Reminder Analytics
  const reminderStats = useMemo(() => {
    const remindersInRange = userReminders.filter(r =>
      isWithinInterval(parseISO(r.createdAt), { start: dateRange.start, end: dateRange.end })
    );

    const completed = userReminders.filter(r => r.status === 'completed').length;
    const active = userReminders.filter(r => r.status === 'active').length;
    const overdue = userReminders.filter(r => {
      const isPast = new Date(r.reminderTime) < new Date();
      return r.status === 'active' && isPast;
    }).length;

    const completionRate = userReminders.length > 0 
      ? ((completed / userReminders.length) * 100).toFixed(0)
      : 0;

    return {
      total: userReminders.length,
      inRange: remindersInRange.length,
      completed,
      active,
      overdue,
      completionRate
    };
  }, [userReminders, dateRange]);

  // Recent Activity
  const recentActivity = useMemo(() => {
    const lastMemory = userMemories[0];
    const daysSinceLastMemory = lastMemory 
      ? differenceInDays(new Date(), parseISO(lastMemory.createdAt))
      : null;

    return {
      lastMemoryDate: lastMemory?.createdAt,
      daysSinceLastMemory
    };
  }, [userMemories]);

  // Insights
  const insights = useMemo(() => {
    const tips: { icon: any; text: string; type: 'success' | 'warning' | 'info' }[] = [];

    if (memoryStats.inRange >= 5) {
      tips.push({
        icon: TrendingUp,
        text: `Great job! You've added ${memoryStats.inRange} memories ${dateRange.label.toLowerCase()}!`,
        type: 'success'
      });
    } else if (memoryStats.inRange === 0) {
      tips.push({
        icon: Brain,
        text: `No memories added ${dateRange.label.toLowerCase()}. Try capturing a special moment!`,
        type: 'warning'
      });
    }

    if (Number(reminderStats.completionRate) >= 70) {
      tips.push({
        icon: CheckCircle,
        text: `Excellent! ${reminderStats.completionRate}% reminder completion rate!`,
        type: 'success'
      });
    } else if (Number(reminderStats.completionRate) < 50 && userReminders.length > 0) {
      tips.push({
        icon: AlertCircle,
        text: `Only ${reminderStats.completionRate}% reminders completed. Stay on track!`,
        type: 'warning'
      });
    }

    if (reminderStats.overdue > 0) {
      tips.push({
        icon: Clock,
        text: `You have ${reminderStats.overdue} overdue reminder${reminderStats.overdue > 1 ? 's' : ''}!`,
        type: 'warning'
      });
    }

    if (recentActivity.daysSinceLastMemory && recentActivity.daysSinceLastMemory > 7) {
      tips.push({
        icon: Heart,
        text: `It's been ${recentActivity.daysSinceLastMemory} days since your last memory. Create one today!`,
        type: 'info'
      });
    }

    return tips;
  }, [memoryStats, reminderStats, recentActivity, dateRange.label, userReminders.length]);

  const StatCard = ({ 
    icon: Icon, 
    title, 
    value, 
    subtitle, 
    color = 'blue' 
  }: { 
    icon: any; 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    color?: string;
  }) => {
    const colorClasses = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-green-50 text-green-600',
      yellow: 'bg-yellow-50 text-yellow-600',
      red: 'bg-red-50 text-red-600',
      purple: 'bg-purple-50 text-purple-600'
    };

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-3">
          <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses] || colorClasses.blue}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-1">{value}</h3>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Analytics & Insights</h2>
          <p className="text-gray-600 mt-1">Track your memory journey and stay organized</p>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setTimeRange('week')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              timeRange === 'week'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            This Week
          </button>
          <button
            onClick={() => setTimeRange('month')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              timeRange === 'month'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            This Month
          </button>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-3">
          {insights.map((insight, idx) => {
            const bgColors = {
              success: 'bg-green-50 border-green-200',
              warning: 'bg-yellow-50 border-yellow-200',
              info: 'bg-blue-50 border-blue-200'
            };
            const textColors = {
              success: 'text-green-700',
              warning: 'text-yellow-700',
              info: 'text-blue-700'
            };

            return (
              <div
                key={idx}
                className={`flex items-center gap-3 p-4 rounded-lg border ${bgColors[insight.type]}`}
              >
                <insight.icon className={`w-5 h-5 ${textColors[insight.type]}`} />
                <p className={`text-sm font-medium ${textColors[insight.type]}`}>
                  {insight.text}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Memory Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          Memory Statistics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Brain}
            title="Total Memories"
            value={memoryStats.total}
            color="purple"
          />
          <StatCard
            icon={Calendar}
            title={`Added ${dateRange.label}`}
            value={memoryStats.inRange}
            subtitle={`${memoryStats.averagePerDay} per day average`}
            color="blue"
          />
          <StatCard
            icon={Heart}
            title="With Photos/Media"
            value={memoryStats.withPhotos}
            subtitle={`${memoryStats.inRange > 0 ? ((memoryStats.withPhotos / memoryStats.inRange) * 100).toFixed(0) : 0}% of recent`}
            color="red"
          />
          <StatCard
            icon={Smile}
            title="Most Common Emotion"
            value={memoryStats.mostCommonEmotion}
            subtitle={`${memoryStats.emotions[memoryStats.mostCommonEmotion] || 0} memories`}
            color="yellow"
          />
        </div>
      </div>

      {/* Reminder Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600" />
          Reminder Statistics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Bell}
            title="Total Reminders"
            value={reminderStats.total}
            color="blue"
          />
          <StatCard
            icon={CheckCircle}
            title="Completion Rate"
            value={`${reminderStats.completionRate}%`}
            subtitle={`${reminderStats.completed} completed`}
            color="green"
          />
          <StatCard
            icon={Target}
            title="Active Reminders"
            value={reminderStats.active}
            color="blue"
          />
          <StatCard
            icon={AlertCircle}
            title="Overdue"
            value={reminderStats.overdue}
            color={reminderStats.overdue > 0 ? 'red' : 'green'}
          />
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emotion Bar Chart */}
        {Object.keys(memoryStats.emotions).length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Memory Emotions
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={Object.entries(memoryStats.emotions)
                  .sort(([, a], [, b]) => b - a)
                  .map(([emotion, count]) => ({
                    emotion: emotion.charAt(0).toUpperCase() + emotion.slice(1),
                    count
                  }))}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="emotion" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Reminder Status Pie Chart */}
        {userReminders.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Reminder Status
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Completed', value: reminderStats.completed },
                    { name: 'Active', value: reminderStats.active },
                    { name: 'Overdue', value: reminderStats.overdue }
                  ].filter(item => item.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#3b82f6" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
