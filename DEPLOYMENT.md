# Deployment Guide - Dragon's Treasure

Complete deployment instructions for Stake Engine integration.

## Pre-Deployment Checklist

- [ ] Stake Engine account with RGS access
- [ ] Math files approved and validated
- [ ] SSL certificate for production domain
- [ ] CDN or hosting service configured
- [ ] Session management system ready

## Step 1: Prepare Math Files

### Upload to Stake Engine

1. Navigate to your Stake Engine dashboard
2. Go to Math Management section
3. Upload the following files:

```
math/index.json
math/books_base.jsonl
math/lookUpTable_base.csv
math/books_bonus.jsonl
math/lookUpTable_bonus.csv
```

4. Validate math files pass RGS requirements
5. Note the game ID assigned by Stake Engine

## Step 2: Build Production Bundle

```bash
npm install
npm run build
```

Verify build output:
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].css
│   └── index-[hash].js
```

## Step 3: Configure Hosting

### Option A: Static Hosting (Recommended)

Deploy the `dist/` folder to:

- **Vercel**
  ```bash
  npm i -g vercel
  vercel --prod
  ```

- **Netlify**
  ```bash
  npm i -g netlify-cli
  netlify deploy --prod --dir=dist
  ```

- **AWS S3 + CloudFront**
  ```bash
  aws s3 sync dist/ s3://your-bucket/
  aws cloudfront create-invalidation --distribution-id XXX --paths "/*"
  ```

- **Cloudflare Pages**
  ```bash
  npx wrangler pages deploy dist
  ```

### Option B: Self-Hosted

Configure web server (nginx example):

```nginx
server {
    listen 443 ssl http2;
    server_name yourgame.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    root /var/www/dragon-treasure/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    gzip on;
    gzip_types text/css application/javascript application/json;
    gzip_min_length 1000;
}
```

## Step 4: RGS Integration

### Configure RGS Endpoint

Update your game launcher to pass correct parameters:

```javascript
const gameUrl = new URL('https://yourgame.com/');
gameUrl.searchParams.set('sessionID', playerSessionId);
gameUrl.searchParams.set('rgs_url', 'https://rgs.stake-engine.com');
gameUrl.searchParams.set('lang', playerLanguage);
gameUrl.searchParams.set('currency', playerCurrency);

window.open(gameUrl.toString());
```

### Session ID Generation

On your backend (game launcher):

```javascript
// Example using Stake Engine SDK
const session = await stakeEngine.createSession({
  playerId: user.id,
  gameId: 'dragon-treasure',
  currency: user.currency,
  returnUrl: 'https://yoursite.com/lobby'
});

// Pass session.id as sessionID parameter
```

## Step 5: Testing

### Test Environment

1. Create test session with Stake Engine test environment
2. Use test URL:
```
https://yourgame.com/?sessionID=test_xyz&rgs_url=https://test-rgs.stake-engine.com
```

3. Test scenarios:
   - [ ] Game loads correctly
   - [ ] Authentication successful
   - [ ] Balance displays correctly
   - [ ] Bet levels work
   - [ ] Spin executes
   - [ ] Wins display properly
   - [ ] Bonus buy functions
   - [ ] Free spins trigger
   - [ ] Language switching
   - [ ] Mobile responsiveness
   - [ ] Network error handling
   - [ ] Session expiration

### Load Testing

Use tools like Apache Bench:

```bash
ab -n 1000 -c 10 https://yourgame.com/
```

Expected performance:
- Time to First Byte: < 200ms
- Full page load: < 2s
- Concurrent users: 1000+

## Step 6: Monitoring

### Setup Application Monitoring

**Option 1: Sentry**

Add to `src/main.tsx`:

```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-dsn",
  environment: "production",
  tracesSampleRate: 1.0,
});
```

**Option 2: LogRocket**

```typescript
import LogRocket from 'logrocket';
LogRocket.init('your-app-id');
```

### RGS Endpoint Monitoring

Monitor these metrics:
- Response time
- Success rate
- Error types
- Session creation rate
- Average bet amount

## Step 7: Go Live

### Pre-Launch

1. [ ] Complete test scenarios
2. [ ] Verify SSL certificate
3. [ ] Test from multiple regions
4. [ ] Verify RGS endpoints
5. [ ] Check balance updates
6. [ ] Test win calculations
7. [ ] Verify bonus buy costs

### Launch Checklist

1. [ ] Production build deployed
2. [ ] Math files uploaded to production RGS
3. [ ] SSL configured correctly
4. [ ] Monitoring enabled
5. [ ] Error tracking active
6. [ ] CDN cache cleared
7. [ ] Test transactions successful
8. [ ] Regulatory approval obtained

### Post-Launch

1. Monitor error rates
2. Check player feedback
3. Review RGS logs
4. Verify payout accuracy
5. Monitor server resources

## Troubleshooting

### Game Won't Load

**Problem**: White screen or loading forever

**Solutions**:
- Check browser console for errors
- Verify sessionID is valid
- Confirm rgs_url is accessible
- Check CORS configuration on RGS

### Authentication Fails

**Problem**: "Failed to connect to game server"

**Solutions**:
- Verify session ID is not expired
- Check RGS endpoint is responding
- Confirm session was created correctly
- Review RGS error logs

### Bet Not Working

**Problem**: Spin button disabled

**Solutions**:
- Verify sufficient balance
- Check bet levels configuration
- Confirm currency formatting
- Review RGS play endpoint response

### Wins Not Displaying

**Problem**: Game spins but wins don't show

**Solutions**:
- Check winInfo events in round data
- Verify win calculation logic
- Confirm symbol positions correct
- Review math file configuration

## Security Considerations

### Required

- [x] HTTPS only (no HTTP)
- [x] Secure session tokens
- [x] CORS properly configured
- [x] No API keys in client code
- [x] CSP headers enabled
- [x] XSS protection

### Recommended Headers

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src fonts.gstatic.com; connect-src 'self' https://*.stake-engine.com;" always;
```

## Rollback Procedure

If issues occur:

1. Revert to previous build:
```bash
aws s3 sync s3://your-bucket-backup/ s3://your-bucket/
```

2. Clear CDN cache

3. Notify players via launcher

4. Investigate and fix issues

5. Re-deploy when ready

## Compliance

Ensure compliance with:
- Gaming regulations in target jurisdictions
- Responsible gaming requirements
- Age verification
- Player protection measures
- Fair play certification

## Support

For deployment issues:
- Check Stake Engine documentation
- Contact Stake Engine support
- Review RGS API logs
- Submit ticket with error details

## Version History

Keep track of deployments:

```
v1.0.0 - Initial production release
- Base game functionality
- Bonus buy feature
- Multi-language support
```

Update this file with each deployment.
