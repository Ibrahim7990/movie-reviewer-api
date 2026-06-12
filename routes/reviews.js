import express from 'express';
import Review from '../models/reviews.js';
import Movie from '../models/movies.js';
import auth_middleware from '../middleware/auth.js';

const reviewRouter = express.Router();

reviewRouter.post('/:movieId/reviews', auth_middleware, async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const movieId = req.params.movieId;

        //checking if the movie exists is handled in the movies route, so we can assume it exists here
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).json({ error: 'Movie not found' });
        }
        const existingReview = await Review.findOne({ movie: movieId, user: req.user.id });
        if (existingReview) {
            return res.status(400).json({ error: 'You have already reviewed this movie' });
        }


        const newReview = new Review({
            movie: movieId,
            user: req.user.id,
            rating,
            comment
        });

        const savedReview = await newReview.save();
        res.status(201).json(savedReview);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add review' });
    }
});


reviewRouter.delete('/:movieId/reviews/:reviewId', auth_middleware, async (req, res) => {
    try {
        const { movieId, reviewId } = req.params;
        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }
        if (review.user.toString() !== req.user.id.toString()) {
            return res.status(403).json({ error: 'You can only delete your own reviews' });
        }
        await Review.findByIdAndDelete(reviewId);
        res.status(200).json({ message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete review' });
    };
});

export default reviewRouter