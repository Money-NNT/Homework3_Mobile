// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'my_music_app_favorites';
const PLAYLISTS_KEY = 'my_music_app_playlists';

// =======================================================
// ================= FAVORITES FUNCTIONS =================
// =======================================================

// Hàm lấy danh sách ID bài hát yêu thích
export const getFavoriteSongs = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Lỗi khi đọc danh sách yêu thích:', e);
        return [];
    }
};

// Hàm lưu danh sách ID bài hát yêu thích (hàm nội bộ)
const saveFavoriteSongs = async (songIds) => {
    try {
        const jsonValue = JSON.stringify(songIds);
        await AsyncStorage.setItem(FAVORITES_KEY, jsonValue);
    } catch (e) {
        console.error('Lỗi khi lưu danh sách yêu thích:', e);
    }
};

// Hàm thêm một bài hát vào danh sách yêu thích
export const addFavoriteSong = async (songId) => {
    const favorites = await getFavoriteSongs();
    if (!favorites.includes(songId)) {
        const newFavorites = [...favorites, songId];
        await saveFavoriteSongs(newFavorites);
    }
};

// Hàm xóa một bài hát khỏi danh sách yêu thích
export const removeFavoriteSong = async (songId) => {
    const favorites = await getFavoriteSongs();
    const newFavorites = favorites.filter(id => id !== songId);
    await saveFavoriteSongs(newFavorites);
};


// =======================================================
// ================= PLAYLISTS FUNCTIONS =================
// =======================================================

/**
 * Cấu trúc dữ liệu cho playlists sẽ được lưu trong AsyncStorage:
 * [
 *   { id: '167...', name: 'Nhạc Chill', songIds: ['1', '3'] },
 *   { id: '168...', name: 'Tập Gym', songIds: ['2', '5'] }
 * ]
 */

// Hàm lấy tất cả playlists
export const getPlaylists = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(PLAYLISTS_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Lỗi khi đọc playlists:', e);
        return [];
    }
};

// Hàm lưu lại toàn bộ danh sách playlists (hàm nội bộ)
const savePlaylists = async (playlists) => {
    try {
        const jsonValue = JSON.stringify(playlists);
        await AsyncStorage.setItem(PLAYLISTS_KEY, jsonValue);
    } catch (e) {
        console.error('Lỗi khi lưu playlists:', e);
    }
};

// Hàm tạo một playlist mới
export const createPlaylist = async (name) => {
    const playlists = await getPlaylists();
    const newPlaylist = {
        id: Date.now().toString(), // Dùng timestamp làm ID duy nhất, đơn giản và hiệu quả
        name: name,
        songIds: [],
    };
    const updatedPlaylists = [...playlists, newPlaylist];
    await savePlaylists(updatedPlaylists);
    return newPlaylist;
};

// Hàm thêm một bài hát vào một playlist cụ thể
export const addSongToPlaylist = async (playlistId, songId) => {
    const playlists = await getPlaylists();
    const updatedPlaylists = playlists.map(playlist => {
        if (playlist.id === playlistId) {
            // Tránh thêm bài hát trùng lặp vào playlist
            if (!playlist.songIds.includes(songId)) {
                return { ...playlist, songIds: [...playlist.songIds, songId] };
            }
        }
        return playlist;
    });
    await savePlaylists(updatedPlaylists);
};

// Hàm xóa một bài hát khỏi một playlist cụ thể
export const removeSongFromPlaylist = async (playlistId, songId) => {
    const playlists = await getPlaylists();
    const updatedPlaylists = playlists.map(playlist => {
        if (playlist.id === playlistId) {
            const newSongIds = playlist.songIds.filter(id => id !== songId);
            return { ...playlist, songIds: newSongIds };
        }
        return playlist;
    });
    await savePlaylists(updatedPlaylists);
};

// Hàm xóa toàn bộ một playlist
export const deletePlaylist = async (playlistId) => {
    const playlists = await getPlaylists();
    const updatedPlaylists = playlists.filter(playlist => playlist.id !== playlistId);
    await savePlaylists(updatedPlaylists);
};
// =======================================================
const HISTORY_KEY = 'my_music_app_history';

// Lấy lịch sử nghe (mảng các ID bài hát)
export const getHistory = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(HISTORY_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) { return []; }
};

// Thêm một bài hát vào lịch sử
export const addSongToHistory = async (songId) => {
    try {
        let history = await getHistory();
        // Xóa bài hát nếu đã có để đưa nó lên đầu
        history = history.filter(id => id !== songId);
        // Thêm bài hát mới vào đầu danh sách
        history.unshift(songId);
        // Giới hạn lịch sử, ví dụ 50 bài gần nhất
        if (history.length > 50) {
            history.pop();
        }
        await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
        console.error("Lỗi khi lưu lịch sử:", e);
    }
};