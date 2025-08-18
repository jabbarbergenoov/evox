import { useEffect, useState, useCallback, useRef } from "react";
import { SafeAreaView, Text, Image, ActivityIndicator, View, FlatList, TouchableOpacity } from "react-native";
import { useNavigation } from '@react-navigation/native';
import { Link } from "expo-router";

export default function HomeScreen() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const accessTokenRef = useRef(null); // Используем useRef вместо useState для токена
  const navigation = useNavigation();

  const fetchAccessToken = useCallback(async () => {
    const clientId = "68342ecddb5343e58d0a067f020005db";
    const clientSecret = "fdcebb8f9da54e1c8090b24d717dc178";

    try {
      const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=client_credentials&client_id=${clientId}&client_secret=${clientSecret}`,
      });

      const tokenData = await tokenResponse.json();
      accessTokenRef.current = tokenData.access_token; // Сохраняем токен в ref
      return tokenData.access_token;
    } catch (error) {
      console.error("Error getting token:", error);
      return null;
    }
  }, []);

  const fetchTracks = useCallback(async (currentOffset = 0) => {
    if (!accessTokenRef.current) return;

    try {
      if (currentOffset === 0) {
        setLoading(true);
        setTracks([]); // Очищаем треки при новой загрузке
      } else {
        setLoadingMore(true);
      }

      const apiResponse = await fetch(
        `https://api.spotify.com/v1/browse/new-releases?limit=20&offset=${currentOffset}`,
        {
          headers: { Authorization: `Bearer ${accessTokenRef.current}` },
        }
      );

      const result = await apiResponse.json();

      // Создаем mock-треки для демонстрации
      const newTracks = result.albums?.items.flatMap(album => {
        return Array(5).fill(0).map((_, i) => ({
          id: `${album.id}_${i}_${Date.now()}`, // Добавляем timestamp для уникальности
          name: `Track ${i + 1} from ${album.name}`,
          duration_ms: 180000 + i * 1000,
          artists: album.artists,
          album: {
            images: album.images,
            name: album.name
          }
        }));
      }) || [];

      setTracks(prev => {
        // Фильтруем дубликаты
        const existingIds = new Set(prev.map(track => track.id));
        const uniqueNewTracks = newTracks.filter(track => !existingIds.has(track.id));
        return currentOffset === 0 ? uniqueNewTracks : [...prev, ...uniqueNewTracks];
      });

      setOffset(currentOffset + 20);
      setHasMore(newTracks.length > 0);
    } catch (error) {
      console.error("Error loading tracks:", error);
      setHasMore(false);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []); // Убрана зависимость от accessToken

  const loadMoreTracks = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchTracks(offset);
    }
  }, [loadingMore, hasMore, offset, fetchTracks]);

  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      await fetchAccessToken();
      if (isMounted && accessTokenRef.current) {
        fetchTracks(0);
      }
    };

    initialize();

    return () => {
      isMounted = false; // Очистка при размонтировании
    };
  }, [fetchAccessToken, fetchTracks]);

  // ... остальной код остается таким же ...
  const renderTrackItem = ({ item, index }) => (
    <Link
    href={{
      pathname: "/(player)",
      params: {
        track: JSON.stringify({
          id: item.id,
          name: item.name,
          artists: item.artists.map(a => a.name),
          preview_url: item.preview_url,
          image: item.album.images[0]?.url,
          duration_ms: item.duration_ms,
        }),
      },
    }}
    asChild
  >
    <TouchableOpacity className="flex-row items-center px-4 py-3 active:bg-gray-800">
      <Text className="text-gray-400 w-6 text-center mr-3">{index + 1}</Text>
      <Image source={{ uri: item.album.images[0]?.url }} className="w-12 h-12 rounded mr-3" />
      <View className="flex-1 mr-3">
        <Text className="text-white font-medium" numberOfLines={1}>{item.name}</Text>
        <Text className="text-gray-400 text-sm" numberOfLines={1}>
          {item.artists.map(a => a.name).join(", ")}
        </Text>
      </View>
      <Text className="text-gray-400 text-sm">
        {msToMinutesSeconds(item.duration_ms)}
      </Text>
    </TouchableOpacity>
  </Link>
  

  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View className="py-4">
        <ActivityIndicator size="small" color="#1DB954" />
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator size="large" color="#1DB954" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <Text className="text-white mt-10 text-2xl font-bold px-4 pt-4 pb-2">New Releases</Text>

      <FlatList
        data={tracks}
        keyExtractor={(item, index) => `${item.id}_${index}`}
        renderItem={renderTrackItem}
        onEndReached={loadMoreTracks}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        contentContainerClassName="pb-16"
      />
    </SafeAreaView>
  );
}

function msToMinutesSeconds(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(0);
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}