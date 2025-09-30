# DRAGON'S TREASURE - Stake Engine Slot Game

A professional 5x3 slot game with Asian mythology theme, fully integrated with Stake Engine RGS.

## Features

- **Full Stake Engine Integration**: Custom RGS client using fetch API
- **Math Files**: Complete game logic with base and bonus modes
- **Multi-Language Support**: English, Turkish, French
- **Multi-Currency Support**: USD, EUR, TRY, GBP, JPY, BTC, ETH, USDT
- **Bonus Buy Feature**: 80x bet for instant free spins access
- **Responsive Design**: Mobile and desktop optimized
- **Production Ready**: Built for real Stake Engine deployment

## Project Structure

```
dragon-treasure/
├── src/
│   ├── components/          # UI Components
│   │   ├── Game.tsx         # Main game component
│   │   ├── Reels.tsx        # Reel display
│   │   ├── Controls.tsx     # Bet controls and spin button
│   │   ├── WinDisplay.tsx   # Win animations
│   │   └── LoadingScreen.tsx
│   ├── services/
│   │   └── stakeEngineClient.ts  # RGS API client
│   ├── locales/             # Translation files
│   │   ├── en.json
│   │   ├── tr.json
│   │   └── fr.json
│   ├── types/
│   │   └── game.types.ts    # TypeScript interfaces
│   ├── utils/
│   │   └── currency.ts      # Currency formatting
│   └── hooks/
│       └── useTranslation.ts
├── math/                    # Game math files
│   ├── index.json
│   ├── books_base.jsonl
│   ├── lookUpTable_base.csv
│   ├── books_bonus.jsonl
│   └── lookUpTable_bonus.csv
└── dist/                    # Production build
```

## Math Configuration

### Game Modes

1. **Base Mode** (cost: 1.0)
   - Regular gameplay
   - 100,000 unique simulations
   - Base RTP: 93.21%
   - Free spins trigger on 3+ scatter symbols

2. **Bonus Mode** (cost: 80.0)
   - 100,000 unique simulations
   - Bonus RTP: 106.68%
   - Instant free spins with random multipliers (1x, 2x, 3x, 5x)
   - Higher win potential (up to 10,000x)

### Game Settings

- **RTP**: 94.56% (Certified with 200,000 simulations)
- **Max Win**: 10,000x
- **Volatility**: High
- **Reels**: 5x3 grid

## Symbols

| Symbol | Type | Description |
|--------|------|-------------|
| 🐉 H1 | High | Dragon - Premium symbol |
| 🦅 H2 | High | Phoenix |
| 🐅 H3 | High | Tiger |
| 🐠 H4 | High | Koi Fish |
| A L1 | Low | Ace |
| K L2 | Low | King |
| Q L3 | Low | Queen |
| J L4 | Low | Jack |
| 💎 W | Wild | Wild symbol - substitutes others |
| 🎰 S | Scatter | Scatter - triggers free spins |

## Deployment

### Prerequisites

- Stake Engine RGS instance
- Valid session ID from Stake Engine
- RGS URL endpoint

### URL Parameters

The game expects these URL parameters:

```
?sessionID=<session_id>&rgs_url=<rgs_endpoint>
```

Optional parameters:
- `lang=en|tr|fr` - Language selection
- `currency=USD|EUR|TRY|GBP|JPY|BTC|ETH|USDT` - Currency display

### Example URL

```
https://yourgame.com/?sessionID=abc123&rgs_url=https://rgs.stake-engine.com&lang=en&currency=USD
```

### Build for Production

```bash
npm install
npm run build
```

This creates a `dist/` folder with:
- `index.html` - Entry point
- `assets/` - Bundled JS and CSS
- Math files should be uploaded separately to Stake Engine

### Deploying Math Files

Upload these files to your Stake Engine instance:

```
math/index.json
math/books_base.jsonl
math/lookUpTable_base.csv
math/books_bonus.jsonl
math/lookUpTable_bonus.csv
```

## API Integration

### Authentication

```typescript
await client.authenticate();
```

Returns wallet balance, bet configuration, and any active rounds.

### Play Request

```typescript
await client.play(betAmount, mode);
```

- `betAmount`: Bet in micro units (1000000 = 1 unit)
- `mode`: 'base' or 'bonus'

### End Round

```typescript
await client.endRound();
```

Called after wins are processed.

### Event Tracking

```typescript
await client.saveEvent(eventName);
```

Tracks player actions for analytics.

## Error Handling

The game handles:
- Session expiration
- Network failures
- Insufficient balance
- Invalid RGS responses
- Connection timeouts

## Development

```bash
npm install
npm run dev
```

Access at: `http://localhost:5173/?sessionID=test&rgs_url=http://localhost:3000`

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Initial load: ~155KB (gzipped: ~50KB)
- CSS: ~14KB (gzipped: ~4KB)
- Optimized animations using CSS transforms
- Minimal re-renders with React optimization

## Security

- No sensitive data in client code
- All game logic server-side (RGS)
- Session-based authentication
- HTTPS required for production

## License

Proprietary - For Stake Engine deployment only

## Support

For technical support or questions about integration, contact your Stake Engine representative.
