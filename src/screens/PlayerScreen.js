// src/screens/PlayerScreen.js

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, Animated, StatusBar, ImageBackground, Modal, Share } from 'react-native';
import { SafeAreaView as SafeViewForContext } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import { FontAwesome, MaterialIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { SONG_LIST } from '../constants/songs';
import { addFavoriteSong, removeFavoriteSong, getFavoriteSongs, getPlaylists, addSongToHistory } from '../utils/storage';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import LyricsModal from '../components/LyricsModal';
import { getDownloadedSongs } from '../utils/downloadManager.js';

const { width } = Dimensions.get('window');

const RepeatModes = { OFF: 'off', ALL: 'all', ONE: 'one' };

const PlayerScreen = ({ route, navigation }) => {
  const { songIndex: initialSongIndex } = route.params;
  const [currentSongIndex, setCurrentSongIndex] = useState(initialSongIndex);
  const currentSong = SONG_LIST[currentSongIndex];
  
  const soundRef = useRef(null);
  const artworkOpacity = useRef(new Animated.Value(1)).current;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [repeatMode, setRepeatMode] = useState(RepeatModes.OFF);
  
  const [playlists, setPlaylists] = useState([]);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [lyricsModalVisible, setLyricsModalVisible] = useState(false);
  
  const [volume, setVolume] = useState(1.0);
  const [volumeModalVisible, setVolumeModalVisible] = useState(false);

  const [durationMillis, setDurationMillis] = useState(0);
  const [positionMillis, setPositionMillis] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const formatTime = (millis) => { if (!millis) return '00:00'; const totalSeconds = millis / 1000; const seconds = Math.floor(totalSeconds % 60); const minutes = Math.floor(totalSeconds / 60); return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`; };
  
  const onPlaybackStatusUpdate = (status) => { 
    if (status.isLoaded && !isSeeking) { 
      setDurationMillis(status.durationMillis || 0); 
      setPositionMillis(status.positionMillis || 0); 
      setIsPlaying(status.isPlaying); 
      if (status.didJustFinish) { 
        if (repeatMode === RepeatModes.ONE) { 
          soundRef.current.replayAsync(); 
        } else { 
          handleNext(); 
        } 
      } 
    } 
  };
  
  const playSound = async (song) => {
    const downloadedSongs = await getDownloadedSongs();
    const localUri = downloadedSongs[song.id];
    const source = localUri ? { uri: localUri } : { uri: song.url };
    console.log('Đang phát từ:', source.uri);
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync(); }
      const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: true, volume: volume }, onPlaybackStatusUpdate);
      soundRef.current = sound;
    } catch (error) { console.error(`Lỗi khi load hoặc phát nhạc từ ${source.uri}:`, error); }
  };
  
  const handleVolumeChange = async (value) => {
    setVolume(value);
    if (soundRef.current) {
        await soundRef.current.setVolumeAsync(value);
    }
  };

  const handleShare = async () => {
    if (!currentSong) return;
    try {
      const result = await Share.share({
        message: `Nghe thử bài hát tuyệt vời này nhé: ${currentSong.title} - ${currentSong.artist}!`,
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) { console.log(`Đã chia sẻ qua: ${result.activityType}`); } else { console.log('Đã chia sẻ!'); }
      } else if (result.action === Share.dismissedAction) { console.log('Đã hủy chia sẻ.'); }
    } catch (error) { alert(error.message); }
  };

  const getRandomIndex = () => {
    if (SONG_LIST.length <= 1) return 0;
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * SONG_LIST.length);
    } while (randomIndex === currentSongIndex);
    return randomIndex;
  };

  const fadeOutArtwork = (callback) => { Animated.timing(artworkOpacity, { toValue: 0, duration: 200, useNativeDriver: true, }).start(() => { if (callback) callback(); }); };
  const fadeInArtwork = () => { Animated.timing(artworkOpacity, { toValue: 1, duration: 200, useNativeDriver: true, }).start(); };
  
  const changeSong = (newIndex) => {
    fadeOutArtwork(() => {
        setCurrentSongIndex(newIndex);
    });
  };

  const handleNext = () => { 
    if (shuffleMode) { 
      changeSong(getRandomIndex()); 
    } else { 
      changeSong((currentSongIndex + 1) % SONG_LIST.length); 
    } 
  };
  
  const handlePrevious = () => { 
    if (positionMillis > 3000) { 
      soundRef.current.replayAsync(); 
    } else { 
      if (shuffleMode) { 
        changeSong(getRandomIndex()); 
      } else { 
        changeSong((currentSongIndex - 1 + SONG_LIST.length) % SONG_LIST.length); 
      } 
    } 
  };

  const onSeek = async (value) => { if (soundRef.current) { await soundRef.current.setPositionAsync(value); setPositionMillis(value); setIsSeeking(false); } };
  
  useEffect(() => { 
    const setupSong = async () => {
        const favorites = await getFavoriteSongs();
        setIsFavorite(favorites.includes(currentSong.id));
        playSound(currentSong);
        navigation.setOptions({ title: currentSong.title });
        fadeInArtwork();
        if (currentSong) {
            addSongToHistory(currentSong.id);
        }
    };
    setupSong();

    return () => { 
      if (soundRef.current) { 
        soundRef.current.unloadAsync(); 
      } 
    }; 
  }, [currentSongIndex]);

  const handlePlayPause = async () => { if (!soundRef.current) return; if (isPlaying) { await soundRef.current.pauseAsync(); } else { await soundRef.current.playAsync(); } setIsPlaying(!isPlaying); };
  const handleToggleFavorite = async () => { if (isFavorite) { await removeFavoriteSong(currentSong.id); setIsFavorite(false); } else { await addFavoriteSong(currentSong.id); setIsFavorite(true); } };
  const handleToggleShuffle = () => { setShuffleMode(!shuffleMode); };
  const handleToggleRepeat = () => { if (repeatMode === RepeatModes.OFF) setRepeatMode(RepeatModes.ALL); else if (repeatMode === RepeatModes.ALL) setRepeatMode(RepeatModes.ONE); else setRepeatMode(RepeatModes.OFF); };
  const getRepeatIconName = () => { if (repeatMode === RepeatModes.ONE) return 'repeat-one'; return 'repeat'; };
  const handleOpenAddToPlaylistModal = async () => { const userPlaylists = await getPlaylists(); setPlaylists(userPlaylists); setPlaylistModalVisible(true); };

  return (
    <ImageBackground
      source={currentSong.artwork}
      style={styles.backgroundImage}
      blurRadius={30}
    >
      <View style={styles.overlay}>
        <StatusBar barStyle="light-content" />
        <SafeViewForContext style={styles.safeArea} edges={['top', 'bottom']}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.handleBarContainer}>
            <View style={styles.handleBar} />
          </TouchableOpacity>
            
          <View style={styles.contentContainer}>
            <Animated.Image 
              source={currentSong.artwork} 
              style={[styles.artwork, { opacity: artworkOpacity }]}
            />
            
            <View style={styles.infoContainer}>
              <Text style={styles.title}>{currentSong.title}</Text>
              <Text style={styles.artist}>{currentSong.artist}</Text>
            </View>

            <View style={styles.actionsContainer}>
                <TouchableOpacity onPress={() => setLyricsModalVisible(true)}>
                    <MaterialIcons name="mic-none" size={28} color="rgba(255, 255, 255, 0.7)" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleOpenAddToPlaylistModal}>
                    <MaterialIcons name="playlist-add" size={30} color="rgba(255, 255, 255, 0.7)" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setVolumeModalVisible(true)}>
                    <MaterialIcons name="volume-up" size={28} color="rgba(255, 255, 255, 0.7)" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleShare}>
                    <MaterialIcons name="share" size={26} color="rgba(255, 255, 255, 0.7)" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleToggleFavorite}>
                    <FontAwesome 
                        name={isFavorite ? 'heart' : 'heart-o'} 
                        size={24} 
                        color={isFavorite ? '#1DB954' : 'rgba(255, 255, 255, 0.7)'} 
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.progressContainer}>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={durationMillis}
                value={positionMillis}
                minimumTrackTintColor="#FFFFFF"
                maximumTrackTintColor="rgba(255, 255, 255, 0.5)"
                thumbTintColor="#FFFFFF"
                onSlidingStart={() => setIsSeeking(true)}
                onSlidingComplete={onSeek}
              />
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>{formatTime(positionMillis)}</Text>
                <Text style={styles.timeText}>{formatTime(durationMillis)}</Text>
              </View>
            </View>
            
            <View style={styles.controls}>
              <TouchableOpacity onPress={handleToggleShuffle} style={styles.secondaryControlButton}>
                <MaterialIcons name="shuffle" size={24} color={shuffleMode ? '#1DB954' : 'rgba(255, 255, 255, 0.7)'} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handlePrevious} style={styles.controlButton}>
                <FontAwesome name="step-backward" size={35} color="white" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handlePlayPause} style={styles.playPauseButton}>
                <FontAwesome name={isPlaying ? 'pause-circle' : 'play-circle'} size={75} color="white" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleNext} style={styles.controlButton}>
                <FontAwesome name="step-forward" size={35} color="white" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleToggleRepeat} style={styles.secondaryControlButton}>
                <MaterialIcons name={getRepeatIconName()} size={24} color={repeatMode !== RepeatModes.OFF ? '#1DB954' : 'rgba(255, 255, 255, 0.7)'} />
              </TouchableOpacity>
            </View>
          </View>
            
          <AddToPlaylistModal visible={playlistModalVisible} onClose={() => setPlaylistModalVisible(false)} song={currentSong} playlists={playlists} />
          <LyricsModal visible={lyricsModalVisible} onClose={() => setLyricsModalVisible(false)} song={currentSong} positionMillis={positionMillis} />
          
          <Modal
            animationType="fade"
            transparent={true}
            visible={volumeModalVisible}
            onRequestClose={() => setVolumeModalVisible(false)}
          >
            <TouchableOpacity style={styles.volumeModalBackdrop} onPress={() => setVolumeModalVisible(false)} activeOpacity={1}>
                <View style={styles.volumeModalContainer}>
                    <View style={styles.volumeSliderContainer}>
                        <MaterialIcons name="volume-down" size={24} color="#fff" />
                        <Slider
                            style={styles.volumeSlider}
                            minimumValue={0}
                            maximumValue={1}
                            value={volume}
                            minimumTrackTintColor="#FFFFFF"
                            maximumTrackTintColor="rgba(255, 255, 255, 0.5)"
                            thumbTintColor="#FFFFFF"
                            onValueChange={handleVolumeChange}
                        />
                        <MaterialIcons name="volume-up" size={24} color="#fff" />
                    </View>
                </View>
            </TouchableOpacity>
          </Modal>

        </SafeViewForContext>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, backgroundColor: '#121212' },
  overlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.6)', alignItems: 'center' },
  safeArea: { flex: 1, width: '100%', alignItems: 'center' },
  handleBarContainer: { width: '100%', alignItems: 'center', paddingTop: 10, paddingBottom: 5 },
  handleBar: { width: 40, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255, 255, 255, 0.5)' },
  contentContainer: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 20 },
  artwork: { width: width * 0.85, height: width * 0.85, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 16 },
  infoContainer: { width: '100%', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
  artist: { fontSize: 18, color: 'rgba(255, 255, 255, 0.7)', marginTop: 5 },
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', width: '100%' },
  progressContainer: { width: '90%' },
  slider: { width: '100%', height: 40 },
  timeContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  timeText: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 12 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '90%' },
  playPauseButton: { justifyContent: 'center', alignItems: 'center' },
  controlButton: { justifyContent: 'center', alignItems: 'center' },
  secondaryControlButton: { justifyContent: 'center', alignItems: 'center', width: 40 },
  volumeModalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  volumeModalContainer: { backgroundColor: '#282828', paddingVertical: 30, paddingHorizontal: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  volumeSliderContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  volumeSlider: { flex: 1, marginHorizontal: 10 },
});

export default PlayerScreen;