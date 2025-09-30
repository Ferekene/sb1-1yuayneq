import type {
  WalletResponse,
  GameRound,
  PlayResponse,
  BalanceResponse
} from '../types/game.types';

interface RequestQueueItem {
  endpoint: string;
  data: any;
  resolve: (value: any) => void;
  reject: (reason: any) => void;
  retries: number;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

export class EnhancedRgsClient {
  private sessionId: string;
  private rgsUrl: string;
  private requestQueue: RequestQueueItem[] = [];
  private isProcessingQueue: boolean = false;
  private connectionState: ConnectionState = 'disconnected';
  private lastHeartbeat: number = Date.now();
  private heartbeatInterval: number | null = null;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private requestCache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout: number = 30000;
  private connectionListeners: Array<(state: ConnectionState) => void> = [];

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

    this.startHeartbeat();
  }

  onConnectionStateChange(listener: (state: ConnectionState) => void): () => void {
    this.connectionListeners.push(listener);
    return () => {
      this.connectionListeners = this.connectionListeners.filter(l => l !== listener);
    };
  }

  private notifyConnectionState(state: ConnectionState): void {
    this.connectionState = state;
    this.connectionListeners.forEach(listener => listener(state));
  }

  private startHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    this.heartbeatInterval = window.setInterval(() => {
      const timeSinceLastBeat = Date.now() - this.lastHeartbeat;
      if (timeSinceLastBeat > 60000 && this.connectionState === 'connected') {
        console.warn('Heartbeat timeout, connection may be lost');
        this.notifyConnectionState('error');
      }
    }, 10000);
  }

  private getCacheKey(endpoint: string, data: any): string {
    return `${endpoint}_${JSON.stringify(data)}`;
  }

  private getCachedData(endpoint: string, data: any): any | null {
    const key = this.getCacheKey(endpoint, data);
    const cached = this.requestCache.get(key);

    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    if (cached) {
      this.requestCache.delete(key);
    }

    return null;
  }

  private setCachedData(endpoint: string, data: any, result: any): void {
    const key = this.getCacheKey(endpoint, data);
    this.requestCache.set(key, {
      data: result,
      timestamp: Date.now()
    });
  }

  private queueRequest<T>(endpoint: string, data: any): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({
        endpoint,
        data,
        resolve,
        reject,
        retries: 0
      });

      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.requestQueue.length === 0) {
      return;
    }

    this.isProcessingQueue = true;

    while (this.requestQueue.length > 0) {
      const item = this.requestQueue[0];

      try {
        const result = await this.executeRequest(item.endpoint, item.data);
        item.resolve(result);
        this.requestQueue.shift();
      } catch (error) {
        if (item.retries < 3) {
          item.retries++;
          console.warn(`Retrying request to ${item.endpoint}, attempt ${item.retries}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * item.retries));
        } else {
          item.reject(error);
          this.requestQueue.shift();
        }
      }
    }

    this.isProcessingQueue = false;
  }

  private async executeRequest<T>(endpoint: string, data: any): Promise<T> {
    try {
      this.notifyConnectionState('connecting');

      const response = await fetch(`${this.rgsUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      this.lastHeartbeat = Date.now();
      this.notifyConnectionState('connected');
      this.reconnectAttempts = 0;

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
      this.notifyConnectionState('error');
      console.error(`RGS Request failed (${endpoint}):`, error);

      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        console.log(`Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
        await new Promise(resolve => setTimeout(resolve, 2000 * this.reconnectAttempts));
        return this.executeRequest(endpoint, data);
      }

      throw error;
    }
  }

  private async request<T>(endpoint: string, data: any, useCache: boolean = false): Promise<T> {
    if (useCache) {
      const cached = this.getCachedData(endpoint, data);
      if (cached) {
        console.log(`Using cached data for ${endpoint}`);
        return cached;
      }
    }

    try {
      const result = await this.queueRequest<T>(endpoint, data);

      if (useCache) {
        this.setCachedData(endpoint, data, result);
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
      }, false);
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
      }, false);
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
      }, true);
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
      }, false);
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
      }, false);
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

  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  clearCache(): void {
    this.requestCache.clear();
  }

  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    this.requestQueue = [];
    this.requestCache.clear();
    this.connectionListeners = [];
  }
}
