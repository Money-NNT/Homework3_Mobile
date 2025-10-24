// src/utils/recommendation.js
import { getHistory } from './storage.js';
import { SONG_LIST } from '../constants/songs.js';
import _ from 'lodash';

// Thuật toán gợi ý
export const getRecommendations = async (numberOfSongs) => {
    const historyIds = await getHistory();
    if (historyIds.length === 0) {
        // Nếu chưa có lịch sử, gợi ý ngẫu nhiên vài bài
        return _.shuffle(SONG_LIST).slice(0, numberOfSongs);
    }

    // 1. Tìm các bài hát trong lịch sử
    const historySongs = historyIds.map(id => SONG_LIST.find(song => song.id === id)).filter(Boolean);

    // 2. Đếm số lần nghe của mỗi ca sĩ và thể loại
    const artistCount = _.countBy(historySongs, 'artist');
    const genreCount = _.countBy(historySongs, 'genre');

    // 3. Tìm ca sĩ và thể loại được nghe nhiều nhất
    const topArtist = _.maxBy(Object.keys(artistCount), artist => artistCount[artist]);
    const topGenre = _.maxBy(Object.keys(genreCount), genre => genreCount[genre]);

    // 4. Tính điểm cho TẤT CẢ các bài hát (chưa nghe)
    const recommendations = SONG_LIST
        .filter(song => !historyIds.includes(song.id)) // Chỉ lấy các bài chưa nghe
        .map(song => {
            let score = 0;
            if (song.artist === topArtist) score += 3; // Điểm cao cho cùng ca sĩ
            if (song.genre === topGenre) score += 2;   // Điểm vừa cho cùng thể loại
            if (song.album === historySongs[0]?.album) score += 1; // Điểm nhỏ cho cùng album với bài gần nhất
            
            return { ...song, score };
        })
        .filter(song => song.score > 0) // Chỉ lấy các bài có điểm
        .sort((a, b) => b.score - a.score); // Sắp xếp theo điểm từ cao đến thấp

    // 5. Trả về kết quả
    if (recommendations.length > 0) {
        return recommendations.slice(0, numberOfSongs);
    } else {
        // Nếu không có gợi ý nào tốt, trả về ngẫu nhiên các bài chưa nghe
        const unplayed = SONG_LIST.filter(song => !historyIds.includes(song.id));
        return _.shuffle(unplayed).slice(0, numberOfSongs);
    }
};