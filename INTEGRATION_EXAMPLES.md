# Integration Examples

Real-world examples for integrating Dragon's Treasure with your platform.

## 1. Game Launcher Integration

### HTML iFrame Method

```html
<!DOCTYPE html>
<html>
<head>
    <title>Game Launcher</title>
    <style>
        body { margin: 0; padding: 0; overflow: hidden; }
        #game-frame { width: 100vw; height: 100vh; border: none; }
    </style>
</head>
<body>
    <iframe id="game-frame"></iframe>

    <script>
        async function launchGame(playerId, balance, currency) {
            // Create session with your backend
            const response = await fetch('/api/create-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    playerId,
                    balance,
                    currency,
                    gameId: 'dragon-treasure'
                })
            });

            const { sessionId, rgsUrl } = await response.json();

            // Build game URL
            const gameUrl = new URL('https://yourgame.com/');
            gameUrl.searchParams.set('sessionID', sessionId);
            gameUrl.searchParams.set('rgs_url', rgsUrl);
            gameUrl.searchParams.set('lang', 'en');
            gameUrl.searchParams.set('currency', currency);

            // Load game in iframe
            document.getElementById('game-frame').src = gameUrl.toString();
        }

        // Launch on page load
        launchGame('player123', 100000000, 'USD');
    </script>
</body>
</html>
```

### React Integration

```typescript
import React, { useEffect, useRef, useState } from 'react';

interface GameLoaderProps {
  playerId: string;
  balance: number;
  currency: string;
  onClose?: () => void;
}

export const GameLoader: React.FC<GameLoaderProps> = ({
  playerId,
  balance,
  currency,
  onClose
}) => {
  const [gameUrl, setGameUrl] = useState<string>('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const initGame = async () => {
      try {
        // Create session
        const response = await fetch('/api/create-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId,
            balance,
            currency,
            gameId: 'dragon-treasure'
          })
        });

        const { sessionId, rgsUrl } = await response.json();

        // Build game URL
        const url = new URL('https://yourgame.com/');
        url.searchParams.set('sessionID', sessionId);
        url.searchParams.set('rgs_url', rgsUrl);
        url.searchParams.set('lang', navigator.language.split('-')[0]);
        url.searchParams.set('currency', currency);

        setGameUrl(url.toString());
      } catch (error) {
        console.error('Failed to initialize game:', error);
      }
    };

    initGame();
  }, [playerId, balance, currency]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: '#000',
      zIndex: 9999
    }}>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 10000,
            padding: '10px 20px',
            background: '#f00',
            color: '#fff',
            border: 'none',
            borderRadius: 5,
            cursor: 'pointer'
          }}
        >
          Close
        </button>
      )}
      {gameUrl && (
        <iframe
          ref={iframeRef}
          src={gameUrl}
          style={{
            width: '100%',
            height: '100%',
            border: 'none'
          }}
          allow="fullscreen"
        />
      )}
    </div>
  );
};
```

## 2. Backend Session Creation

### Node.js/Express Example

```javascript
const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

// Session creation endpoint
app.post('/api/create-session', async (req, res) => {
  const { playerId, balance, currency, gameId } = req.body;

  try {
    // Validate player
    const player = await db.players.findById(playerId);
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Create session with Stake Engine
    const response = await axios.post('https://api.stake-engine.com/session/create', {
      playerId,
      gameId,
      currency,
      balance,
      operatorId: process.env.OPERATOR_ID,
      signature: generateSignature(playerId, gameId)
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.STAKE_ENGINE_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const { sessionId } = response.data;

    // Store session in database
    await db.sessions.create({
      sessionId,
      playerId,
      gameId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 3600000) // 1 hour
    });

    res.json({
      sessionId,
      rgsUrl: process.env.RGS_URL
    });
  } catch (error) {
    console.error('Session creation failed:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Balance update webhook
app.post('/api/webhook/balance-update', async (req, res) => {
  const { sessionId, playerId, newBalance, transactionId } = req.body;

  // Verify signature
  if (!verifyWebhookSignature(req)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  try {
    // Update player balance
    await db.players.updateBalance(playerId, newBalance);

    // Log transaction
    await db.transactions.create({
      transactionId,
      playerId,
      sessionId,
      amount: newBalance,
      timestamp: new Date()
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Balance update failed:', error);
    res.status(500).json({ error: 'Failed to update balance' });
  }
});

function generateSignature(playerId, gameId) {
  const crypto = require('crypto');
  const data = `${playerId}:${gameId}:${process.env.SECRET_KEY}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

function verifyWebhookSignature(req) {
  const signature = req.headers['x-stake-signature'];
  const body = JSON.stringify(req.body);
  const expected = require('crypto')
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(body)
    .digest('hex');
  return signature === expected;
}

app.listen(3000, () => {
  console.log('Game launcher server running on port 3000');
});
```

## 3. Mobile App Integration

### React Native WebView

```typescript
import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';

interface GameScreenProps {
  playerId: string;
  balance: number;
  currency: string;
  onClose: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  playerId,
  balance,
  currency,
  onClose
}) => {
  const [gameUrl, setGameUrl] = useState<string>('');

  React.useEffect(() => {
    const initGame = async () => {
      const response = await fetch('https://yourapi.com/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          balance,
          currency,
          gameId: 'dragon-treasure'
        })
      });

      const { sessionId, rgsUrl } = await response.json();

      const url = `https://yourgame.com/?sessionID=${sessionId}&rgs_url=${rgsUrl}&lang=en&currency=${currency}`;
      setGameUrl(url);
    };

    initGame();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕ Close</Text>
        </TouchableOpacity>
      </View>
      {gameUrl && (
        <WebView
          source={{ uri: gameUrl }}
          style={styles.webview}
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          domStorageEnabled
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 10,
    backgroundColor: '#1a1a1a',
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 10,
  },
  closeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  webview: {
    flex: 1,
  },
});
```

## 4. WordPress Plugin Integration

### PHP Example

```php
<?php
/*
Plugin Name: Dragon's Treasure Game
Description: Integrate Dragon's Treasure slot game
Version: 1.0.0
*/

class DragonsTreasureGame {
    private $api_key;
    private $rgs_url;

    public function __construct() {
        $this->api_key = get_option('dragons_treasure_api_key');
        $this->rgs_url = get_option('dragons_treasure_rgs_url');

        add_shortcode('dragons_treasure', [$this, 'render_game']);
        add_action('wp_ajax_create_game_session', [$this, 'create_session']);
    }

    public function render_game($atts) {
        $user = wp_get_current_user();

        if (!$user->ID) {
            return '<p>Please login to play.</p>';
        }

        $balance = get_user_meta($user->ID, 'game_balance', true);
        $currency = get_user_meta($user->ID, 'currency', true) ?: 'USD';

        ob_start();
        ?>
        <div id="game-container" style="width: 100%; height: 600px;">
            <div id="game-loading">Loading game...</div>
        </div>

        <script>
        jQuery(document).ready(function($) {
            $.post(ajaxurl, {
                action: 'create_game_session',
                player_id: '<?php echo $user->ID; ?>',
                balance: <?php echo $balance; ?>,
                currency: '<?php echo $currency; ?>'
            }, function(response) {
                if (response.success) {
                    var gameUrl = 'https://yourgame.com/?' +
                        'sessionID=' + response.data.sessionId +
                        '&rgs_url=' + encodeURIComponent(response.data.rgsUrl) +
                        '&lang=en&currency=' + response.data.currency;

                    $('#game-container').html(
                        '<iframe src="' + gameUrl + '" ' +
                        'style="width: 100%; height: 100%; border: none;">' +
                        '</iframe>'
                    );
                }
            });
        });
        </script>
        <?php
        return ob_get_clean();
    }

    public function create_session() {
        $player_id = $_POST['player_id'];
        $balance = $_POST['balance'];
        $currency = $_POST['currency'];

        $response = wp_remote_post('https://api.stake-engine.com/session/create', [
            'headers' => [
                'Authorization' => 'Bearer ' . $this->api_key,
                'Content-Type' => 'application/json'
            ],
            'body' => json_encode([
                'playerId' => $player_id,
                'gameId' => 'dragon-treasure',
                'currency' => $currency,
                'balance' => $balance
            ])
        ]);

        if (is_wp_error($response)) {
            wp_send_json_error(['message' => 'Failed to create session']);
            return;
        }

        $data = json_decode(wp_remote_retrieve_body($response), true);

        wp_send_json_success([
            'sessionId' => $data['sessionId'],
            'rgsUrl' => $this->rgs_url,
            'currency' => $currency
        ]);
    }
}

new DragonsTreasureGame();
```

## 5. Vue.js Integration

```vue
<template>
  <div class="game-container">
    <div v-if="loading" class="loading">
      Loading game...
    </div>
    <iframe
      v-else
      :src="gameUrl"
      class="game-iframe"
      allow="fullscreen"
    />
  </div>
</template>

<script>
export default {
  name: 'DragonsTreasureGame',
  props: {
    playerId: {
      type: String,
      required: true
    },
    balance: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  data() {
    return {
      gameUrl: '',
      loading: true
    }
  },
  async mounted() {
    await this.initGame();
  },
  methods: {
    async initGame() {
      try {
        const response = await fetch('/api/create-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerId: this.playerId,
            balance: this.balance,
            currency: this.currency,
            gameId: 'dragon-treasure'
          })
        });

        const { sessionId, rgsUrl } = await response.json();

        const url = new URL('https://yourgame.com/');
        url.searchParams.set('sessionID', sessionId);
        url.searchParams.set('rgs_url', rgsUrl);
        url.searchParams.set('lang', this.$i18n.locale);
        url.searchParams.set('currency', this.currency);

        this.gameUrl = url.toString();
        this.loading = false;
      } catch (error) {
        console.error('Failed to initialize game:', error);
        this.$emit('error', error);
      }
    }
  }
}
</script>

<style scoped>
.game-container {
  width: 100%;
  height: 600px;
  position: relative;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 24px;
}

.game-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
```

## 6. Testing Integration

### Postman/cURL Examples

```bash
# Create test session
curl -X POST https://api.stake-engine.com/session/create \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "playerId": "test_player_123",
    "gameId": "dragon-treasure",
    "currency": "USD",
    "balance": 100000000
  }'

# Response:
# {
#   "sessionId": "sess_abc123xyz",
#   "expiresAt": "2025-09-30T20:00:00Z"
# }

# Launch game URL
open "https://yourgame.com/?sessionID=sess_abc123xyz&rgs_url=https://rgs.stake-engine.com&lang=en&currency=USD"
```

## 7. Error Handling

```typescript
// Comprehensive error handling wrapper
class GameIntegration {
  private static async launchGame(playerId: string, balance: number, currency: string) {
    try {
      const session = await this.createSession(playerId, balance, currency);
      return this.buildGameUrl(session);
    } catch (error) {
      if (error.code === 'INSUFFICIENT_BALANCE') {
        throw new Error('Insufficient balance to play');
      } else if (error.code === 'PLAYER_BLOCKED') {
        throw new Error('Your account is temporarily blocked');
      } else if (error.code === 'SESSION_LIMIT') {
        throw new Error('Maximum active sessions reached');
      } else {
        throw new Error('Failed to launch game. Please try again.');
      }
    }
  }

  private static async createSession(playerId: string, balance: number, currency: string) {
    const response = await fetch('/api/create-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, balance, currency, gameId: 'dragon-treasure' })
    });

    if (!response.ok) {
      const error = await response.json();
      throw error;
    }

    return response.json();
  }

  private static buildGameUrl(session: any) {
    const url = new URL('https://yourgame.com/');
    url.searchParams.set('sessionID', session.sessionId);
    url.searchParams.set('rgs_url', session.rgsUrl);
    url.searchParams.set('lang', navigator.language.split('-')[0]);
    url.searchParams.set('currency', session.currency);
    return url.toString();
  }
}
```

## Support

For integration assistance, refer to:
- Stake Engine API documentation
- Your account manager
- Technical support team
