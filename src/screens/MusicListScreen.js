// src/screens/MusicListScreen.js

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, ScrollView } from 'react-native';
import { MaterialIcons, Ionicons, FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SONG_LIST } from '../constants/songs';
import _ from 'lodash';
import { downloadSong, getDownloadedSongs } from '../utils/downloadManager.js';
import { getRecommendations } from '../utils/recommendation.js';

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
    const [recommendations, setRecommendations] = useState([]);
    const [topHits, setTopHits] = useState([]);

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
        const loadInitialData = async () => {
            const downloadedData = await getDownloadedSongs();
            setDownloadedSongs(downloadedData);

            const recommendedSongs = await getRecommendations(5);
            setRecommendations(recommendedSongs);

            const topHitSongs = SONG_LIST.filter(song => song.isTopHit === true);
            setTopHits(topHitSongs);
        };
        loadInitialData();
      }, [])
    );

    const handleDownload = async (song) => {
        if (downloadProgress[song.id] !== undefined || downloadedSongs[song.id]) {
            console.log("Đã tải hoặc đang tải.");
            return;
        }
        const progressCallback = (progress) => {
            setDownloadProgress(prev => ({ ...prev, [song.id]: progress }));
        };
        const downloadedUri = await downloadSong(song, progressCallback);
        if (downloadedUri) {
            const data = await getDownloadedSongs();
            setDownloadedSongs(data);
        }
        setDownloadProgress(prev => {
            const newState = { ...prev };
            delete newState[song.id];
            return newState;
        });
    };

    const filteredData = useMemo(() => {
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

    const renderHorizontalItem = ({ item }) => {
        const originalIndex = SONG_LIST.findIndex(song => song.id === item.id);
        return (
            <TouchableOpacity 
                style={styles.recommendationItem} 
                onPress={() => navigation.navigate('Player', { songIndex: originalIndex })}
            >
                <Image source={item.artwork} style={styles.recommendationArtwork} />
                <Text style={styles.recommendationTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.recommendationArtist} numberOfLines={1}>{item.artist}</Text>
            </TouchableOpacity>
        );
    };

    const renderVerticalItem = (item) => {
        if (item.type === 'song') {
            const isDownloaded = !!downloadedSongs[item.id];
            const progress = downloadProgress[item.id];
            return (
                <View style={styles.songRow} key={item.id}>
                    <TouchableOpacity style={styles.songItemContainer} onPress={() => navigation.navigate('Player', { songIndex: SONG_LIST.findIndex(s => s.id === item.id) })}>
                        <Image source={item.artwork} style={styles.songArtwork} />
                        <View style={styles.songInfo}>
                            <Text style={styles.title}>{item.title}</Text>
                            <Text style={styles.artist}>{item.artist}</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.downloadButton} onPress={() => handleDownload(item)}>
                        {progress !== undefined && progress < 1 ? <Text style={styles.artist}>{`${Math.round(progress * 100)}%`}</Text> : isDownloaded ? <FontAwesome name="check-circle" size={24} color="#1DB954" /> : <FontAwesome name="download" size={24} color="#b3b3b3" />}
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <TouchableOpacity key={item.name} style={styles.groupItemContainer} onPress={() => navigation.navigate('GroupDetail', { groupType: item.type, groupName: item.name })}>
                <Image source={item.artwork} style={styles.groupArtwork} />
                <Text style={styles.groupTitle}>{item.name}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
                    <TextInput style={styles.searchInput} placeholder="Tìm trong thư viện..." placeholderTextColor="#888" value={searchQuery} onChangeText={setSearchQuery} />
                </View>
            </View>

            {!searchQuery && activeFilter === 'songs' && (
                <>
                    {(recommendations || []).length > 0 && (
                        <View style={styles.sectionContainer}>
                            <Text style={styles.sectionHeader}>Gợi ý cho bạn</Text>
                            <FlatList horizontal data={recommendations} renderItem={renderHorizontalItem} keyExtractor={item => item.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 10 }} />
                        </View>
                    )}
                    {(topHits || []).length > 0 && (
                        <View style={styles.sectionContainer}>
                            <Text style={styles.sectionHeader}>Bảng xếp hạng</Text>
                            <FlatList horizontal data={topHits} renderItem={renderHorizontalItem} keyExtractor={item => item.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 10 }} />
                        </View>
                    )}
                </>
            )}

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
                    {filterButtons.map(button => (
                        <TouchableOpacity key={button.key} style={[styles.filterButton, activeFilter === button.key && styles.activeFilterButton]} onPress={() => setActiveFilter(button.key)}>
                            <Text style={[styles.filterButtonText, activeFilter === button.key && styles.activeFilterButtonText]}>{button.title}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {(filteredData || []).length > 0 ? (
                <View style={{paddingBottom: 20}}>
                    {filteredData.map(item => renderVerticalItem(item))}
                </View>
            ) : (
                <View style={styles.emptyContainer}><Text style={styles.emptyText}>Không tìm thấy kết quả.</Text></View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    searchContainer: { paddingHorizontal: 15, paddingTop: 15, backgroundColor: '#121212' },
    searchInputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#282828', borderRadius: 8, paddingHorizontal: 10 },
    searchIcon: { marginRight: 10 },
    searchInput: { flex: 1, height: 45, fontSize: 16, color: '#fff' },
    sectionContainer: { marginTop: 20 },
    sectionHeader: { color: 'white', fontSize: 22, fontWeight: 'bold', marginLeft: 15, marginBottom: 15 },
    recommendationItem: { width: 140, marginRight: 15 },
    recommendationArtwork: { width: 140, height: 140, borderRadius: 8 },
    recommendationTitle: { color: 'white', fontWeight: 'bold', marginTop: 8, fontSize: 14 },
    recommendationArtist: { color: '#b3b3b3', fontSize: 12, marginTop: 2 },
    filterContainer: { paddingVertical: 15, borderTopWidth: 1, borderTopColor: '#282828', marginTop: 20 },
    filterButton: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#282828', marginRight: 10 },
    activeFilterButton: { backgroundColor: '#fff' },
    filterButtonText: { color: '#fff', fontWeight: 'bold' },
    activeFilterButtonText: { color: '#000' },
    songRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#282828' },
    songItemContainer: { flex: 1, flexDirection: 'row', paddingVertical: 10, paddingLeft: 15, alignItems: 'center' },
    songArtwork: { width: 50, height: 50, borderRadius: 4, marginRight: 15 },
    songInfo: { flex: 1 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    artist: { fontSize: 14, color: '#b3b3b3', marginTop: 2 },
    groupItemContainer: { flexDirection: 'row', paddingHorizontal: 15, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#282828' },
    groupArtwork: { width: 60, height: 60, borderRadius: 8, marginRight: 15 },
    groupTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    emptyContainer: { marginTop: 50, alignItems: 'center' },
    emptyText: { color: '#b3b3b3', fontSize: 16 },
    downloadButton: { paddingHorizontal: 20 },
});

export default MusicListScreen;