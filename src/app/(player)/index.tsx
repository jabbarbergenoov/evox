import { Audio } from 'expo-av';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

export default function PlayerScreen() {
    const { track } = useLocalSearchParams();
    const parsedTrack = JSON.parse(track as string);
    const [sound, setSound] = useState<Audio.Sound | null>(null);

    useEffect(() => {
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [sound]);

    const playSound = async () => {
        try {
            const { sound } = await Audio.Sound.createAsync(
                { uri: parsedTrack.preview_url || 'https://example.com/fallback.mp3' },
                { shouldPlay: true }
            );
            setSound(sound);
        } catch (error) {
            console.error('Ошибка воспроизведения:', error);
        }
    };

    useEffect(() => {
        playSound();
    }, []);

    // ... остальной код интерфейса ...
}