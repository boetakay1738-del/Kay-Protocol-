import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kayprotocol.app',
  appName: 'Kay Protocol',
  webDir: '.output/public',
  server: {
    url: 'https://kayprotocol-azure.vercel.app',
    cleartext: false
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#09090b',
      showSpinner: false
    }
  }
};

export default config;
