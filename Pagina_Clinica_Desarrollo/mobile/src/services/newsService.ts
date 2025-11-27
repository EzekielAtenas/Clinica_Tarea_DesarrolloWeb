/**
 * Servicio de Noticias de Salud
 * 
 * Consume la API de NewsAPI para obtener noticias relacionadas con salud y medicina
 */

import axios from 'axios';
import Constants from 'expo-constants';
import { HealthNews } from '@/types';

const NEWS_API_KEY = Constants.expoConfig?.extra?.newsApiKey || '';
const NEWS_API_URL = Constants.expoConfig?.extra?.newsApiUrl || 'https://newsapi.org/v2/everything';

/**
 * Obtener noticias de salud desde NewsAPI
 */
export const getHealthNews = async (): Promise<HealthNews[]> => {
  try {
    if (!NEWS_API_KEY) {
      console.warn('⚠️  NewsAPI key not configured, returning mock data');
      return getMockHealthNews();
    }

    const response = await axios.get(NEWS_API_URL, {
      params: {
        q: 'health OR medicina OR salud',
        language: 'es',
        sortBy: 'publishedAt',
        pageSize: 10,
        apiKey: NEWS_API_KEY,
      },
    });

    return response.data.articles || [];
  } catch (error) {
    console.error('❌ Error fetching health news:', error);
    return getMockHealthNews();
  }
};

/**
 * Datos mock cuando no hay API key o hay error
 */
const getMockHealthNews = (): HealthNews[] => {
  return [
    {
      title: 'Nuevos avances en medicina preventiva',
      description: 'Investigadores desarrollan nuevas técnicas para la prevención de enfermedades crónicas.',
      url: '#',
      urlToImage: 'https://via.placeholder.com/400x200/4CAF50/ffffff?text=Salud',
      publishedAt: new Date().toISOString(),
      source: { name: 'Salud al Día' },
    },
    {
      title: 'Importancia de los chequeos médicos regulares',
      description: 'Los expertos recomiendan realizar controles médicos periódicos para mantener una buena salud.',
      url: '#',
      urlToImage: 'https://via.placeholder.com/400x200/2196F3/ffffff?text=Medicina',
      publishedAt: new Date().toISOString(),
      source: { name: 'Medicina Actual' },
    },
    {
      title: 'Consejos para una vida saludable',
      description: 'Descubre los mejores hábitos para mantener tu bienestar físico y mental.',
      url: '#',
      urlToImage: 'https://via.placeholder.com/400x200/FF9800/ffffff?text=Bienestar',
      publishedAt: new Date().toISOString(),
      source: { name: 'Vida Sana' },
    },
    {
      title: 'Innovaciones en tratamientos médicos',
      description: 'La tecnología transforma la manera en que se diagnostican y tratan las enfermedades.',
      url: '#',
      urlToImage: 'https://via.placeholder.com/400x200/9C27B0/ffffff?text=Innovaci%C3%B3n',
      publishedAt: new Date().toISOString(),
      source: { name: 'Salud Digital' },
    },
    {
      title: 'Nutrición y bienestar integral',
      description: 'La alimentación balanceada es clave para mantener un estilo de vida saludable.',
      url: '#',
      urlToImage: 'https://via.placeholder.com/400x200/4CAF50/ffffff?text=Nutrici%C3%B3n',
      publishedAt: new Date().toISOString(),
      source: { name: 'Vida Saludable' },
    },
  ];
};
