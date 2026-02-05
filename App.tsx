
import React, { useState, useEffect, useMemo } from 'react';
import { Task, AppView, SubTask } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AIAdvisor from './components/AIAdvisor';
import TaskModal from './components/TaskModal';
import { ICONS, PRIORITY_LABELS } from './constants';
import { getTaskBreakdown } from './services/geminiService';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // تحسين الأداء: تصفية المهام باستخدام useMemo لتقليل الحسابات
  const filteredTasks = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return tasks.filter(t => 
      t.title.toLowerCase().includes(query) || 
      t.subject.toLowerCase().includes(query)
    );
  }, [tasks, searchQuery]);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem('enjaz_tasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      } else {
        const mockTasks: Task[] = [
          {
            id: '1',
            title: 'بحث تاريخي عن حضارات ما بين النهرين',
            description: 'مطلوب 5 صفحات مع المراجع',
            subject: 'التاريخ',
            deadline: new Date(Date.now() + 86400000).toISOString(),
            priority: 'high',
            status: 'pending'
          }
        ];
        setTasks(mockTasks);
      }
    } catch (e) {
      console.error("فشل في تحميل المهام من التخزين المحلي", e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('enjaz_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTaskData: Omit<Task, 'id' | 'status'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: Date.now().toString(36), // طريقة أسرع لتوليد ID بسيط
      status: 'pending',
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, status: t.status === 'pending' ? 'completed' : 'pending' } : t
    ));
  };

  const deleteTask = (id: string) => {
    if (window.confirm("هل أنت متأكد من حذف هذه المهمة؟")) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleBreakdownTask = async (task: Task) => {
    try {
      const subTasksRaw = await getTaskBreakdown(task);
      const subTasks: SubTask[] = subTasksRaw.map((st: any) => ({
        id: Math.random().toString(36).substr(2, 5),
        title: st.title,
        completed: false
      }));
      setTasks(prev => prev.map(t => 
        t.id === task.id ? { ...t, subTasks } : t
      ));
    } catch (err) {
      alert("عذراً، خاصية الذكاء الاصطناعي قد لا تعمل على بعض الأنظمة القديمة.");
    }
  };

  const formatDeadline = (dateStr: string) => {
    if (!dateStr) return "غير محدد";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "تاريخ غير صالح";
    
    // استخدام تنسيق متوافق مع كافة المتصفحات
    try {
      return date.toLocaleDateString('ar-EG', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr.split('T')[0]; // Fallback للمتصفحات القديمة جداً
    }
  };

  const renderView = () => {
    switch (activeView) {
      case AppView.DASHBOARD:
        return <Dashboard tasks={tasks} onToggleStatus={toggleTaskStatus} />;
      case AppView.TASKS:
        return (
          <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-800">قائمة المهام</h1>
                <p className="text-slate-500 text-sm">تتبع مهامك الدراسية</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all shadow-md"
              >
                <ICONS.Plus />
                إضافة مهمة
              </button>
            </header>

            <div className="relative">
              <input
                type="text"
                placeholder="ابحث هنا..."
                className="w-full px-10 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
            </div>

            <div className="space-y-3">
              {filteredTasks.map(task => (
                <div key={task.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 hover:border-indigo-200 transition-colors">
                  <div className="flex items-center gap-3 flex-1">
                    <button 
                      onClick={() => toggleTaskStatus(task.id)}
                      className={`w-8 h-8 min-w-[32px] rounded-lg border-2 flex items-center justify-center transition-colors ${
                        task.status === 'completed' 
                          ? 'bg-emerald-500 border-emerald-500 text-white' 
                          : 'border-slate-200 text-transparent hover:border-indigo-400'
                      }`}
                    >
                      <ICONS.Check />
                    </button>
                    <div className="text-right flex-1">
                      <h3 className={`font-bold text-slate-800 text-base ${task.status === 'completed' ? 'line-through opacity-50' : ''}`}>
                        {task.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-bold">{task.subject}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${PRIORITY_LABELS[task.priority].color}`}>{PRIORITY_LABELS[task.priority].label}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 md:pr-4 border-slate-50">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-medium">موعد التسليم</p>
                      <p className="text-xs font-bold text-slate-600">{formatDeadline(task.deadline)}</p>
                    </div>
                    <div className="flex gap-2">
                      {!task.subTasks && task.status === 'pending' && (
                        <button onClick={() => handleBreakdownTask(task)} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><ICONS.AI /></button>
                      )}
                      <button onClick={() => deleteTask(task.id)} className="p-2 bg-rose-50 text-rose-600 rounded-lg"><ICONS.Trash /></button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredTasks.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-sm">لا توجد نتائج مطابقة</div>
              )}
            </div>
          </div>
        );
      case AppView.AI_ADVISOR:
        return <AIAdvisor tasks={tasks} />;
      default:
        return <Dashboard tasks={tasks} onToggleStatus={toggleTaskStatus} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      
      <main className="flex-1 md:mr-64 p-4 lg:p-8 pb-20 md:pb-8">
        <div className="max-w-4xl mx-auto">
          {renderView()}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50">
        {[AppView.DASHBOARD, AppView.TASKS, AppView.AI_ADVISOR].map(view => (
          <button 
            key={view} 
            onClick={() => setActiveView(view)} 
            className={`p-2 rounded-xl ${activeView === view ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400'}`}
          >
            {view === AppView.DASHBOARD && <ICONS.Dashboard />}
            {view === AppView.TASKS && <ICONS.Tasks />}
            {view === AppView.AI_ADVISOR && <ICONS.AI />}
          </button>
        ))}
      </nav>

      {isModalOpen && <TaskModal onClose={() => setIsModalOpen(false)} onSave={addTask} />}
    </div>
  );
};

export default App;
