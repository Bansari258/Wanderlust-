import { Router } from "express";
import { addListing, createReview, deleteListing, deleteReview, editListing, getAllListing, getExploreListing, getEdit, getListing, getWishlist, toggleWishlist } from "./controllers/listingController.js";
import { addUser, login, getProfile } from "./controllers/userController.js";
import passport from "passport";
import { isLoggedIn, isOwner, isReviewOwner, redirectUrl } from "./middleware.js";
import multer from "multer";
import { storage } from "./cloudConfig.js";

const router = Router();
const upload = multer({ storage })

router.get('/logout', (req, res, next) => {
	req.logOut((err) => {
		if (err) {
			return next(err)
		}
		req.flash("success", "you are logged out!");
		res.redirect("/")
	})
})

router.get('/signup', (req, res) => {
	res.render('users/signup.ejs');
});

router.get('/hostSignup', (req, res) => {
	res.render('host/hostSignup.ejs');
});

router.get('/adminSignup', (req, res) => {
	res.render('admin/adminSignup.ejs');
});

router.get('/login', (req, res) => {
	res.render('users/login.ejs');
});

router.post('/login', redirectUrl, passport.authenticate("local", {
	failureRedirect: '/listings/login',
	failureFlash: true
}), async (req, res) => {
	// Friendly, role-aware flash and redirect. If a redirectUrl was set (trying to access a protected page), respect and clear it.
	req.flash('success', `Welcome back, ${req.user.username}!`);
	const savedRedirect = req.session && req.session.redirectUrl;
	let redirect = savedRedirect || res.locals.redirectUrl || (req.user && req.user.role === 'host' ? '/host/dashboard' : (req.user && req.user.role === 'admin' ? '/admin/dashboard' : '/listings'));
	if (savedRedirect) delete req.session.redirectUrl;
	return res.redirect(redirect);
});

router.post('/signup', addUser);
router.get('/profile/:userId', getProfile);
router.post('/wishlist/:listingId', isLoggedIn, toggleWishlist)

router.post("/:id/reviews", isLoggedIn, createReview);

router.delete("/:id/reviews/:reviewId", isLoggedIn, isReviewOwner, deleteReview);

router.get('/', getAllListing);
router.get('/explore', getExploreListing);
router.get('/wishlist', isLoggedIn, getWishlist);

router.get('/new', isLoggedIn, (req, res) => {
	res.render('new.ejs');
});

router.post('/', isLoggedIn, upload.single("image"), addListing);
router.get('/:id', getListing);
router.get('/:id/edit', isLoggedIn, getEdit);
router.put('/:id', isLoggedIn, isOwner, upload.single("listing[image]"), editListing);
router.delete('/:id', isLoggedIn, isOwner, deleteListing);


export default router;