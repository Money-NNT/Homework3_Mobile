// src/components/AddToPlaylistModal.js
import React from 'react';
import { View, Text, StyleSheet, Modal, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Toast from 'react-native-toast-message'; // <-- 1. IMPORT
import { addSongToPlaylist } from '../utils/storage';

const AddToPlaylistModal = ({ visible, onClose, song, playlists }) => {

    // SỬA LẠI HÀM NÀY
    const handleAddToPlaylist = async (playlist) => {
        if (!song) return;
        await addSongToPlaylist(playlist.id, song.id);

        // 2. HIỂN THỊ THÔNG BÁO
        Toast.show({
            type: 'success', // Loại thông báo: success, error, info
            text1: 'Thành công', // Dòng tiêu đề
            text2: `Đã thêm vào playlist '${playlist.name}' 👋` // Dòng nội dung
        });

        onClose();
    };

    const renderPlaylistItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.itemContainer}
            onPress={() => handleAddToPlaylist(item)} // Truyền cả object 'item' vào
        >
            <FontAwesome name="list-ul" size={24} color="#b3b3b3" style={styles.icon} />
            <Text style={styles.title}>{item.name}</Text>
        </TouchableOpacity>
    );

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visible}
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Thêm vào Playlist</Text>
                    <TouchableOpacity onPress={onClose}>
                        <FontAwesome name="close" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
                <FlatList
                    data={playlists}
                    renderItem={renderPlaylistItem}
                    keyExtractor={item => item.id}
                    ListEmptyComponent={<Text style={styles.emptyText}>Bạn chưa tạo playlist nào.</Text>}
                />
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#282828' },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    itemContainer: { flexDirection: 'row', padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#282828' },
    icon: { marginRight: 15 },
    title: { color: '#fff', fontSize: 18 },
    emptyText: { color: '#b3b3b3', textAlign: 'center', marginTop: 50 },
});

export default AddToPlaylistModal;