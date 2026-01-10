import { getGenreNames } from '../utils/genres';
import { TMDBResponse, TMDBMovieDetail, MovieInput } from '../interfaces/types.interface';
import { movieRepository } from '../repositories/movie.repository';

const extractMovieData = (movie: MovieInput) => ({
  tmdbId: movie.tmdbId,
  title: movie.title,
  posterPath: movie.posterPath,
  releaseDate: movie.releaseDate,
  voteAverage: movie.voteAverage,
  genres: movie.genres,
});

export const movieService = {
  // Recherche de films
  async searchMovies(query: string, page: number = 1, year?: number) {
    if (!process.env.TMDB_TOKEN) throw new Error('TOKEN TMDB missing');

    // Appel API TMDB
    const url = new URL('https://api.themoviedb.org/3/search/movie');

    url.searchParams.append('query', query);
    url.searchParams.append('page', page.toString());
    url.searchParams.append('language', 'fr-FR');
    if (year) {
      url.searchParams.append('year', year.toString());
    }
    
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

    const knownMovies = await movieRepository.findManyByIds(tmdbIds);

    // Merge des infos
    const mergedResults = movies.map((apiMovie) => {
      const localPg = knownMovies.find((dbMovie) => dbMovie.tmdbId === apiMovie.id);

      return {
        id: apiMovie.id,
        title: apiMovie.title,
        posterPath: apiMovie.poster_path,
        releaseDate: apiMovie.release_date,
        voteAverage: apiMovie.vote_average,
        genres: getGenreNames(apiMovie.genre_ids || []),
        isFavorite: localPg ? localPg.isFavorite : false,
        personalNote: localPg ? localPg.noteContent : null,
      };
    });

    return {
      results: mergedResults,
      totalPages: data.total_pages,
    };
  },

  // Détail film par ID
  async getMovieById(tmdbId: number) {
    if (!process.env.TMDB_TOKEN) throw new Error('TOKEN TMDB missing');

    const url = `https://api.themoviedb.org/3/movie/${tmdbId}?language=fr-FR`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
    });
    
    const apiMovie = (await response.json()) as TMDBMovieDetail;

    const localPg = await movieRepository.findOneById(tmdbId);

    return {
      id: apiMovie.id,
      title: apiMovie.title,
      posterPath: apiMovie.poster_path,
      releaseDate: apiMovie.release_date,
      voteAverage: apiMovie.vote_average,
      overview: apiMovie.overview,
      genres: apiMovie.genres ? apiMovie.genres.map((g) => g.name) : [],
      isFavorite: localPg ? localPg.isFavorite : false,
      personalNote: localPg ? localPg.noteContent : null,
    };
  },

  async getFavorites(page: number) {
      const limit = 20;
      const offset = (page - 1) * limit;

      // Requete favoris + totalCount
      const [favorites, totalCount] = await Promise.all([
        movieRepository.findFavorites(limit, offset),
        movieRepository.countFavorites()
      ]);

      // PersonalNote = noteContent
      const formattedFavorites = favorites.map((fav) => ({
        ...fav,
        personalNote: fav.noteContent,
      }));

      return {
        results: formattedFavorites,
        totalPages: Math.ceil(totalCount / limit)
      };
  },

  async setFavorite(movie: MovieInput, isFavorite: boolean) {
    const moviePG = await movieRepository.findOneById(movie.tmdbId);

    await movieRepository.upsert({
      ...extractMovieData(movie),
      isFavorite: isFavorite,
      noteContent: moviePG?.noteContent || null,
    });

    // Supp ligne DB Postgres 
    if (!isFavorite) {
      await movieRepository.deleteRow(movie.tmdbId);
    }
    return { success: true };
  },

  async updatePersonalNote(movie: MovieInput, noteContent: string) {
    const moviePG = await movieRepository.findOneById(movie.tmdbId);

    await movieRepository.upsert({
      ...extractMovieData(movie),
      noteContent: noteContent,
      isFavorite: moviePG?.isFavorite || false,
    });

    // Supp ligne DB Postgres
    if (noteContent === '') {
      await movieRepository.deleteRow(movie.tmdbId);
    }
    return { success: true };
  },
};