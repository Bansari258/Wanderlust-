import asyncWarp from '../asyncWarp.js'
import AppError from '../error.js';
import mongoose from 'mongoose'
import User from '../models/user.js';
import Listing from '../models/listing.js';

export const addUser = asyncWarp(async (req, res, next) => {
    const body = req.body.user || req.body;
    const { username, email, password, role, phone } = body;

    if (!username || !password) {
        req.flash('error', 'Username and password are required');
        return res.redirect('/listings');
    }

    const newUser = new User({
        username,
        email,
        role: role || 'user',
        phone: phone ? Number(phone) : undefined
    });
    try {
        const registerUser = await User.register(newUser, password);
        req.login(registerUser, (err) => {
            if (err) {
                return next(err)
            }
            // If user was originally trying to visit a protected page, redirect there first
            const savedRedirect = req.session && req.session.redirectUrl;
            if (savedRedirect) {
                delete req.session.redirectUrl;
                req.flash('success', `Welcome, ${registerUser.username}!`);
                return res.redirect(savedRedirect);
            }
            // Role-aware flash and redirect after signup
            const role = registerUser.role || 'user';
            if (role === 'host') {
                req.flash('success', `Host account created. Welcome, ${registerUser.username}!`);
                return res.redirect('/host/dashboard');
            }
            if (role === 'admin') {
                req.flash('success', `Admin account created. Welcome, ${registerUser.username}!`);
                return res.redirect('/admin/dashboard');
            }
            req.flash('success', `Account created. Welcome, ${registerUser.username}!`);
            return res.redirect('/listings');
        })

    } catch (err) {
        req.flash('error', err.message || 'Registration failed');
        return res.redirect('/listings');
    }
})

export const login = asyncWarp(async (req, res, next) => {
    // Friendly, role-aware flash and redirect. If a redirectUrl was set (trying to access a protected page), respect and clear it.
    req.flash('success', `Welcome back, ${req.user.username}!`);
    return res.redirect('/listings');
})

export const getProfile = asyncWarp(async (req, res, next) => {
    // Get profile for current user or specified user ID
    const userId = req.params.userId || req.user._id;
    
    if (!mongoose.isValidObjectId(userId)) {
        req.flash('error', 'Invalid user ID');
        return res.redirect('/listings');
    }

    const user = await User.findById(userId);
    if (!user) {
        req.flash('error', 'User not found');
        return res.redirect('/listings');
    }

    const listings = await Listing.find({ owner: userId }).populate('reviews');
    const totalReviews = listings.reduce((sum, l) => sum + (l.reviews ? l.reviews.length : 0), 0);
    const avgRating = listings.length > 0 
        ? (listings.reduce((sum, l) => sum + (l.reviews ? l.reviews.reduce((rs, r) => rs + r.rating, 0) : 0), 0) / totalReviews).toFixed(1)
        : 0;

    res.render('profile.ejs', { 
        profile: user, 
        listings, 
        totalReviews,
        avgRating,
        isOwnProfile: req.user && req.user._id.equals(userId)
    });
})