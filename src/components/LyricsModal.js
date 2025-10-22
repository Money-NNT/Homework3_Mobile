// src/components/LyricsModal.js
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, FlatList, TouchableOpacity, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { parseLRC } from '../utils/lyricsParser';
import { LinearGradient } from 'expo-linear-gradient';

const LyricsModal = ({ visible, onClose, song, positionMillis }) => {
    const [lyrics, setLyrics] = useState([]);
    const [currentLineIndex, setCurrentLineIndex] = useState(-1);
    const flatListRef = useRef(null);

    // useEffect để load lyrics
    useEffect(() => {
        const loadLyrics = async () => {
            if (song && song.lyrics) {
                try {
                    const asset = Asset.fromModule(song.lyrics);
                    await asset.downloadAsync();
                    if (!asset.localUri) { throw new Error('Không thể lấy localUri của asset.'); }
                    const lrcContent = await FileSystem.readAsStringAsync(asset.localUri);
                    const parsed = parseLRC(lrcContent);
                    setLyrics(parsed);
                } catch (e) {
                    console.error("Lỗi khi đọc file lyrics:", e);
                    setLyrics([{ time: 0, text: 'Không tìm thấy lời bài hát.' }]);
                }
            } else {
                setLyrics([{ time: 0, text: 'Không có lời bài hát cho bài này.' }]);
            }
        };
        if (visible) { loadLyrics(); }
        setCurrentLineIndex(-1);
    }, [song, visible]);

    // useEffect để đồng bộ
    useEffect(() => {
        if (!visible || lyrics.length === 0 || lyrics[0]?.text.startsWith('Không')) return;
        
        const currentTimeInSeconds = positionMillis / 1000;
        let newIndex = -1;

        for (let i = 0; i < lyrics.length; i++) {
            if (currentTimeInSeconds >= lyrics[i].time) {
                newIndex = i;
            } else {
                break;
            }
        }

        if (newIndex !== currentLineIndex) {
            setCurrentLineIndex(newIndex);
            if (newIndex >= 0 && flatListRef.current) {
                flatListRef.current.scrollToIndex({
                    index: newIndex,
                    animated: true,
                    viewPosition: 0.5,
                });
            }
        }
    }, [positionMillis, lyrics, visible]);

    const onScrollToIndexFailed = (info) => {
        console.warn('scrollToIndex failed:', info);
    };

    const renderLyricLine = ({ item, index }) => {
        const isCurrentLine = index === currentLineIndex;
        return (
            <Text 
                style={[ styles.lyricText, isCurrentLine && styles.currentLyricText ]}
            >
                {item.text}
            </Text>
        );
    };

    return (
        <Modal
            animationType="slide"
            visible={visible}
            onRequestClose={onClose}
        >
            <ImageBackground source={song?.artwork} style={styles.backgroundImage} blurRadius={20}>
                <View style={styles.overlay}>
                    <SafeAreaView style={styles.container}>
                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                            <FontAwesome name="chevron-down" size={24} color="#fff" />
                        </TouchableOpacity>
                        
                        <FlatList
                            ref={flatListRef}
                            data={lyrics}
                            renderItem={renderLyricLine}
                            keyExtractor={(item, index) => `${item.time}-${index}`}
                            contentContainerStyle={styles.listContainer}
                            showsVerticalScrollIndicator={false}
                            onScrollToIndexFailed={onScrollToIndexFailed}
                        />

                        <LinearGradient colors={['rgba(18,18,18,1)', 'transparent']} style={styles.gradientTop} />
                        <LinearGradient colors={['transparent', 'rgba(18,18,18,1)']} style={styles.gradientBottom} />
                    </SafeAreaView>
                </View>
            </ImageBackground>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backgroundImage: { flex: 1 },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)' },
    container: { flex: 1, justifyContent: 'center' },
    // CHỈNH SỬA TẠI ĐÂY
    closeButton: { 
        position: 'absolute', 
        top: 40, 
        right: 20, // Thay 'left' bằng 'right'
        zIndex: 1, 
        padding: 10 
    },
    listContainer: { paddingVertical: '50%', paddingHorizontal: 20 },
    lyricText: {
        fontSize: 20,
        color: '#aaa',
        textAlign: 'center',
        fontWeight: '500',
        marginBottom: 20,
    },
    currentLyricText: {
        color: '#fff',
        fontWeight: 'bold',
        transform: [{ scale: 1.1 }],
    },
    gradientTop: { position: 'absolute', left: 0, right: 0, top: 0, height: 100 },
    gradientBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 },
});

export default LyricsModal;