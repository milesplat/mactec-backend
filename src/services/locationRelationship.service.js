import locations from "../data/locations.data.js";


class LocationRelationshipService {


    getCountries() {

        return locations.map(country => ({

            countryCode: country.countryCode,

            countryName: country.countryName

        }));

    }



    getStatesByCountry(countryCode) {


        const country = locations.find(
            item => item.countryCode === countryCode
        );


        if (!country) {

            return [];

        }


        return country.states;

    }



    searchLocations(query) {


        if (!query) {

            return [];

        }


        const search =
            query.toLowerCase().trim();



        const results = [];



        for (const country of locations) {


            // Search country

            if (
                country.countryName
                    .toLowerCase()
                    .includes(search)
            ) {

                results.push({

                    type: "country",

                    countryCode:
                        country.countryCode,

                    countryName:
                        country.countryName

                });

            }



            // Search states

            for (const state of country.states) {


                if (
                    state.stateName
                        .toLowerCase()
                        .includes(search)
                ) {


                    results.push({

                        type: "state",

                        countryCode:
                            country.countryCode,


                        countryName:
                            country.countryName,


                        stateCode:
                            state.stateCode,


                        stateName:
                            state.stateName

                    });


                }

            }


        }


        return results.slice(0, 20);

    }



}



const locationRelationshipService =
    new LocationRelationshipService();



export default locationRelationshipService;