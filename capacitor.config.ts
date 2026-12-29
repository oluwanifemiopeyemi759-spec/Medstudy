import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.medstudy.nursing',
  appName: 'MedStudy',
  webDir: 'www',
  android: {
    allowMixedContent: false
  }
};

export default config;
