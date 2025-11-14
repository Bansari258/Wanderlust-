import asyncWarp from '../asyncWarp.js'
import AppError from '../error.js';
import mongoose from 'mongoose'
import User from '../models/user.js';

export const addUser = asyncWarp(async (req, res, next) => {
    const body = req.body.user || req.body;
    const { username, email, password } = body;

    if (!username || !password) {
        req.flash('error', 'Username and password are required');
        return res.redirect('/listings/signup');
    }

    const newUser = new User({ username, email });
    try {
        const registerUser = await User.register(newUser, password);
        req.login(registerUser, (err) => {
            if (err) {
                return next(err)
            }
            req.flash('success', 'New user created');
            return res.redirect('/listings');
        })

    } catch (err) {
        req.flash('error', err.message || 'Registration failed');
        return res.redirect('/listings/signup');
    }
})

export const login = asyncWarp(async (req, res, next) => {
    req.flash("success", "Login successfully")
    return res.redirect('/listings');
})