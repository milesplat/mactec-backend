import locationService from "../services/location.service.js";


class LocationController {


    // Search locations
    async searchLocations(req, res) {

        try {

            const { q } = req.query;


            const results =
                locationService.searchLocations(q);


            res.status(200).json({
                success: true,

                count: results.length,

                data: results
            });


        } catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Failed to search locations",

                error:
                    error.message

            });

        }

    }




    // Get all countries
    async getCountries(req, res) {

        try {


            const countries =
                locationService.getCountries();


            res.status(200).json({

                success: true,

                count:
                    countries.length,

                data:
                    countries

            });


        } catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Failed to get countries",

                error:
                    error.message

            });

        }

    }




    // Get states under a country
    async getStatesByCountry(req, res) {

        try {


            const { countryCode } =
                req.params;


            const states =
                locationService.getStatesByCountry(
                    countryCode
                );


            res.status(200).json({

                success: true,

                count:
                    states.length,

                data:
                    states

            });


        } catch (error) {


            res.status(500).json({

                success: false,

                message:
                    "Failed to get states",

                error:
                    error.message

            });

        }

    }




    // Get exact location
    async getLocationByCode(req, res) {

        try {


            const { code } =
                req.params;


            const location =
                locationService.getLocationByCode(
                    code
                );


            if (!location) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Location not found"

                });

            }


            res.status(200).json({

                success: true,

                data:
                    location

            });


        } catch (error) {


            res.status(500).json({

                success: false,

                message:
                    "Failed to get location",

                error:
                    error.message

            });

        }

    }


}



const locationController =
    new LocationController();


export default locationController;