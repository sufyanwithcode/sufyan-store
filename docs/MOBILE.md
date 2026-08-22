# Mobile app

React Native + Expo (`apps/mobile`) sharing the **same backend API** as web (no duplicate backend).

## Current
- Home screen fetching featured products from `/api/v1/products`.
- Config in `app.json > extra` (`apiUrl`, `supportPhone`).

## Run
```bash
cd apps/mobile && npm install && npm start
```
Android emulator uses `10.0.2.2` for host localhost; a physical device needs your LAN IP.

## Planned
Auth + secure token storage (`expo-secure-store`), cart, checkout, order tracking timeline,
push notifications (`expo-notifications`), deep linking, offline caching, splash/onboarding.
