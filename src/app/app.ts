import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type DetectiveRoundState = {
  playerName: string;
  checkedItems: Record<string, boolean>;
  guess: DetectiveGuess;
};

type DetectiveGuess = {
  suspect: string;
  weapon: string;
  place: string;
};

type DetectiveCategory = {
  title: string;
  items: string[];
};

type GuessKey = keyof DetectiveGuess;

const STORAGE_KEY = 'detetive.round.v1';

const CATEGORIES: DetectiveCategory[] = [
  {
    title: 'Suspeitos',
    items: [
      'Sargento',
      'Florista',
      'Chefe de Cozinha',
      'Mordomo',
      'Médica',
      'Dançarina',
      'Coveiro',
      'Advogado',
    ],
  },
  {
    title: 'Armas',
    items: [
      'Espingarda',
      'Pá',
      'Pe-de-cabra',
      'Tesoura',
      'Arma Química',
      'Veneno',
      'Soco Inglês',
      'Faca',
    ],
  },
  {
    title: 'Locais',
    items: [
      'Prefeitura',
      'Restaurante',
      'Floricultura',
      'Boate',
      'Hospital',
      'Mansão',
      'Cemitério',
      'Praça',
      'Hotel',
      'Banco',
      'Estação de Trem',
    ],
  },
];

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly categories = CATEGORIES;
  readonly suspects = CATEGORIES[0].items;
  readonly weapons = CATEGORIES[1].items;
  readonly places = CATEGORIES[2].items;
  readonly state = signal<DetectiveRoundState>(this.loadState());
  playerNameDraft = this.state().playerName;

  get hasPlayerName(): boolean {
    return this.state().playerName.trim().length > 0;
  }

  get canStart(): boolean {
    return this.playerNameDraft.trim().length > 0;
  }

  startRound(): void {
    const playerName = this.playerNameDraft.trim();

    if (!playerName) {
      return;
    }

    this.updateState({
      ...this.state(),
      playerName,
    });
  }

  toggleItem(item: string): void {
    const currentState = this.state();

    this.updateState({
      ...currentState,
      checkedItems: {
        ...currentState.checkedItems,
        [item]: !currentState.checkedItems[item],
      },
    });
  }

  isChecked(item: string): boolean {
    return Boolean(this.state().checkedItems[item]);
  }

  updateGuess(key: GuessKey, value: string): void {
    const currentState = this.state();

    this.updateState({
      ...currentState,
      guess: {
        ...currentState.guess,
        [key]: value,
      },
    });
  }

  clearRound(): void {
    const currentState = this.state();

    this.updateState({
      playerName: currentState.playerName,
      checkedItems: {},
      guess: this.createInitialGuess(),
    });
  }

  private updateState(nextState: DetectiveRoundState): void {
    this.state.set(nextState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }

  private loadState(): DetectiveRoundState {
    const storedValue = localStorage.getItem(STORAGE_KEY);

    if (!storedValue) {
      return this.createInitialState();
    }

    try {
      const parsed = JSON.parse(storedValue) as Partial<DetectiveRoundState>;

      return {
        playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
        checkedItems:
          parsed.checkedItems && typeof parsed.checkedItems === 'object'
            ? parsed.checkedItems
            : {},
        guess: this.parseGuess(parsed.guess),
      };
    } catch {
      return this.createInitialState();
    }
  }

  private createInitialState(): DetectiveRoundState {
    return {
      playerName: '',
      checkedItems: {},
      guess: this.createInitialGuess(),
    };
  }

  private createInitialGuess(): DetectiveGuess {
    return {
      suspect: '',
      weapon: '',
      place: '',
    };
  }

  private parseGuess(guess: Partial<DetectiveGuess> | undefined): DetectiveGuess {
    if (!guess || typeof guess !== 'object') {
      return this.createInitialGuess();
    }

    return {
      suspect: typeof guess.suspect === 'string' ? guess.suspect : '',
      weapon: typeof guess.weapon === 'string' ? guess.weapon : '',
      place: typeof guess.place === 'string' ? guess.place : '',
    };
  }
}
