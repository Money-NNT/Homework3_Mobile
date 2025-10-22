// src/screens/MusicListScreen.js

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, ScrollView } from 'react-native';
import { MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SONG_LIST } from '../constants/songs';
import _ from 'lodash';
import { downloadSong, getDownloadedSongs } from '../utils/downloadManager.js';

const filterButtons = [
    { key: 'songs', title: 'Bài hát' },
    { key: 'albums', title: 'Albums' },
    { key: 'artists', title: 'Ca sĩ' },
];

const MusicListScreen = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('songs');
    const [downloadedSongs, setDownloadedSongs] = useState({});
    const [downloadProgress, setDownloadProgress] = useState({});

    useEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity onPress={() => navigation.navigate('Library')} style={{ marginRight: 15 }}>
                    <MaterialIcons name="library-music" size={24} color="#fff" />
                </TouchableOpacity>
            ),
        });
    }, [navigation]);

    useFocusEffect(
      React.useCallback(() => {
        const loadDownloadedData = async () => {
            const data = await getDownloadedSongs();
            setDownloadedSongs(data);
        };
        loadDownloadedData();
      }, [])
    );

    const handleDownload = async (song) => {
        if (downloadProgress[song.id] !== undefined || downloadedSongs[song.id]) {
            console.log("Đã tải hoặc đang tải.");
            return;
        }

        // Tạo một callback function để truyền vào hàm download
        const progressCallback = (progress) => {
            // Cập nhật state tiến trình một cách an toàn
            setDownloadProgress(prev => ({ ...prev, [song.id]: progress }));
        };
        
        // Bắt đầu download và truyền callback vào
        const downloadedUri = await downloadSong(song, progressCallback);

        if (downloadedUri) {
            // Tải xong, cập nhật lại danh sách đã tải
            const data = await getDownloadedSongs();
            setDownloadedSongs(data);
        }

        // Dọn dẹp state tiến trình sau khi hoàn tất (dù thành công hay thất bại)
        setDownloadProgress(prev => {
            const newState = { ...prev };
            delete newState[song.id];
            return newState;
        });
    };

    const filteredData = React.useMemo(() => {
        let data = SONG_LIST;
        if (searchQuery) {
            const textData = searchQuery.toLowerCase();
            data = data.filter(item => {
                const itemData = `${item.title.toLowerCase()} ${item.artist.toLowerCase()} ${item.album ? item.album.toLowerCase() : ''}`;
                return itemData.indexOf(textData) > -1;
            });
        }
        if (activeFilter === 'albums') {
            const groups = _.groupBy(data, 'album');
            return Object.keys(groups).map(name => ({ name, artwork: groups[name][0].artwork, type: 'album' }));
        }
        if (activeFilter === 'artists') {
            const groups = _.groupBy(data, 'artist');
            return Object.keys(groups).map(name => ({ name, artwork: groups[name][0].artwork, type: 'artist' }));
        }
        return data.map(song => ({ ...song, type: 'song' }));
    }, [searchQuery, activeFilter]);

    const renderItem = ({ item }) => {
        if (item.type === 'song') {
            const originalIndex = SONG_LIST.findIndex(song => song.id === item.id);
            const isDownloaded = !!downloadedSongs[item.id];
            const progress = downloadProgress[item.id];

            return (
                <View style={styles.songRow}>
                    <TouchableOpacity style={styles.songItemContainer} onPress={() => navigation.navigate('Player', { songIndex: originalIndex })}>
                        <Image source={item.artwork} style={styles.songArtwork} />
                        <View style={styles.songInfo}>
                            <Text style={styles.title}>{item.title}</Text>
                            <Text style={styles.artist}>{item.artist}</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.downloadButton} onPress={() => handleDownload(item)}>
                        {progress !== undefined && progress < 1 ? (
                            <Text style={styles.artist}>{`${Math.round(progress * 100)}%`}</Text>
                        ) : isDownloaded ? (
                            <FontAwesome name="check-circle" size={24} color="#1DB954" />
                        ) : (
                            <FontAwesome name="download" size={24} color="#b3b3b3" />
                        )}
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <TouchableOpacity style={styles.groupItemContainer} onPress={() => navigation.navigate('GroupDetail', { groupType: item.type, groupName: item.name })}>
                <Image source={item.artwork} style={styles.groupArtwork} />
                <Text style={styles.groupTitle}>{item.name}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm trong thư viện..."
                        placeholderTextColor="#888"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
                    {filterButtons.map(button => (
                        <TouchableOpacity 
                            key={button.key} 
                            style={[styles.filterButton, activeFilter === button.key && styles.activeFilterButton]}
                            onPress={() => setActiveFilter(button.key)}
                        >
                            <Text style={[styles.filterButtonText, activeFilter === button.key && styles.activeFilterButtonText]}>
                                {button.title}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <FlatList
                data={filteredData}
                renderItem={renderItem}
                keyExtractor={(item, index) => item.name || item.id + index}
                ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>Không tìm thấy kết quả.</Text></View>}
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    searchContainer: { padding: 15, backgroundColor: '#121212' },
    searchInputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#282828', borderRadius: 8, paddingHorizontal: 10 },
    searchIcon: { marginRight: 10 },
    searchInput: { flex: 1, height: 45, fontSize: 16, color: '#fff' },
    filterContainer: { paddingBottom: 15 },
    filterButton: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#282828', marginRight: 10 },
    activeFilterButton: { backgroundColor: '#fff' },
    filterButtonText: { color: '#fff', fontWeight: 'bold' },
    activeFilterButtonText: { color: '#000' },
    songRow: { flexDirection: 'row', alignItems: 'center' },
    songItemContainer: { flex: 1, flexDirection: 'row', paddingVertical: 10, paddingLeft: 15, alignItems: 'center' },
    songArtwork: { width: 50, height: 50, borderRadius: 4, marginRight: 15 },
    songInfo: { flex: 1 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    artist: { fontSize: 14, color: '#b3b3b3', marginTop: 2 },
    groupItemContainer: { flexDirection: 'row', paddingHorizontal: 15, paddingVertical: 10, alignItems: 'center' },
    groupArtwork: { width: 60, height: 60, borderRadius: 30, marginRight: 15 },
    groupTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    emptyContainer: { marginTop: 50, alignItems: 'center' },
    emptyText: { color: '#b3b3b3', fontSize: 16 },
    downloadButton: { paddingHorizontal: 20, },
});

export default MusicListScreen;