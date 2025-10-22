// src/screens/GroupListScreen.js
import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Text, Image } from 'react-native';
import { SONG_LIST } from '../constants/songs';
import _ from 'lodash';

const GroupListScreen = ({ route, navigation }) => {
    const { groupType } = route.params;

    useEffect(() => {
        let title = '';
        if (groupType === 'album') title = 'Albums';
        else if (groupType === 'artist') title = 'Ca sĩ';
        else if (groupType === 'genre') title = 'Thể loại';
        navigation.setOptions({ title });
    }, [groupType, navigation]);

    const groupedData = useMemo(() => {
        const groups = _.groupBy(SONG_LIST, groupType);
        return Object.keys(groups).map(name => ({
            name,
            artwork: groups[name][0].artwork,
        })).sort((a, b) => a.name.localeCompare(b.name)); // Sắp xếp theo alphabet
    }, [groupType]);

    const renderItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.itemContainer}
            onPress={() => navigation.navigate('GroupDetail', { groupType, groupName: item.name })}
        >
            <Image source={item.artwork} style={styles.artwork} />
            <Text style={styles.title}>{item.name}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={groupedData}
                renderItem={renderItem}
                keyExtractor={item => item.name}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    itemContainer: { flexDirection: 'row', padding: 15, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#282828' },
    artwork: { width: 60, height: 60, borderRadius: 4, marginRight: 15 },
    title: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default GroupListScreen;