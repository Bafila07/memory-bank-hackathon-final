import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Memory, Reminder } from '../types';
// import Reminder from its correct location or define it below if needed
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

interface MemoryContextType {
  memories: Memory[];
  reminders: Reminder[];
  addMemory: (memory: Omit<Memory, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMemory: (id: string, memory: Partial<Memory>) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => Promise<void>;
  updateReminder: (id: string, reminder: Partial<Reminder>) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  getMemoriesByPatient: (patientId: string) => Memory[];
  getRemindersByPatient: (patientId: string) => Reminder[];
  isLoading: boolean;
}

const MemoryContext = createContext<MemoryContextType | undefined>(undefined);

function useMemory(): MemoryContextType {
  const context = useContext(MemoryContext);
  if (!context) {
    throw new Error('useMemory must be used within a MemoryProvider');
  }
  return context;
}

interface MemoryProviderProps {
  children: ReactNode;
}

export const MemoryProvider: React.FC<MemoryProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadMemories();
      loadReminders();
    } else {
      setMemories([]);
      setReminders([]);
    }
  }, [user]);

  const loadMemories = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('memories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMemories(
        (data || []).map((m: any) => ({
          id: m.id,
          patientId: m.user_id,
          title: m.title,
          description: m.description,
          memoryDate: m.memory_date,
          mediaType: m.media_type as any,
          mediaUrl: m.media_url,
          mediaThumbnail: m.media_thumbnail,
          tags: m.tags || [],
          emotion: m.emotion,
          createdBy: m.created_by,
          createdAt: m.created_at,
          updatedAt: m.updated_at,
        }))
      );
    } catch (error) {
      console.error('Error loading memories:', error);
    }
  };

  const loadReminders = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('patient_id', user.id)
        .order('reminder_time', { ascending: true });

      if (error) throw error;

      setReminders(
        (data || []).map((r: any) => ({
          id: r.id,
          patientId: r.patient_id,
          title: r.title,
          description: r.description,
          reminderTime: r.reminder_time,
          repeatPattern: r.repeat_pattern as any,
          status: r.status as any,
          priority: r.priority as any,
          createdBy: r.created_by,
          createdAt: r.created_at,
        }))
      );
    } catch (error) {
      console.error('Error loading reminders:', error);
    }
  };

  const addMemory = async (memory: Omit<Memory, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('memories')
        .insert({
          user_id: memory.patientId || user.id,
          title: memory.title,
          description: memory.description,
          memory_date: memory.memoryDate,
          media_type: memory.mediaType,
          media_url: memory.mediaUrl,
          media_thumbnail: memory.mediaThumbnail,
          tags: memory.tags,
          emotion: memory.emotion,
          created_by: memory.createdBy || user.id,
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newMemory: Memory = {
          id: data.id,
          patientId: data.user_id,
          title: data.title,
          description: data.description,
          memoryDate: data.memory_date,
          mediaType: data.media_type,
          mediaUrl: data.media_url,
          mediaThumbnail: data.media_thumbnail,
          tags: data.tags || [],
          emotion: data.emotion,
          createdBy: data.created_by,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
        setMemories((prev) => [newMemory, ...prev]);
      }
    } catch (error) {
      console.error('Error adding memory:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateMemory = async (id: string, memory: Partial<Memory>) => {
    setIsLoading(true);
    try {
      const updateData: any = {};
      if (memory.title !== undefined) updateData.title = memory.title;
      if (memory.description !== undefined) updateData.description = memory.description;
      if (memory.memoryDate !== undefined) updateData.memory_date = memory.memoryDate;
      if (memory.tags !== undefined) updateData.tags = memory.tags;
      if (memory.emotion !== undefined) updateData.emotion = memory.emotion;

      const { error } = await supabase
        .from('memories')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      setMemories((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, ...memory, updatedAt: new Date().toISOString() } : m
        )
      );
    } catch (error) {
      console.error('Error updating memory:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMemory = async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('memories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Error deleting memory:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const addReminder = async (reminder: Omit<Reminder, 'id' | 'createdAt'>) => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('reminders')
        .insert({
          patient_id: reminder.patientId,
          title: reminder.title,
          description: reminder.description,
          reminder_time: reminder.reminderTime,
          repeat_pattern: reminder.repeatPattern,
          status: reminder.status,
          priority: reminder.priority,
          created_by: reminder.createdBy,
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newReminder: Reminder = {
          id: data.id,
          patientId: data.patient_id,
          title: data.title,
          description: data.description,
          reminderTime: data.reminder_time,
          repeatPattern: data.repeat_pattern,
          status: data.status,
          priority: data.priority,
          createdBy: data.created_by,
          createdAt: data.created_at,
        };
        setReminders((prev) => [newReminder, ...prev]);
      }
    } catch (error) {
      console.error('Error adding reminder:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateReminder = async (id: string, reminder: Partial<Reminder>) => {
    setIsLoading(true);
    try {
      const updateData: any = {};
      if (reminder.title !== undefined) updateData.title = reminder.title;
      if (reminder.description !== undefined) updateData.description = reminder.description;
      if (reminder.status !== undefined) updateData.status = reminder.status;
      if (reminder.priority !== undefined) updateData.priority = reminder.priority;

      const { error } = await supabase
        .from('reminders')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      setReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...reminder } : r))
      );
    } catch (error) {
      console.error('Error updating reminder:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteReminder = async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      console.error('Error deleting reminder:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getMemoriesByPatient = (patientId: string) => {
    return memories.filter((m) => m.patientId === patientId);
  };

  const getRemindersByPatient = (patientId: string) => {
    return reminders.filter((r) => r.patientId === patientId);
  };

  return (
    <MemoryContext.Provider
      value={{
        memories,
        reminders,
        addMemory,
        updateMemory,
        deleteMemory,
        addReminder,
        updateReminder,
        deleteReminder,
        getMemoriesByPatient,
        getRemindersByPatient,
        isLoading,
      }}
    >
      {children}
    </MemoryContext.Provider>
  );
};

// Export the hook at the bottom of the file
export { useMemory };
