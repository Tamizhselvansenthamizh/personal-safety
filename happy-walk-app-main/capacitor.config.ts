import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.safewalk.app',
  appName: 'SafeWalk',
  // This repo’s Vite build outputs the web assets to dist/client.
  // Capacitor’s `cap add android` requires dist/client/index.html to exist.
  webDir: 'dist/client'
};


export default config;
