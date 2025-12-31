import React from 'react';
import { useMemory } from '../contexts/MemoryContext';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Clock, Repeat, AlertCircle, Check, Trash2, Bell, Moon } from 'lucide-react';
import { format, isPast, isToday, addMinutes } from 'date-fns';

const getPriorityColor = (priority: string) => {
  const colors: Record<string, string> = {
    low: 'bg-green-100 text-green-700 border-green-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    high: 'bg-red-100 text-red-700 border-red-200',
  };
  return colors[priority] || colors.medium;
};


export const ReminderList: React.FC = () => {
  const { user } = useAuth();
  const { reminders, updateReminder, deleteReminder } = useMemory();

  const userReminders = user
    ? reminders
        .filter((r) => r.patientId === user.id)
        .sort((a, b) => new Date(a.reminderTime).getTime() - new Date(b.reminderTime).getTime())
    : [];

  const activeReminders = userReminders.filter((r) => r.status === 'active');
  const completedReminders = userReminders.filter((r) => r.status === 'completed');
  const snoozedReminders = userReminders.filter((r) => r.status === 'snoozed');

  const toggleComplete = (reminderId: string, currentStatus: string) => {
    updateReminder(reminderId, {
      status: currentStatus === 'completed' ? 'active' : 'completed',
    });
  };

  const snoozeReminder = (reminderId: string) => {
    // Snooze for 15 minutes
    const newTime = addMinutes(new Date(), 15).toISOString();
    updateReminder(reminderId, {
      status: 'snoozed',
      reminderTime: newTime,
    });
  };

  const unsnoozeReminder = (reminderId: string) => {
    updateReminder(reminderId, {
      status: 'active',
    });
  };

  const renderReminderCard = (reminder: any) => {
    const reminderDate = new Date(reminder.reminderTime);
    const isOverdue = isPast(reminderDate) && reminder.status === 'active';
    const isDueToday = isToday(reminderDate) && reminder.status === 'active';

    return (
      <div
        key={reminder.id}
        className={`bg-white border-2 rounded-xl p-4 transition-all ${
          isOverdue
            ? 'border-red-300 bg-red-50'
            : isDueToday
            ? 'border-yellow-300 bg-yellow-50'
            : 'border-gray-200 hover:shadow-md'
        }`}
      >
        <div className="flex items-start gap-3">
          <button
            onClick={() => toggleComplete(reminder.id, reminder.status)}
            className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              reminder.status === 'completed'
                ? 'bg-green-500 border-green-500'
                : 'border-gray-300 hover:border-blue-500'
            }`}
          >
            {reminder.status === 'completed' && <Check className="w-4 h-4 text-white" />}
          </button>

          <div className="flex-1">
            <div className="flex justify-between items-start mb-2">
              <h3
                className={`text-lg font-semibold ${
                  reminder.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-800'
                }`}
              >
                {reminder.title}
              </h3>
              <div className="flex gap-2">
                {reminder.status === 'active' && (isOverdue || isDueToday) && (
                  <button
                    onClick={() => snoozeReminder(reminder.id)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Snooze for 15 minutes"
                  >
                    <Moon className="w-4 h-4" />
                  </button>
                )}
                {reminder.status === 'snoozed' && (
                  <button
                    onClick={() => unsnoozeReminder(reminder.id)}
                    className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                    title="Un-snooze"
                  >
                    <Bell className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => deleteReminder(reminder.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete reminder"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {reminder.description && (
              <p className="text-gray-600 text-sm mb-3">{reminder.description}</p>
            )}

            <div className="flex flex-wrap gap-2 items-center text-sm">
              <div className="flex items-center gap-1.5 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{format(reminderDate, 'MMM dd, yyyy')}</span>
              </div>

              <div className="flex items-center gap-1.5 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{format(reminderDate, 'hh:mm a')}</span>
              </div>

              {reminder.repeatPattern !== 'once' && (
                <div className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-full text-gray-700">
                  <Repeat className="w-4 h-4" />
                  <span className="capitalize">{reminder.repeatPattern}</span>
                </div>
              )}

              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full border ${getPriorityColor(reminder.priority)}`}>
                <AlertCircle className="w-4 h-4" />
                <span className="capitalize font-medium">{reminder.priority}</span>
              </div>

              {isOverdue && reminder.status !== 'snoozed' && (
                <div className="flex items-center gap-1.5 bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                  <Bell className="w-4 h-4" />
                  Overdue
                </div>
              )}

              {isDueToday && reminder.status !== 'snoozed' && (
                <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">
                  <Bell className="w-4 h-4" />
                  Due Today
                </div>
              )}

              {reminder.status === 'snoozed' && (
                <div className="flex items-center gap-1.5 bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">
                  <Moon className="w-4 h-4" />
                  Snoozed
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (userReminders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Bell className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No reminders yet</h3>
        <p className="text-gray-600">Stay organized by creating your first reminder</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activeReminders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Active Reminders ({activeReminders.length})
          </h3>
          <div className="space-y-3">{activeReminders.map(renderReminderCard)}</div>
        </div>
      )}

      {snoozedReminders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Moon className="w-5 h-5 text-purple-600" />
            Snoozed ({snoozedReminders.length})
          </h3>
          <div className="space-y-3">{snoozedReminders.map(renderReminderCard)}</div>
        </div>
      )}

      {completedReminders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Completed ({completedReminders.length})
          </h3>
          <div className="space-y-3">{completedReminders.map(renderReminderCard)}</div>
        </div>
      )}
    </div>
  );
};
