import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kayprotocol.app',
  appName: 'Kay Protocol',
  webDir: '.output/public',
  server: {
    url: 'https://kayprotocol-azure.vercel.app',
    cleartext: false
  }
};

export default config;
