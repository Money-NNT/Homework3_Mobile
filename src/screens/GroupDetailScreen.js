// src/screens/GroupDetailScreen.js
import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text, Image } from 'react-native';
import { SONG_LIST } from '../constants/songs';

const GroupDetailScreen = ({ route, navigation }) => {
    const { groupType, groupName } = route.params;

    useEffect(() => {
        navigation.setOptions({ title: groupName });
    }, [groupName, navigation]);

    const songsInGroup = useMemo(() => {
        return SONG_LIST.filter(song => song[groupType] === groupName);
    }, [groupType, groupName]);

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
                data={songsInGroup}
                renderItem={renderSongItem}
                keyExtractor={item => item.id}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    songItemContainer: { flexDirection: 'row', padding: 15, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#282828' },
    artwork: { width: 50, height: 50, borderRadius: 5, marginRight: 15 },
    songInfo: { flex: 1 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    artist: { fontSize: 14, color: '#b3b3b3' },
});

export default GroupDetailScreen;