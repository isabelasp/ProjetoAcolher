import { Component, computed, signal } from '@angular/core';
import { BottomNavigation } from '../../components/bottom-navigation/bottom-navigation';

type Range = 'Semana' | 'Mês' | '3 Meses';
type DisplayMode = 'Gráfico' | 'Lista';
interface CrisisRecord {
  summary: string;
  trigger: string;
  environment: string;
  intensity: number;
  duration: string;
  observations: string;
  timestamp: string;
}
interface TriggerSummary { name: string; count: number; percent: number; }

@Component({
  selector: 'app-historico', standalone: true, imports: [BottomNavigation],
  templateUrl: './historico.html', styleUrl: './historico.css',
})
export class Historico {
  protected readonly range = signal<Range>('Mês');
  protected readonly mode = signal<DisplayMode>('Gráfico');
  protected readonly environmentFilter = signal('Todos');
  protected readonly showFilters = signal(false);
  protected readonly selectedRecord = signal<CrisisRecord | null>(null);
  protected readonly records = signal<CrisisRecord[]>(this.loadRecords());
  protected readonly currentMonth = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date());
  protected readonly filteredRecords = computed(() => {
    const days = this.range() === 'Semana' ? 7 : this.range() === 'Mês' ? 30 : 90;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return this.records()
      .filter((record) => new Date(record.timestamp).getTime() >= cutoff && (this.environmentFilter() === 'Todos' || record.environment === this.environmentFilter()))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  });
  protected readonly peakHour = computed(() => {
    const counts = new Map<string, number>();
    for (const record of this.filteredRecords()) {
      const hour = new Date(record.timestamp).getHours().toString().padStart(2, '0') + 'h';
      counts.set(hour, (counts.get(hour) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '14h';
  });
  protected readonly triggerSummaries = computed<TriggerSummary[]>(() => {
    const counts = new Map<string, number>();
    for (const record of this.filteredRecords()) counts.set(record.trigger, (counts.get(record.trigger) ?? 0) + 1);
    const total = this.filteredRecords().length || 1;
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, count]) => ({ name, count, percent: Math.round(count / total * 100) }));
  });
  protected readonly weeklyBars = computed(() => {
    const buckets = [0, 0, 0, 0];
    const days = this.range() === 'Semana' ? 7 : this.range() === 'Mês' ? 30 : 90;
    for (const record of this.filteredRecords()) {
      const age = Math.floor((Date.now() - new Date(record.timestamp).getTime()) / 86400000);
      const bucket = this.range() === 'Semana' ? Math.min(3, Math.floor((6 - age) / 2)) : this.range() === 'Mês' ? Math.min(3, Math.floor((days - 1 - age) / 7)) : Math.min(3, Math.floor((days - 1 - age) / 23));
      if (bucket >= 0) buckets[bucket]++;
    }
    return buckets.map((total, index) => {
      const morning = this.periodCount(index, 'morning', days);
      const afternoon = this.periodCount(index, 'afternoon', days);
      const evening = this.periodCount(index, 'evening', days);
      return { label: this.range() === 'Semana' ? `Dia ${index + 1}` : `Sem ${index + 1}`, total, morning, afternoon, evening, height: Math.max(8, total / Math.max(1, ...buckets) * 62) };
    });
  });
  protected readonly rangeLabel = computed(() => this.range() === 'Semana' ? 'na semana' : this.range() === 'Mês' ? 'no mês' : 'em 3 meses');

  protected recordDate(timestamp: string): string {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(timestamp));
  }
  protected recordTime(timestamp: string): string {
    return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(timestamp));
  }
  protected intensityName(value: number): string { return ['Calmo', 'Incomodado', 'Agitado', 'Upset', 'Crise'][value - 1] ?? 'Agitado'; }
  protected closeRecord(): void { this.selectedRecord.set(null); }

  private periodCount(bucket: number, period: 'morning' | 'afternoon' | 'evening', days: number): number {
    return this.filteredRecords().filter((record) => {
      const date = new Date(record.timestamp);
      const age = Math.floor((Date.now() - date.getTime()) / 86400000);
      const recordBucket = this.range() === 'Semana' ? Math.min(3, Math.floor((6 - age) / 2)) : this.range() === 'Mês' ? Math.min(3, Math.floor((days - 1 - age) / 7)) : Math.min(3, Math.floor((days - 1 - age) / 23));
      const hour = date.getHours();
      return recordBucket === bucket && (period === 'morning' ? hour >= 5 && hour < 12 : period === 'afternoon' ? hour >= 12 && hour < 18 : hour >= 18 || hour < 5);
    }).length;
  }

  private loadRecords(): CrisisRecord[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('acolher.crisis-records') ?? 'null');
      if (Array.isArray(saved) && saved.length) return saved as CrisisRecord[];
    } catch { /* Use local demonstration data when stored records are unavailable. */ }
    const now = new Date();
    const samples = [
      ['Ruído excessivo (refeitório)', 'Sobrecarga sensorial sonora', 'Escola', 3, 8, 'O barulho diminuiu após irmos para um local mais calmo.'],
      ['Quebra imprevista de rotina', 'Mudança de rotina', 'Casa', 2, 10, 'O quadro visual ajudou a antecipar a próxima atividade.'],
      ['Dificuldade na transição', 'Frustração na transição de atividade', 'Escola', 4, 14, 'Precisou de alguns minutos de pausa.'],
      ['Cansaço no fim do dia', 'Fome/Sono', 'Casa', 2, 16, 'Um lanche e ambiente tranquilo ajudaram.'],
      ['Som alto durante a aula', 'Sobrecarga sensorial sonora', 'Escola', 3, 9, 'Usou abafador de ruído.'],
      ['Atividade mudou de horário', 'Mudança de rotina', 'Consultório', 3, 15, 'Avisar com antecedência pode ajudar.'],
      ['Frustração ao guardar brinquedos', 'Frustração na transição de atividade', 'Casa', 4, 17, 'Fizemos a transição em etapas.'],
      ['Desconforto com barulho', 'Sobrecarga sensorial sonora', 'Escola', 3, 11, 'Foi para a sala de apoio.'],
      ['Sono antes da terapia', 'Fome/Sono', 'Consultório', 2, 13, 'Uma pausa breve ajudou a retomar.'],
      ['Mudança no caminho da escola', 'Mudança de rotina', 'Rua', 3, 8, 'Explicamos o novo caminho com calma.'],
      ['Refeitório movimentado', 'Sobrecarga sensorial sonora', 'Escola', 4, 12, 'Almoçou em um espaço mais silencioso.'],
      ['Interrupção de brincadeira', 'Frustração na transição de atividade', 'Casa', 3, 15, 'Combinamos mais dois minutos antes de encerrar.'],
      ['Acordou cansado', 'Fome/Sono', 'Casa', 2, 7, 'Rotina da manhã foi feita com mais tempo.'],
      ['Alteração da rotina de terapia', 'Mudança de rotina', 'Consultório', 3, 14, 'Levar o brinquedo favorito trouxe conforto.'],
    ] as const;
    const offsets = [1, 2, 4, 7, 9, 11, 13, 15, 16, 19, 21, 23, 26, 29];
    return samples.map(([summary, trigger, environment, intensity, hour, observations], index) => {
      const date = new Date(now);
      date.setDate(date.getDate() - offsets[index]);
      date.setHours(hour, index % 2 ? 15 : 5, 0, 0);
      return { summary, trigger, environment, intensity, duration: index % 2 ? '5-15 min' : '15-30 min', observations, timestamp: date.toISOString() };
    });
  }
}
