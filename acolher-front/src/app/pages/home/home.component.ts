import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BottomNavigation } from '../../components/bottom-navigation/bottom-navigation';
import type { AuthUser } from '../../core/models/auth.models';

interface RoutineProgressItem { time: string; title: string; completed: boolean; }
interface HomeShortcut { icon: string; title: string; description: string; tone: string; route: string; }

@Component({
  selector: 'app-home', standalone: true, imports: [RouterLink, BottomNavigation],
  templateUrl: './home.component.html', styleUrl: './home.component.css',
})
export class HomeComponent {
  protected readonly familyName = signal('família');
  protected readonly routineItems = signal<RoutineProgressItem[]>(this.loadRoutine());
  protected readonly todayDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(new Date());
  protected get completedActivities(): number { return this.routineItems().filter((item) => item.completed).length; }
  protected get totalActivities(): number { return this.routineItems().length; }
  protected get progressPercent(): number { return this.totalActivities ? this.completedActivities / this.totalActivities * 100 : 0; }
  protected get nextActivity(): RoutineProgressItem | undefined { return this.routineItems().find((item) => !item.completed); }

  protected readonly shortcuts: HomeShortcut[] = [
    { icon: 'message-circle', title: 'Comunicar', description: 'Pranchas e desejos', tone: 'peach', route: '/comunicar' },
    { icon: 'smile', title: 'Como estou', description: 'Humor e emoções', tone: 'blue', route: '/como-estou' },
    { icon: 'calendar-days', title: 'Rotina', description: 'Minhas tarefas do dia', tone: 'green', route: '/minha-rotina' },
    { icon: 'chart-column', title: 'Histórico', description: 'Relatórios e insights', tone: 'pink', route: '/historico' },
  ];

  constructor() {
    try {
      const user = JSON.parse(localStorage.getItem('acolher.user') ?? 'null') as AuthUser | null;
      const name = user?.name?.trim().split(/\s+/)[0];
      if (name) this.familyName.set(name);
    } catch { this.familyName.set('família'); }
  }

  private loadRoutine(): RoutineProgressItem[] {
    const defaults: RoutineProgressItem[] = [
      { time: '08:00', title: 'Acordar', completed: true },
      { time: '08:30', title: 'Café da manhã', completed: true },
      { time: '08:45', title: 'Escovar os dentes', completed: true },
      { time: '09:00', title: 'Escola', completed: false },
      { time: '12:00', title: 'Almoço', completed: false },
      { time: '14:00', title: 'Terapia Ocupacional', completed: false },
      { time: '16:00', title: 'Lanche', completed: false },
    ];
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('acolher.daily-routine') ?? 'null');
      return Array.isArray(saved) && saved.length ? saved as RoutineProgressItem[] : defaults;
    } catch { return defaults; }
  }
}
