# Quick Start Guide

Get Dragon's Treasure running with Stake Engine in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- Stake Engine account with RGS access
- Valid session ID from Stake Engine

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open: `http://localhost:5173/?sessionID=YOUR_SESSION&rgs_url=YOUR_RGS_URL`

### Example Development URL

```
http://localhost:5173/?sessionID=test123&rgs_url=https://test-rgs.stake-engine.com&lang=en&currency=USD
```

## Production Build

```bash
npm run build
```

Output: `dist/` folder

## URL Parameters

| Parameter | Required | Description | Example |
|-----------|----------|-------------|---------|
| `sessionID` | Yes | Player session from RGS | `abc123xyz` |
| `rgs_url` | Yes | RGS endpoint URL | `https://rgs.stake-engine.com` |
| `lang` | No | Language code | `en`, `tr`, `fr` |
| `currency` | No | Currency code | `USD`, `EUR`, `TRY` |

## File Structure

```
src/
├── components/          # React components
├── services/           # RGS client
├── types/             # TypeScript types
├── utils/             # Helper functions
├── hooks/             # React hooks
└── locales/           # Translations

math/                  # Game math (upload to Stake Engine)
├── index.json
├── books_base.jsonl
├── lookUpTable_base.csv
├── books_bonus.jsonl
└── lookUpTable_bonus.csv
```

## Key Features

### RGS Integration

The game communicates with Stake Engine RGS using:

```typescript
// Authentication
await client.authenticate();

// Place bet
await client.play(betAmount, 'base');

// End round
await client.endRound();
```

### Game Modes

1. **Base Game** - Cost: 1x bet
   - Regular spins
   - Free spins trigger (3+ scatters)

2. **Bonus Buy** - Cost: 80x bet
   - Instant free spins
   - Higher multipliers
   - Max win: 10,000x

### Supported Currencies

USD, EUR, TRY, GBP, JPY, BTC, ETH, USDT

### Languages

English, Turkish, French

## Testing

### Test Scenarios

1. Load game with valid session
2. Check balance displays correctly
3. Change bet amount
4. Execute spin
5. Verify win display
6. Test bonus buy
7. Test language switch
8. Test mobile view

### Browser Testing

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Deployment

### Quick Deploy to Vercel

```bash
npm i -g vercel
npm run build
vercel --prod
```

### Quick Deploy to Netlify

```bash
npm i -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

## API Endpoints

The game calls these RGS endpoints:

- `POST /wallet/authenticate` - Initial auth
- `POST /wallet/play` - Place bet
- `POST /wallet/balance` - Get balance
- `POST /wallet/endRound` - Complete round
- `POST /bet/event` - Track events

## Common Issues

### Game Won't Load

**Check:**
- Session ID is valid
- RGS URL is accessible
- Browser console for errors

### Authentication Failed

**Check:**
- Session not expired
- RGS endpoint responding
- CORS configured correctly

### Bet Button Disabled

**Check:**
- Balance is sufficient
- Bet levels configured
- Not already spinning

## Math Files

Upload to Stake Engine before testing:

```bash
# Files to upload:
math/index.json
math/books_base.jsonl
math/lookUpTable_base.csv
math/books_bonus.jsonl
math/lookUpTable_bonus.csv
```

## Game Configuration

**RTP**: 96%
**Max Win**: 10,000x
**Volatility**: High
**Reels**: 5x3
**Paylines**: Cluster pays

## Support

- Check `README.md` for detailed documentation
- Check `DEPLOYMENT.md` for production deployment
- Review Stake Engine documentation
- Contact Stake Engine support for RGS issues

## Development Tips

### Hot Reload

Changes to `src/` files automatically reload in development.

### Type Checking

```bash
npm run typecheck
```

### Linting

```bash
npm run lint
```

### Build Size Analysis

Build output shows:
- Total bundle size
- Gzipped size
- Individual chunk sizes

Optimize by:
- Removing unused dependencies
- Code splitting if needed
- Compressing images/assets

## Next Steps

1. Review full `README.md`
2. Upload math files to Stake Engine
3. Get valid session ID for testing
4. Test all game features
5. Deploy to production
6. Monitor performance

## Resources

- [Stake Engine Documentation](https://stake-engine.com/docs/)
- [Stake Engine GitHub](https://github.com/StakeEngine/ts-client)
- React Documentation
- TypeScript Documentation
- Vite Documentation

## Version

Current Version: 1.0.0
Last Updated: 2025-09-30
