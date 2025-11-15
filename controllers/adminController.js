import User from "../models/user.js";
import Listing from "../models/listing.js";
import Booking from "../models/booking.js";

export const getAdminDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalHosts = await User.countDocuments({ role: 'host' });
        const totalListings = await Listing.countDocuments();
        const totalBookings = await Booking.countDocuments();
        
        const recentBookings = await Booking.find()
            .populate('user')
            .populate('listing')
            .sort({ createdAt: -1 })
            .limit(10);
        
        res.render('admin/dashboard.ejs', {
            stats: {
                totalUsers,
                totalHosts,
                totalListings,
                totalBookings
            },
            recentBookings
        });
    } catch (error) {
        req.flash('error', 'Error loading dashboard');
        res.redirect('/listings');
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.render('admin/users.ejs', { users });
    } catch (error) {
        req.flash('error', 'Error loading users');
        res.redirect('/admin/dashboard');
    }
};

export const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        
        await User.findByIdAndUpdate(id, { role });
        req.flash('success', 'User role updated successfully');
        res.redirect('/admin/users');
    } catch (error) {
        req.flash('error', 'Error updating user role');
        res.redirect('/admin/users');
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.findByIdAndDelete(id);
        req.flash('success', 'User deleted successfully');
        res.redirect('/admin/users');
    } catch (error) {
        req.flash('error', 'Error deleting user');
        res.redirect('/admin/users');
    }
};

export const getAllListings = async (req, res) => {
    try {
        const listings = await Listing.find().populate('owner').sort({ createdAt: -1 });
        res.render('admin/listings.ejs', { listings });
    } catch (error) {
        req.flash('error', 'Error loading listings');
        res.redirect('/admin/dashboard');
    }
};

export const deleteListing = async (req, res) => {
    try {
        const { id } = req.params;
        await Listing.findByIdAndDelete(id);
        req.flash('success', 'Listing deleted successfully');
        res.redirect('/admin/listings');
    } catch (error) {
        req.flash('error', 'Error deleting listing');
        res.redirect('/admin/listings');
    }
};
