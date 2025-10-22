// src/screens/PlaylistDetailScreen.js

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SwipeListView } from 'react-native-swipe-list-view';
import { FontAwesome } from '@expo/vector-icons';
import { SONG_LIST } from '../constants/songs';
// Import hàm xóa bài hát khỏi playlist
import { removeSongFromPlaylist } from '../utils/storage';

const PlaylistDetailScreen = ({ route, navigation }) => {
    const { playlist } = route.params;
    const [songsInPlaylist, setSongsInPlaylist] = useState([]);

    // Tách logic load data ra một hàm riêng
    const loadSongs = () => {
        const songs = SONG_LIST.filter(song => playlist.songIds.includes(song.id));
        setSongsInPlaylist(songs);
    }
    
    useFocusEffect(
        React.useCallback(() => {
            navigation.setOptions({ title: playlist.name });
            loadSongs();
        }, [playlist]) // Tải lại nếu playlist thay đổi
    );

    // Hàm xử lý xóa
    const handleDeleteSong = async (songId) => {
        await removeSongFromPlaylist(playlist.id, songId);
        // Tải lại danh sách bài hát trong playlist (cần cập nhật lại playlist object)
        playlist.songIds = playlist.songIds.filter(id => id !== songId);
        loadSongs();
    };

    const renderSongItem = ({ item }) => {
        const originalIndex = SONG_LIST.findIndex(song => song.id === item.id);
        return (
            <TouchableOpacity 
                style={styles.songItemContainer}
                activeOpacity={1}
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

    const renderHiddenItem = (data) => (
        <View style={styles.rowBack}>
            <TouchableOpacity
                style={[styles.backRightBtn, styles.backRightBtnRight]}
                onPress={() => handleDeleteSong(data.item.id)}
            >
                <FontAwesome name="trash" size={25} color="#FFF" />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <SwipeListView
                data={songsInPlaylist}
                renderItem={renderSongItem}
                renderHiddenItem={renderHiddenItem}
                rightOpenValue={-75}
                keyExtractor={item => item.id}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>Playlist này chưa có bài hát nào.</Text>
                    </View>
                }
                disableRightSwipe
            />
        </View>
    );
};

// Styles (giống hệt FavoritesScreen)
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { color: '#b3b3b3', fontSize: 16 },
    songItemContainer: {
        flexDirection: 'row',
        padding: 15,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#282828',
        backgroundColor: '#121212',
    },
    artwork: { width: 50, height: 50, borderRadius: 5, marginRight: 15 },
    songInfo: { flex: 1 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    artist: { fontSize: 14, color: '#b3b3b3' },
    rowBack: { alignItems: 'center', backgroundColor: '#121212', flex: 1, flexDirection: 'row', justifyContent: 'flex-end', paddingLeft: 15 },
    backRightBtn: { alignItems: 'center', bottom: 0, justifyContent: 'center', position: 'absolute', top: 0, width: 75 },
    backRightBtnRight: { backgroundColor: 'red', right: 0 },
});

export default PlaylistDetailScreen;