import { Component, signal } from '@angular/core';
import { BottomNavigation } from '../../components/bottom-navigation/bottom-navigation';

type CommunicationCategory = 'querer' | 'sentir';
interface CommunicationCard { id: number; category: CommunicationCategory; label: string; subtitle: string; image: string; tone: string; }

const DEFAULT_CARDS: CommunicationCard[] = [
  { id: 1, category: 'querer', label: 'Comer', subtitle: 'Alimentação', image: '🍽️', tone: 'peach' },
  { id: 2, category: 'querer', label: 'Beber água', subtitle: 'Hidratação', image: '🥤', tone: 'blue' },
  { id: 3, category: 'querer', label: 'Ir ao banheiro', subtitle: 'Higiene', image: '🚽', tone: 'green' },
  { id: 4, category: 'querer', label: 'Brincar', subtitle: 'Diversão', image: '🧸', tone: 'pink' },
  { id: 5, category: 'querer', label: 'Assistir TV', subtitle: 'Lazer', image: '📺', tone: 'purple' },
  { id: 6, category: 'querer', label: 'Passear', subtitle: 'Ao ar livre', image: '🛝', tone: 'green' },
  { id: 7, category: 'querer', label: 'Dormir', subtitle: 'Descanso', image: '🛏️', tone: 'blue' },
  { id: 8, category: 'querer', label: 'Tomar banho', subtitle: 'Cuidados', image: '🛁', tone: 'blue' },
  { id: 9, category: 'sentir', label: 'Feliz', subtitle: 'Estou contente', image: '😊', tone: 'yellow' },
  { id: 10, category: 'sentir', label: 'Triste', subtitle: 'Preciso de carinho', image: '😢', tone: 'blue' },
  { id: 11, category: 'sentir', label: 'Bravo', subtitle: 'Estou irritado', image: '😠', tone: 'peach' },
  { id: 12, category: 'sentir', label: 'Ansioso', subtitle: 'Preciso de ajuda', image: '😟', tone: 'purple' },
  { id: 13, category: 'sentir', label: 'Com dor', subtitle: 'Algo dói', image: '🤕', tone: 'pink' },
  { id: 14, category: 'sentir', label: 'Cansado', subtitle: 'Preciso descansar', image: '😴', tone: 'green' },
];

@Component({
  selector: 'app-comunicacao', standalone: true, imports: [BottomNavigation],
  templateUrl: './comunicacao.html', styleUrl: './comunicacao.css',
})
export class Comunicacao {
  protected readonly category = signal<CommunicationCategory>('querer');
  protected readonly cards = signal<CommunicationCard[]>(this.loadCards());
  protected readonly selectedCard = signal<CommunicationCard | null>(null);
  protected readonly addCardOpen = signal(false);
  protected readonly newLabel = signal('');
  protected readonly newSubtitle = signal('');
  protected readonly newCategory = signal<CommunicationCategory>('querer');
  protected readonly added = signal(false);
  protected readonly visibleCards = () => this.cards().filter((card) => card.category === this.category());

  protected confirmCard(): void { this.added.set(true); }

  protected addCard(): void {
    const label = this.newLabel().trim();
    if (!label) return;
    this.cards.update((cards) => [...cards, { id: Date.now(), category: this.newCategory(), label, subtitle: this.newSubtitle().trim() || 'Toque para comunicar', image: '💬', tone: 'green' }]);
    this.persistCards();
    this.category.set(this.newCategory());
    this.newLabel.set(''); this.newSubtitle.set(''); this.addCardOpen.set(false);
  }

  protected closeSelection(): void { this.selectedCard.set(null); this.added.set(false); }

  private persistCards(): void { localStorage.setItem('acolher.communication-cards', JSON.stringify(this.cards())); }

  private loadCards(): CommunicationCard[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('acolher.communication-cards') ?? 'null');
      return Array.isArray(saved) ? saved as CommunicationCard[] : DEFAULT_CARDS;
    } catch { return DEFAULT_CARDS; }
  }
}
