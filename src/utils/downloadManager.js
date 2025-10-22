// src/utils/downloadManager.js
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DOWNLOADED_SONGS_KEY = 'my_music_app_downloaded_songs';

export const getDownloadedSongs = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(DOWNLOADED_SONGS_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : {};
    } catch (e) { 
        console.error('Lỗi khi đọc danh sách đã tải:', e);
        return {}; 
    }
};

const saveDownloadedSongs = async (data) => {
    try {
        await AsyncStorage.setItem(DOWNLOADED_SONGS_KEY, JSON.stringify(data));
    } catch (e) {
        console.error('Lỗi khi lưu danh sách đã tải:', e);
    }
};

export const downloadSong = async (song, onProgress) => {
    const fileName = song.url.split('/').pop(); // Lấy tên file từ URL
    const localUri = `${FileSystem.documentDirectory}${fileName}`;

    console.log(`Bắt đầu tải: ${song.title} -> ${localUri}`);

    const downloadResumable = FileSystem.createDownloadResumable(
        song.url,
        localUri,
        {},
        (downloadProgress) => {
            const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
            if (onProgress) {
                onProgress(progress);
            }
        }
    );

    try {
        const { uri } = await downloadResumable.downloadAsync();
        console.log('Tải xong:', uri);
        
        const downloadedSongs = await getDownloadedSongs();
        downloadedSongs[song.id] = uri;
        await saveDownloadedSongs(downloadedSongs);
        
        return uri;
    } catch (e) {
        console.error('Lỗi khi tải:', e);
        return null;
    }
};

export const deleteDownloadedSong = async (songId) => {
    try {
        const downloadedSongs = await getDownloadedSongs();
        const localUri = downloadedSongs[songId];

        if (localUri) {
            await FileSystem.deleteAsync(localUri, { idempotent: true });
            console.log('Đã xóa file:', localUri);
            delete downloadedSongs[songId];
            await saveDownloadedSongs(downloadedSongs);
        }
    } catch (e) {
        console.error('Lỗi khi xóa file:', e);
    }
};