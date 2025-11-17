import Listing from "./models/listing.js";
import Review from "./models/review.js";

export const isLoggedIn = (req, res, next) => {
	if (!req.isAuthenticated()) {
		req.session.redirectUrl = req.originalUrl;
		req.flash("error", "You must be logged in to create listing!");
		return res.redirect('/listings/login');
	}
	next();
}
export const redirectUrl = (req, res, next) => {
	if (req.session.redirectUrl) {
		res.locals.redirectUrl = req.session.redirectUrl
	}
	next()
}
export const isHost = (req, res, next) => {
	if (!req.isAuthenticated() || (req.user.role !== 'host' && req.user.role !== 'admin')) {
		req.flash("error", "You must be a host to access this page!");
		return res.redirect('/listings');
	}
	next();
}

export const isAdmin = (req, res, next) => {
	if (!req.isAuthenticated() || req.user.role !== 'admin') {
		req.flash("error", "You must be an admin to access this page!");
		return res.redirect('/listings');
	}
	next();
}


export const isOwner = async (req, res, next) => {
	let { id } = req.params;
	let listing = await Listing.findById(id);
	if (!listing.owner._id.equals(res.locals.curUser._id)) {
		req.flash("error", "You don't have  permission to access this ")
		return res.redirect(`/listings/${id}`)
	}
	next()
}

export const isReviewOwner = async (req, res, next) => {
	let { id, reviewId } = req.params;
	let review = await Review.findById(reviewId);
	if (!review.author._id.equals(res.locals.curUser._id)) {
		req.flash("error", "You don't have  permission to delete this review ")
		return res.redirect(`/listings/${id}`)
	}
	next()
}

