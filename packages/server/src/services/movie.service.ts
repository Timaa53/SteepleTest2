import { db } from '../db';
import { userMovies } from '../db/schema';
import { inArray } from 'drizzle-orm';

interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface TMDBResponse {
  results: TMDBMovie[];
  page: number;
  total_pages: number;
}

export const movieService = {
  // Recherche de films
  async searchMovies(query: string, page: number = 1) {
    if (!process.env.TMDB_TOKEN) throw new Error('TOKEN TMDB missing');

    // Appel API TMDB
    const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&page=${page}&language=fr-FR`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) throw new Error('TMDB error');
    const data = (await response.json()) as TMDBResponse;
    const movies = data.results || [];

    if (movies.length === 0) {
      return { results: [], totalPages: 0 };
    }

    const tmdbIds = movies.map((m) => m.id);

    const knownMovies = await db
      .select()
      .from(userMovies)
      .where(inArray(userMovies.tmdbId, tmdbIds));

    // Merge des infos
    const mergedResults = movies.map((apiMovie) => {
      const localPg = knownMovies.find((dbMovie) => dbMovie.tmdbId === apiMovie.id);

      return {
        id: apiMovie.id,
        title: apiMovie.title,
        posterPath: apiMovie.poster_path,
        releaseDate: apiMovie.release_date,
        voteAverage: apiMovie.vote_average,
        isFavorite: localPg ? localPg.isFavorite : false,
        personalNote: localPg ? localPg.noteContent : null,
      };
    });

    return {
      results: mergedResults,
      totalPages: data.total_pages,
    };
  },
};