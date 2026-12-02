import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface CrisisRecord {
  summary: string;
  trigger: string;
  environment: string;
  intensity: number;
  duration: string;
  observations: string;
  timestamp: string;
}

@Component({
  selector: 'app-registrar-momento',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './registrar-momento.html',
  styleUrl: './registrar-momento.css',
})
export class RegistrarMomento {
  protected readonly summary = signal('');
  protected readonly trigger = signal('Mudança de rotina');
  protected readonly environment = signal('Escola');
  protected readonly intensity = signal(3);
  protected readonly duration = signal('5–15 min');
  protected readonly observations = signal('');
  protected readonly saved = signal(false);

  protected readonly environments = ['Casa', 'Escola', 'Rua', 'Consultório', 'Outro'];
  protected readonly levels = [
    { value: 1, face: '😌', label: 'Calmo' },
    { value: 2, face: '😕', label: 'Incomodado' },
    { value: 3, face: '😣', label: 'Agitado' },
    { value: 4, face: '😫', label: 'Upset' },
    { value: 5, face: '🆘', label: 'Crise' },
  ];
  protected readonly durations = ['< 5 min', '5–15 min', '15–30 min', '> 30 min'];

  protected save(): void {
    const summary = this.summary().trim();
    if (!summary) return;
    const key = 'acolher.crisis-records';
    let records: CrisisRecord[] = [];
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(stored)) records = stored as CrisisRecord[];
    } catch { records = []; }

    const record: CrisisRecord = {
      summary,
      trigger: this.trigger(),
      environment: this.environment(),
      intensity: this.intensity(),
      duration: this.duration().replace('–', '-'),
      observations: this.observations().trim(),
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify([record, ...records]));
    this.saved.set(true);
  }
}
