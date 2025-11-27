/**
 * Componente NewsCard
 * 
 * Tarjeta para mostrar una noticia de salud
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import { HealthNews } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface NewsCardProps {
  news: HealthNews;
}

const NewsCard: React.FC<NewsCardProps> = ({ news }) => {
  const handlePress = () => {
    if (news.url && news.url !== '#') {
      Linking.openURL(news.url);
    }
  };

  const formattedDate = format(new Date(news.publishedAt), 'dd MMM yyyy', { locale: es });

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.7}>
      {news.urlToImage && (
        <Image
          source={{ uri: news.urlToImage }}
          style={styles.image}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.content}>
        <Text style={styles.source}>{news.source.name}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {news.title}
        </Text>
        <Text style={styles.description} numberOfLines={3}>
          {news.description}
        </Text>
        <Text style={styles.date}>{formattedDate}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
  },
  content: {
    padding: 16,
  },
  source: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 24,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
});

export default NewsCard;
