import Booking from "../models/booking.js";
import Listing from "../models/listing.js";

export const createBooking = async (req, res) => {
    try {
        const { listingId } = req.params;
        const { checkIn, checkOut, guests } = req.body;
        
        const listing = await Listing.findById(listingId).populate('owner');
        if (!listing) {
            req.flash('error', 'Listing not found');
            return res.redirect('/listings');
        }
        
        if (listing.owner._id.equals(req.user._id)) {
            req.flash('error', 'You cannot book your own listing');
            return res.redirect(`/listings/${listingId}`);
        }
        
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        
        if (checkOutDate <= checkInDate) {
            req.flash('error', 'Check-out date must be after check-in date');
            return res.redirect(`/listings/${listingId}`);
        }
        
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        
        if (nights <= 0) {
            req.flash('error', 'Invalid booking duration');
            return res.redirect(`/listings/${listingId}`);
        }
        
        if (guests < 1) {
            req.flash('error', 'Number of guests must be at least 1');
            return res.redirect(`/listings/${listingId}`);
        }
        
        const totalPrice = nights * listing.price;
        
        const booking = new Booking({
            listing: listingId,
            user: req.user._id,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests: guests,
            totalPrice: totalPrice
        });
        
        await booking.save();
        req.flash('success', 'Booking created successfully! Waiting for confirmation.');
        res.redirect('/user/bookings');
    } catch (error) {
        req.flash('error', 'Error creating booking');
        res.redirect(`/listings/${req.params.listingId}`);
    }
};

export const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('listing')
            .sort({ createdAt: -1 });
        
        res.render('users/bookings.ejs', { bookings });
    } catch (error) {
        req.flash('error', 'Error loading bookings');
        res.redirect('/listings');
    }
};

export const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findById(id);
        
        if (!booking || !booking.user.equals(req.user._id)) {
            req.flash('error', 'Unauthorized');
            return res.redirect('/user/bookings');
        }
        
        if (booking.status === 'confirmed' || booking.status === 'completed') {
            req.flash('error', 'Cannot cancel confirmed or completed bookings');
            return res.redirect('/user/bookings');
        }
        
        booking.status = 'cancelled';
        await booking.save();
        
        req.flash('success', 'Booking cancelled');
        res.redirect('/user/bookings');
    } catch (error) {
        req.flash('error', 'Error cancelling booking');
        res.redirect('/user/bookings');
    }
};
