
export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  subject: string;
  deadline: string;
  priority: Priority;
  status: TaskStatus;
  notes?: string;
  subTasks?: SubTask[];
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface UserStats {
  completedTasks: number;
  totalTasks: number;
  subjectBreakdown: Record<string, number>;
}

export enum AppView {
  DASHBOARD = 'dashboard',
  TASKS = 'tasks',
  CALENDAR = 'calendar',
  STATS = 'stats',
  AI_ADVISOR = 'ai_advisor'
}
