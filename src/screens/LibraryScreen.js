// src/screens/LibraryScreen.js
import React from 'react';
import { View } from 'react-native'; 
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import PlaylistsScreen from './PlaylistsScreen';
import FavoritesScreen from './FavoritesScreen';
import HistoryScreen from './HistoryScreen'; // <-- IMPORT MỚI

const Tab = createMaterialTopTabNavigator();

const LibraryScreen = ({ route }) => {
    const initialTab = route.params?.initialTab || 'Playlists';

    return (
        <View style={{ flex: 1, backgroundColor: '#121212' }}>
            <Tab.Navigator
                initialRouteName={initialTab}
                screenOptions={{
                    tabBarStyle: { backgroundColor: '#121212', elevation: 0, shadowOpacity: 0 },
                    tabBarLabelStyle: { color: '#fff', fontWeight: 'bold', fontSize: 14, textTransform: 'none' },
                    tabBarIndicatorStyle: { backgroundColor: '#1DB954', height: 3 },
                    tabBarScrollEnabled: true, // Cho phép cuộn các tab nếu không đủ chỗ
                }}
            >
                <Tab.Screen 
                    name="Playlists" 
                    component={PlaylistsScreen} 
                    options={{ title: 'Playlists' }}
                />
                <Tab.Screen 
                    name="Favorites" 
                    component={FavoritesScreen} 
                    options={{ title: 'Yêu thích' }}
                />
                {/* THÊM TAB MỚI */}
                <Tab.Screen 
                    name="History"
                    component={HistoryScreen}
                    options={{ title: 'Lịch sử' }}
                />
            </Tab.Navigator>
        </View>
    );
};

export default LibraryScreen;