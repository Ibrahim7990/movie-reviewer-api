import express from 'express'
import auth_middleware from '../middleware/auth.js'
import Movie from '../models/movies.js'


const movieRouter = express.Router()

movieRouter.post('/', auth_middleware, async (req, res) => {
    try {

        const userId = req.user.id;
        // Logic to add a movie for the user with userId
        const { title, director, genre, year, } = req.body;
        // Here you would typically save the movie to the database, associating it with the userId
        const movie = new Movie({
            title,
            director,
            genre,
            year,
            user: userId
        });
        await movie.save();
        res.status(201).json({ message: 'Movie added successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
})

movieRouter.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const movies = await Movie.find().skip(skip).limit(limit).sort({ createdAt: -1 });
        const totalMovies = await Movie.countDocuments();

        res.status(200).json({
            page,
            limit,
            totalMovies,
            totalPages: Math.ceil(totalMovies / limit),
            data: movies
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
})

movieRouter.put('/:id', auth_middleware, async (req, res) => {
    try {
        const movieId = req.params.id;
        //find the moivie
        const movie = await Movie.findById(movieId);

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found.' });
        }

        // Check if the user is the owner of the movie
        if (movie.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized.' });
        }
        // update the movie
        const { title, director, genre, year } = req.body;
        movie.title = title || movie.title;
        movie.director = director || movie.director;
        movie.genre = genre || movie.genre;
        movie.year = year || movie.year;
        await movie.save();
        res.status(200).json({ message: 'Movie updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });

    }
})

movieRouter.delete('/:id', auth_middleware, async (req, res) => {
    try {
        const movieId = req.params.id;
        //find the moivie
        const movie = await Movie.findById(movieId);

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found.' });
        }
        //check
        if (movie.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized.' });
        }
        //delete the movie
        await Movie.findByIdAndDelete(movieId);
        res.status(200).json({ message: 'Movie deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
});

export default movieRouter;