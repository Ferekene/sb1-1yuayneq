export interface WalletResponse {
  balance: {
    amount: number;
    currency: string;
  };
  config: {
    minBet: number;
    maxBet: number;
    stepBet: number;
    defaultBetLevel: number;
    betLevels: number[];
  };
  round?: GameRound;
}

export interface GameRound {
  id: string;
  events: GameEvent[];
  payoutMultiplier: number;
  active: boolean;
  mode: string;
}

export interface GameEvent {
  index: number;
  type: string;
  board?: string[][];
  paddingPositions?: number[];
  gameType?: string;
  totalWin?: number;
  wins?: WinInfo[];
  amount?: number;
  totalFs?: number;
  scatterCount?: number;
  total?: number;
  value?: number;
}

export interface WinInfo {
  symbol: string;
  kind: number;
  win: number;
  positions: Position[];
}

export interface Position {
  reel: number;
  row: number;
}

export interface GameState {
  balance: number;
  betAmount: number;
  isSpinning: boolean;
  board: string[][];
  winAmount: number;
  freeSpins: number;
  totalWin: number;
  currency: string;
  showBonus: boolean;
  isLoading: boolean;
  winLines: WinInfo[];
  multiplier: number;
  sessionId: string;
  rgsUrl: string;
  language: string;
}

export interface SymbolData {
  name: string;
  emoji: string;
  color: string;
  isWild?: boolean;
  isScatter?: boolean;
}

export interface SymbolConfig {
  [key: string]: SymbolData;
}

export interface RGSError {
  code: string;
  message: string;
}

export interface PlayRequest {
  sessionID: string;
  amount: number;
  mode: string;
}

export interface PlayResponse {
  round: GameRound;
  balance: {
    amount: number;
    currency: string;
  };
}

export interface BalanceResponse {
  balance: {
    amount: number;
    currency: string;
  };
}
