import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import locationPackage from "countries-states-cities";

const {
    getAllCountries,
    getStatesOfCountry
} = locationPackage.default;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const countries = getAllCountries();

const output = [];

for (const country of countries) {

    const states = getStatesOfCountry(country.id);

    output.push({

        countryCode: country.iso2,

        countryName: country.name,

        states: states.map((state) => ({

            stateCode:
    `${country.iso2}-${state.state_code}`,

            stateName: state.name

        }))

    });

}

const outputPath = path.join(
    __dirname,
    "../data/locations.data.js"
);

const fileContent = `const locations = ${JSON.stringify(output, null, 4)};

export default locations;
`;

fs.writeFileSync(outputPath, fileContent);

console.log("=======================================");
console.log("Locations generated successfully.");
console.log("Countries:", output.length);

let totalStates = 0;

for (const country of output) {
    totalStates += country.states.length;
}

console.log("States:", totalStates);
console.log("Saved to:");
console.log(outputPath);
console.log("=======================================");