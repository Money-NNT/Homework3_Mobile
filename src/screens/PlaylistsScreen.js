// src/screens/PlaylistsScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPlaylists, createPlaylist } from '../utils/storage';
import { FontAwesome } from '@expo/vector-icons';

const PlaylistsScreen = ({ navigation }) => {
    const [playlists, setPlaylists] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');

    const loadPlaylists = async () => {
        const storedPlaylists = await getPlaylists();
        setPlaylists(storedPlaylists);
    };

    useFocusEffect(
        React.useCallback(() => {
            loadPlaylists();
        }, [])
    );

    const handleCreatePlaylist = async () => {
        if (newPlaylistName.trim() === '') {
            Alert.alert('Lỗi', 'Tên playlist không được để trống.');
            return;
        }
        await createPlaylist(newPlaylistName);
        setNewPlaylistName('');
        setModalVisible(false);
        loadPlaylists(); // Tải lại danh sách
    };

    const renderPlaylistItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.itemContainer} 
            onPress={() => navigation.navigate('PlaylistDetail', { playlist: item })}
        >
            <FontAwesome name="list-ul" size={24} color="#b3b3b3" style={styles.icon} />
            <Text style={styles.title}>{item.name}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.createButton} onPress={() => setModalVisible(true)}>
                <FontAwesome name="plus" size={16} color="#121212" />
                <Text style={styles.createButtonText}>Tạo Playlist Mới</Text>
            </TouchableOpacity>

            <FlatList
                data={playlists}
                renderItem={renderPlaylistItem}
                keyExtractor={item => item.id}
                ListEmptyComponent={<Text style={styles.emptyText}>Bạn chưa có playlist nào.</Text>}
            />

            {/* Modal để tạo playlist mới */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Tên Playlist Mới</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nhạc chill, Lofi..."
                            placeholderTextColor="#888"
                            value={newPlaylistName}
                            onChangeText={setNewPlaylistName}
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.button} onPress={() => setModalVisible(false)}>
                                <Text style={styles.buttonText}>Hủy</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.button, styles.buttonCreate]} onPress={handleCreatePlaylist}>
                                <Text style={styles.buttonText}>Tạo</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

// ... Styles (dán vào cuối file)
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212', padding: 10 },
    createButton: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 5, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    createButtonText: { color: '#121212', fontWeight: 'bold', fontSize: 16, marginLeft: 10 },
    itemContainer: { flexDirection: 'row', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#282828', alignItems: 'center' },
    icon: { marginRight: 15 },
    title: { color: '#fff', fontSize: 18 },
    emptyText: { color: '#b3b3b3', textAlign: 'center', marginTop: 50 },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalView: { width: '80%', backgroundColor: '#282828', borderRadius: 10, padding: 20, alignItems: 'center' },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 15 },
    input: { width: '100%', height: 40, backgroundColor: '#333', borderRadius: 5, paddingHorizontal: 10, color: '#fff', marginBottom: 20 },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
    button: { padding: 10, borderRadius: 5, width: '45%', alignItems: 'center' },
    buttonCreate: { backgroundColor: '#1DB954' },
    buttonText: { color: '#fff', fontWeight: 'bold' },
});


export default PlaylistsScreen;