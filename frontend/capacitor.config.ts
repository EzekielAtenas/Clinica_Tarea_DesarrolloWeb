import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.consultorio.citasmedicas',
  appName: 'Citas Médicas',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;
