// src/screens/HistoryScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getHistory } from '../utils/storage';
import { SONG_LIST } from '../constants/songs';

const HistoryScreen = ({ navigation }) => {
    const [historySongs, setHistorySongs] = useState([]);

    useFocusEffect(
        React.useCallback(() => {
            const loadHistory = async () => {
                const historySongIds = await getHistory();
                // Sắp xếp lại SONG_LIST theo thứ tự trong history
                const songs = historySongIds.map(id => 
                    SONG_LIST.find(song => song.id === id)
                ).filter(Boolean); // Lọc bỏ các bài hát không còn tồn tại
                setHistorySongs(songs);
            };
            loadHistory();
        }, [])
    );

    const renderSongItem = ({ item }) => {
        const originalIndex = SONG_LIST.findIndex(song => song.id === item.id);
        return (
            <TouchableOpacity 
                style={styles.songItemContainer}
                onPress={() => navigation.navigate('Player', { songIndex: originalIndex })}
            >
                <Image source={item.artwork} style={styles.artwork} />
                <View style={styles.songInfo}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.artist}>{item.artist}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={historySongs}
                renderItem={renderSongItem}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Lịch sử nghe nhạc của bạn trống.</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 50 },
    emptyText: { color: '#b3b3b3', fontSize: 16 },
    songItemContainer: {
        flexDirection: 'row',
        padding: 15,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#282828',
    },
    artwork: { width: 50, height: 50, borderRadius: 4, marginRight: 15 },
    songInfo: { flex: 1 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    artist: { fontSize: 14, color: '#b3b3b3', marginTop: 2 },
});

export default HistoryScreen;