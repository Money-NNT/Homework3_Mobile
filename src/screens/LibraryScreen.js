// src/screens/LibraryScreen.js

import React from 'react';
// 1. Import View thay vì SafeAreaView
import { View } from 'react-native'; 
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import PlaylistsScreen from './PlaylistsScreen';
import FavoritesScreen from './FavoritesScreen';

const Tab = createMaterialTopTabNavigator();

const LibraryScreen = ({ route }) => {
    const initialTab = route.params?.initialTab || 'Playlists';

    return (
        // 2. Sử dụng View thường. Stack Navigator bên ngoài sẽ lo phần Safe Area.
        <View style={{ flex: 1, backgroundColor: '#121212' }}>
            <Tab.Navigator
                initialRouteName={initialTab}
                screenOptions={{
                    tabBarStyle: { backgroundColor: '#121212', elevation: 0, shadowOpacity: 0 }, // Bỏ bóng đổ
                    tabBarLabelStyle: { color: '#fff', fontWeight: 'bold', fontSize: 14, textTransform: 'none' }, // Chữ đẹp hơn
                    tabBarIndicatorStyle: { backgroundColor: '#1DB954', height: 3 }, // Thanh line dày hơn chút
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
            </Tab.Navigator>
        </View>
    );
};

export default LibraryScreen;