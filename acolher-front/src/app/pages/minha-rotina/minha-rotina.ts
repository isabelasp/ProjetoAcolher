import { Component, signal } from '@angular/core';
import { BottomNavigation } from '../../components/bottom-navigation/bottom-navigation';

interface RoutineItem {
  id: number;
  time: string;
  title: string;
  place: string;
  completed: boolean;
  note: string;
}

@Component({
  selector: 'app-minha-rotina',
  standalone: true,
  imports: [BottomNavigation],
  templateUrl: './minha-rotina.html',
  styleUrl: './minha-rotina.css',
})
export class MinhaRotina {
  protected readonly items = signal<RoutineItem[]>(this.loadItems());
  protected readonly selectedItem = signal<RoutineItem | null>(null);
  protected readonly editorOpen = signal(false);
  protected readonly newTitle = signal('');
  protected readonly newTime = signal('17:00');
  protected readonly newPlace = signal('Casa');
  protected readonly weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  protected get completedCount(): number { return this.items().filter((item) => item.completed).length; }
  protected get nextItem(): RoutineItem | undefined { return this.items().find((item) => !item.completed); }

  protected toggle(item: RoutineItem): void {
    this.items.update((items) => items.map((current) => current.id === item.id ? { ...current, completed: !current.completed } : current));
    this.save();
  }

  protected openNote(item: RoutineItem): void { this.selectedItem.set({ ...item }); }

  protected saveNote(note: string): void {
    const selected = this.selectedItem();
    if (!selected) return;
    this.items.update((items) => items.map((item) => item.id === selected.id ? { ...item, note } : item));
    this.save();
    this.selectedItem.set(null);
  }

  protected addItem(): void {
    const title = this.newTitle().trim();
    if (!title) return;
    this.items.update((items) => [...items, { id: Date.now(), time: this.newTime(), title, place: this.newPlace(), completed: false, note: '' }].sort((a, b) => a.time.localeCompare(b.time)));
    this.save();
    this.newTitle.set('');
    this.editorOpen.set(false);
  }

  private save(): void { localStorage.setItem('acolher.daily-routine', JSON.stringify(this.items())); }

  private loadItems(): RoutineItem[] {
    const defaults: RoutineItem[] = [
      { id: 1, time: '08:00', title: 'Acordar', place: 'Quarto', completed: true, note: 'Acordou bem-disposto e descansado. 08:05' },
      { id: 2, time: '08:30', title: 'Café da manhã', place: 'Cozinha', completed: true, note: 'Comeu bem frutas e pão sem resistência. 08:45' },
      { id: 7, time: '08:45', title: 'Escovar os dentes', place: 'Banheiro', completed: true, note: '' },
      { id: 3, time: '09:00', title: 'Escola', place: 'Sala de Aula', completed: false, note: '' },
      { id: 4, time: '12:00', title: 'Almoço', place: 'Refeitório', completed: false, note: '' },
      { id: 5, time: '14:00', title: 'Terapia Ocupacional', place: 'Consultório', completed: false, note: '' },
      { id: 6, time: '16:00', title: 'Lanche', place: 'Cozinha', completed: false, note: '' },
    ];
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('acolher.daily-routine') ?? 'null');
      if (!Array.isArray(saved)) return defaults;
      return saved.map((item: Partial<RoutineItem>, index: number) => ({
        ...defaults[index % defaults.length], ...item,
        id: typeof item.id === 'number' ? item.id : index + 1,
        place: item.place ?? defaults[index % defaults.length].place,
        note: item.note ?? '',
      })).sort((a: RoutineItem, b: RoutineItem) => a.time.localeCompare(b.time));
    } catch { return defaults; }
  }
}
