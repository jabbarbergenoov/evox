import { Audio } from 'expo-av';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';

export default function PlayerScreen() {
  const { track } = useLocalSearchParams();
  const parsedTrack = JSON.parse(track as string);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const playSound = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: parsedTrack.preview_url || 'https://example.com/fallback.mp3' },
        { shouldPlay: true },
        (status) => {
          if (status.isLoaded) {
            setDuration(status.durationMillis || 0);
            setPosition(status.positionMillis || 0);
            setIsPlaying(status.isPlaying);
          }
        }
      );
      setSound(newSound);
      setIsPlaying(true);
    } catch (error) {
      console.error('Ошибка воспроизведения:', error);
    }
  };

  const togglePlayPause = async () => {
    if (!sound) return;

    if (isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = async (value: number) => {
    if (!sound) return;
    await sound.setPositionAsync(value);
    setPosition(value);
  };

  useEffect(() => {
    playSound();
  }, []);

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return `${minutes}:${parseInt(seconds) < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <View className="flex-1 bg-black p-5">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-8">
        <TouchableOpacity>
          <Ionicons name="chevron-down" size={30} color="white" />
        </TouchableOpacity>
        <Text className="text-white font-bold text-base">Now Playing</Text>
        <TouchableOpacity>
          <MaterialIcons name="more-vert" size={30} color="white" />
        </TouchableOpacity>
      </View>

      {/* Album Art */}
      <View className="items-center mb-10">
        <Image
          source={{ uri: parsedTrack.image }}
          className="w-80 h-80 rounded-xl shadow-lg shadow-black/50"
        />
      </View>

      {/* Track Info */}
      <View className="mb-8">
        <Text className="text-white font-bold text-2xl text-center" numberOfLines={1}>
          {parsedTrack.name}
        </Text>
        <Text className="text-gray-400 text-lg text-center" numberOfLines={1}>
          {parsedTrack.artists.join(', ')}
        </Text>
      </View>

      {/* Progress Bar */}
      <View className="mb-8">
        <Slider
          minimumValue={0}
          maximumValue={duration}
          value={position}
          onSlidingComplete={handleSeek}
          minimumTrackTintColor="#1DB954"
          maximumTrackTintColor="#535353"
          thumbTintColor="#1DB954"
        />
        <View className="flex-row justify-between mt-1">
          <Text className="text-gray-400 text-xs">{formatTime(position)}</Text>
          <Text className="text-gray-400 text-xs">{formatTime(duration)}</Text>
        </View>
      </View>

      {/* Controls */}
      <View className="flex-row justify-between items-center mb-10">
        <TouchableOpacity>
          <Ionicons name="shuffle" size={30} color="#b3b3b3" />
        </TouchableOpacity>
        
        <TouchableOpacity>
          <Ionicons name="play-skip-back" size={40} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="bg-white rounded-full w-16 h-16 items-center justify-center"
          onPress={togglePlayPause}
        >
          <Ionicons 
            name={isPlaying ? "pause" : "play"} 
            size={40} 
            color="black" 
            style={{ marginLeft: isPlaying ? 0 : 2 }}
          />
        </TouchableOpacity>
        
        <TouchableOpacity>
          <Ionicons name="play-skip-forward" size={40} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity>
          <Ionicons name="repeat" size={30} color="#b3b3b3" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View className="flex-row justify-center items-center">
        <TouchableOpacity className="flex-row items-center bg-black/30 rounded-full px-4 py-2">
          <FontAwesome name="connectdevelop" size={20} color="#1DB954" />
          <Text className="text-white text-sm font-medium ml-2">DEVICES AVAILABLE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}