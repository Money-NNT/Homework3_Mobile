// src/navigation/AppNavigator.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import MusicListScreen from '../screens/MusicListScreen';
import PlayerScreen from '../screens/PlayerScreen';
import PlaylistDetailScreen from '../screens/PlaylistDetailScreen';
import LibraryScreen from '../screens/LibraryScreen';
import GroupListScreen from '../screens/GroupListScreen'; // <-- IMPORT MỚI
import GroupDetailScreen from '../screens/GroupDetailScreen'; // <-- IMPORT MỚI
import HistoryScreen from '../screens/HistoryScreen'; 

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="MusicList"
        screenOptions={{
          headerStyle: { backgroundColor: '#121212', shadowOpacity: 0, elevation: 0, borderBottomWidth: 0 },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold', fontSize: 18 },
          headerTitleAlign: 'center',
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen name="MusicList" component={MusicListScreen} options={{ title: 'Danh sách nhạc' }} />
        <Stack.Screen name="Player" component={PlayerScreen} options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen name="Library" component={LibraryScreen} options={{ title: 'Thư viện', headerBackTitle: ' ' }} />
        <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} options={{ headerBackTitle: ' ' }} />
        
        {/* THÊM 2 MÀN HÌNH MỚI */}
        <Stack.Screen 
          name="GroupList"
          component={GroupListScreen}
          options={{ headerBackTitle: ' ' }}
          // Tiêu đề sẽ được đặt động
        />
        <Stack.Screen 
          name="GroupDetail"
          component={GroupDetailScreen}
          options={{ headerBackTitle: ' ' }}
          // Tiêu đề sẽ được đặt động
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;