import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { HealthNews } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ExternalApiService {

  constructor(private http: HttpClient) { }

  /**
   * Obtiene noticias de salud desde NewsAPI
   * API: https://newsapi.org/
   * Nota: Requiere API key gratuita
   */
  getHealthNews(): Observable<HealthNews[]> {
    const params = {
      q: 'health OR medicina OR salud',
      language: 'es',
      sortBy: 'publishedAt',
      pageSize: '10',
      apiKey: environment.newsApiKey
    };

    return this.http.get<any>(environment.newsApiUrl, { params }).pipe(
      map(response => response.articles || []),
      catchError(error => {
        console.error('Error obteniendo noticias de salud:', error);
        return of(this.getMockHealthNews());
      })
    );
  }

  /**
   * Datos mock para cuando no hay API key configurada
   */
  private getMockHealthNews(): HealthNews[] {
    return [
      {
        title: 'Nuevos avances en medicina preventiva',
        description: 'Investigadores desarrollan nuevas técnicas para la prevención de enfermedades crónicas.',
        url: '#',
        urlToImage: 'https://via.placeholder.com/400x200?text=Salud',
        publishedAt: new Date().toISOString(),
        source: { name: 'Salud al Día' }
      },
      {
        title: 'Importancia de los chequeos médicos regulares',
        description: 'Los expertos recomiendan realizar controles médicos periódicos para mantener una buena salud.',
        url: '#',
        urlToImage: 'https://via.placeholder.com/400x200?text=Medicina',
        publishedAt: new Date().toISOString(),
        source: { name: 'Medicina Actual' }
      },
      {
        title: 'Consejos para una vida saludable',
        description: 'Descubre los mejores hábitos para mantener tu bienestar físico y mental.',
        url: '#',
        urlToImage: 'https://via.placeholder.com/400x200?text=Bienestar',
        publishedAt: new Date().toISOString(),
        source: { name: 'Vida Sana' }
      }
    ];
  }
}
