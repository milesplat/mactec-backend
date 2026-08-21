import locations from "../data/locations.data.js";


class LocationService {


    // Search countries and states
    searchLocations(query = "") {

        const searchText = query
            .toLowerCase()
            .trim();


        if (!searchText) {
            return [];
        }


        const results = [];


        for (const country of locations) {


            // Search country name

            if (
                country.countryName
                .toLowerCase()
                .includes(searchText)
            ) {

                results.push({
                    type: "country",

                    countryCode: country.countryCode,

                    name: country.countryName
                });

            }



            // Search states inside country

            for (const state of country.states) {


                if (
                    state.stateName
                    .toLowerCase()
                    .includes(searchText)
                ) {


                    results.push({

                        type: "state",

                        stateCode: state.stateCode,

                        name: state.stateName,

                        countryCode:
                            country.countryCode,

                        countryName:
                            country.countryName

                    });

                }

            }

        }


        return results;

    }



    // Get all countries
    getCountries() {

        return locations.map(
            country => ({

                countryCode:
                    country.countryCode,

                countryName:
                    country.countryName

            })
        );

    }



    // Get states belonging to a country
    getStatesByCountry(countryCode) {


        const country =
            locations.find(
                item =>
                    item.countryCode === countryCode
            );


        if (!country) {
            return [];
        }


        return country.states;

    }



    // Find one location by its unique code
    getLocationByCode(code) {


        for (const country of locations) {


            if (country.countryCode === code) {

                return {

                    type: "country",

                    countryCode:
                        country.countryCode,

                    name:
                        country.countryName
                };

            }



            for (const state of country.states) {


                if (state.stateCode === code) {


                    return {

                        type: "state",

                        stateCode:
                            state.stateCode,

                        name:
                            state.stateName,

                        countryCode:
                            country.countryCode,

                        countryName:
                            country.countryName

                    };

                }

            }

        }


        return null;

    }

 getLocationByCodes(countryCode, stateCode = null) {
  const country = locations.find(
    (item) => item.countryCode === countryCode
  );

  if (!country) {
    return null;
  }

  // Country selected
  if (!stateCode) {
    return {
      type: "country",
      countryCode: country.countryCode,
      name: country.countryName,
    };
  }

  // State selected
  const state = country.states.find(
    (item) => item.stateCode === stateCode
  );

  if (!state) {
    return null;
  }

  return {
    type: "state",
    stateCode: state.stateCode,
    name: state.stateName,
    countryCode: country.countryCode,
    countryName: country.countryName,
  };
}


}



const locationService =
    new LocationService();


export default locationService;