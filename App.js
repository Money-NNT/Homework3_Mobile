// App.js
import {React,  useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
// SỬA DÒNG IMPORT DƯỚI ĐÂY
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av'; 
import AppNavigator from './src/navigation/AppNavigator';
import Toast from 'react-native-toast-message';

export default function App() {
  
  useEffect(() => {
    const setAudioMode = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          // BỎ chữ "Audio." ở đầu
          interruptionModeIOS: InterruptionModeIOS.DoNotMix,
          shouldDuckAndroid: true,
          // BỎ chữ "Audio." ở đầu
          interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
          playThroughEarpieceAndroid: false,
          staysActiveInBackground: true, 
        });
        console.log('Đã thiết lập Audio Mode thành công!');
      } catch (error) {
        console.error('Lỗi khi thiết lập Audio Mode:', error);
      }
    };
    
    setAudioMode();
  }, []);

  return (
    <>
      <AppNavigator />
      <StatusBar style="light" />
      <Toast />
    </>
  );
}