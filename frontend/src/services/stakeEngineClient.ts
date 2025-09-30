import type {
  WalletResponse,
  GameRound,
  PlayResponse,
  BalanceResponse
} from '../types/game.types';

export class StakeEngineClient {
  private sessionId: string;
  private rgsUrl: string;

  constructor() {
    const params = new URLSearchParams(window.location.search);
    this.sessionId = params.get('sessionID') || params.get('sessionId') || '';
    this.rgsUrl = params.get('rgs_url') || params.get('rgsUrl') || '';

    if (!this.sessionId) {
      console.warn('No sessionID provided in URL parameters');
    }
    if (!this.rgsUrl) {
      console.warn('No rgs_url provided in URL parameters');
    }
  }

  private async request<T>(endpoint: string, data: any): Promise<T> {
    try {
      const response = await fetch(`${this.rgsUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.error) {
        throw new Error(result.error.message || 'RGS Error');
      }

      return result;
    } catch (error) {
      console.error(`RGS Request failed (${endpoint}):`, error);
      throw error;
    }
  }

  async authenticate(): Promise<WalletResponse> {
    try {
      const response = await this.request<{ data: WalletResponse }>('/wallet/authenticate', {
        sessionID: this.sessionId,
      });
      return response.data;
    } catch (error) {
      console.error('Authentication failed:', error);
      throw error;
    }
  }

  async play(amount: number, mode: string = 'base'): Promise<GameRound> {
    try {
      const response = await this.request<{ data: PlayResponse }>('/wallet/play', {
        sessionID: this.sessionId,
        amount,
        mode,
      });
      return response.data.round;
    } catch (error) {
      console.error('Play failed:', error);
      throw error;
    }
  }

  async getBalance(): Promise<number> {
    try {
      const response = await this.request<{ data: BalanceResponse }>('/wallet/balance', {
        sessionID: this.sessionId,
      });
      return response.data.balance.amount;
    } catch (error) {
      console.error('Get balance failed:', error);
      throw error;
    }
  }

  async endRound(): Promise<void> {
    try {
      await this.request('/wallet/endRound', {
        sessionID: this.sessionId,
      });
    } catch (error) {
      console.error('End round failed:', error);
      throw error;
    }
  }

  async saveEvent(event: string): Promise<void> {
    try {
      await this.request('/bet/event', {
        sessionID: this.sessionId,
        event,
      });
    } catch (error) {
      console.error('Save event failed:', error);
    }
  }

  getSessionId(): string {
    return this.sessionId;
  }

  getRgsUrl(): string {
    return this.rgsUrl;
  }
}
