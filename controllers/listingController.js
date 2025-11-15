import asyncWarp from '../asyncWarp.js'
import AppError from '../error.js';
import Listing from '../models/listing.js'
import mongoose from 'mongoose'
import Review from '../models/review.js';
import Wishlist from '../models/wishlist.js'

/* -------------------------------------------------------------------------- */
/*                              listing functions                             */
/* -------------------------------------------------------------------------- */
export const addListing = asyncWarp(async (req, res, next) => {
      console.log("=== DEBUG ===");
    console.log("req.body:", req.body);
    console.log("req.file:", req.file);
    const listingData = req.body.listing || req.body;
    
    if (req.file) {
        listingData.image = {
            url: req.file.secure_url,
            filename: req.file.public_id
        };
    }
    const newListing = new Listing(listingData);
    newListing.owner = req.user._id;
    
    await newListing.save();

    console.log("Listing saved:", newListing._id);

    req.flash("success", "New listing created");
    return res.redirect('/listings');
})

export const getAllListing = asyncWarp(async (req, res) => {
    // Home page - show featured listings only (limit to first 8)
    const listings = await Listing.find().populate('reviews').limit(8);
    res.render('home.ejs', { listings });
})

export const getExploreListing = asyncWarp(async (req, res) => {
    // Explore page - show all listings with optional filters
    const { location, category } = req.query;
    let filter = {};
    
    if (location) {
        filter.location = { $regex: location, $options: 'i' };
    }
    if (category && category !== 'all') {
        filter.category = category;
    }
    
    const listings = await Listing.find(filter).populate('owner').populate('reviews');
    res.render('explore.ejs', { listings });
})

export const getListing = asyncWarp(async (req, res, next) => {
    let { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return next(new AppError(400, 'Invalid listing id'));
    }
    const listing = await Listing.findById(id).populate({
        path: 'reviews',
        populate: { path: 'author' }
    }).populate("owner")
    if (!listing) {
        req.flash("error", "Listing not found!")
        res.redirect('/listings');
        return;
    }
    res.render('show.ejs', { listing })
})


export const getEdit = asyncWarp(async (req, res, next) => {
    let { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return next(new AppError(400, 'Invalid listing id'));
    }
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found!")
        res.redirect('/listings');
    }
    res.render('edit.ejs', { listing })
})


export const editListing = asyncWarp(async (req, res, next) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return next(new AppError(400, 'Invalid listing id'));
    }
    const updated = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true, runValidators: true });
    if (req.file) {
        updated.image = {
            url: req.file.secure_url,
            filename: req.file.public_id
        };
    }
    if (!updated) {
        req.flash("error", "Listing not found!")
        return res.redirect('/listings');
    }
    await updated.save();
    req.flash("success", "Listing updated!")
    res.redirect(`${id}`);
})


export const deleteListing = asyncWarp(async (req, res, next) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return next(new AppError(400, 'Invalid listing id'));
    }
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted!")

    res.redirect('/listings');
})

/* -------------------------------------------------------------------------- */
/*                              Review functions                              */
/* -------------------------------------------------------------------------- */

export const createReview = asyncWarp(async (req, res, next) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    listing.reviews.push(newReview);
    newReview.author = req.user._id;
    await newReview.save();
    await listing.save();
    req.flash("success", "New Review Created!");
    res.redirect(`/listings/${listing._id}`);
})

export const deleteReview = asyncWarp(async (req, res, next) => {
    let { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review Deleted!");
    res.redirect(`/listings/${id}`);
})

/* -------------------------------------------------------------------------- */
/*                             wishlist functions                             */
/* -------------------------------------------------------------------------- */

export const toggleWishlist = asyncWarp(async (req, res, next) => {
    const listingId = req.params.listingId || req.params.id;
    const userId = req.user && req.user._id;

    if (!userId) {
        req.flash('error', 'You must be logged in to manage wishlist');
        return res.redirect('/listings/login');
    }

    if (!mongoose.isValidObjectId(listingId)) {
        req.flash('error', 'Invalid listing id');
        return res.redirect('/listings');
    }

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
        wishlist = new Wishlist({ user: userId, listings: [listingId] });
        await wishlist.save();
        req.flash('success', 'Added to wishlist');
        return res.redirect(`/listings/${listingId}`);
    }

    wishlist.listings = wishlist.listings.filter(id => id != null);
    const foundIndex = wishlist.listings.findIndex((id) => id.toString() === listingId.toString());
    if (foundIndex !== -1) {
        wishlist.listings.splice(foundIndex, 1);
        await wishlist.save();
        req.flash('success', 'Removed from wishlist');
        return res.redirect(`/listings/${listingId}`);
    } else {
        wishlist.listings.push(listingId);
        await wishlist.save();
        req.flash('success', 'Added to wishlist');
        return res.redirect(`/listings/${listingId}`);
    }
})

export const getWishlist = asyncWarp(async (req, res, next) => {
    const userId = req.user && req.user._id;
    if (!userId) {
        req.flash('error', 'Please login to view your wishlist');
        return res.redirect('/login');
    }

    let wishlist = await Wishlist.findOne({ user: userId }).populate({
        path: 'listings' });

    if (!wishlist) {
        wishlist = new Wishlist({ user: userId, listings: [] });
    }

    res.render('users/wishlist.ejs', { wishlist });
})
