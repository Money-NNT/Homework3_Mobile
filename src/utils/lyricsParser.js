// src/utils/lyricsParser.js
export const parseLRC = (lrcContent) => {
    if (!lrcContent) return [];
    
    const lines = lrcContent.split('\n');
    const lyrics = [];

    // Biểu thức chính quy để bắt timestamp [mm:ss.xx]
    const regex = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/;

    lines.forEach(line => {
        const match = line.match(regex);
        if (match) {
            const minutes = parseInt(match[1], 10);
            const seconds = parseInt(match[2], 10);
            const milliseconds = parseInt(match[3], 10);
            const text = match[4].trim();

            // Chuyển tất cả về giây để dễ so sánh
            const time = minutes * 60 + seconds + milliseconds / 1000;

            if (text) {
                lyrics.push({ time, text });
            }
        }
    });

    return lyrics;
};