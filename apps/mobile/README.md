# Sufyan Store — Mobile (Expo) — STARTER

A minimal React Native + Expo starter that connects to the **same backend API** as the web app
(no duplicate backend). It currently renders featured products from `/api/v1/products`.

## Run
```bash
cd apps/mobile
npm install
npm start           # then press a for Android emulator, i for iOS
```

> On Android emulator, `localhost` of your machine is `10.0.2.2` (already set in `app.json > extra.apiUrl`).
> On a physical device, set it to your machine's LAN IP, e.g. `http://192.168.1.20:4000/api/v1`.

## Planned (see docs/MOBILE.md)
Auth, cart, checkout, order tracking, push notifications, secure token storage, deep linking.
