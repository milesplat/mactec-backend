import express from "express";

import locationController from "../controllers/location.controller.js";


const router = express.Router();


// Search countries and states
// Example:
// GET /api/locations/search?q=victoria
router.get(
    "/search",
    locationController.searchLocations
);



// Get all countries
// Example:
// GET /api/locations/countries
router.get(
    "/countries",
    locationController.getCountries
);



// Get states under a country
// Example:
// GET /api/locations/countries/NG/states
router.get(
    "/countries/:countryCode/states",
    locationController.getStatesByCountry
);



// Get exact location by code
// Example:
// GET /api/locations/US-NY
router.get(
    "/:code",
    locationController.getLocationByCode
);


export default router;