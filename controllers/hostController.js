import Listing from "../models/listing.js";
import Booking from "../models/booking.js";

export const getHostDashboard = async (req, res) => {
    try {
        const hostListings = await Listing.find({ owner: req.user._id }).populate('reviews');
        const bookings = await Booking.find()
            .populate({
                path: 'listing',
                match: { owner: req.user._id }
            })
            .populate('user')
            .sort({ createdAt: -1 });
        
        const validBookings = bookings.filter(booking => booking.listing);
        
        res.render('host/dashboard.ejs', {
            listings: hostListings,
            bookings: validBookings
        });
    } catch (error) {
        req.flash('error', 'Error loading dashboard');
        res.redirect('/listings');
    }
};

export const getHostListings = async (req, res) => {
    try {
        const hostListings = await Listing.find({ owner: req.user._id });
        res.render('host/myListings.ejs', {
            listings: hostListings
        });
    } catch (error) {
        req.flash('error', 'Error loading listings');
        res.redirect('/host/dashboard');
    }
};

export const getHostBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate({
                path: 'listing',
                match: { owner: req.user._id }
            })
            .populate('user')
            .sort({ createdAt: -1 });
        
        const validBookings = bookings.filter(booking => booking.listing);
        
        res.render('host/bookings.ejs', {
            bookings: validBookings
        });
    } catch (error) {
        req.flash('error', 'Error loading bookings');
        res.redirect('/host/dashboard');
    }
};

export const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const booking = await Booking.findById(id).populate('listing');
        if (!booking || !booking.listing.owner.equals(req.user._id)) {
            req.flash('error', 'Unauthorized');
            return res.redirect('/host/bookings');
        }
        
        booking.status = status;
        await booking.save();
        
        req.flash('success', 'Booking status updated');
        res.redirect('/host/bookings');
    } catch (error) {
        req.flash('error', 'Error updating booking');
        res.redirect('/host/bookings');
    }
};
