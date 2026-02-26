const countriesContainer = document.querySelector("#countries");
const userQuery = document.querySelector("#userQuery");
let allCountries = [];
let debounceTimer;

async function fetchCountries() {
  try {
    const res = await fetch(
      "https://restcountries.com/v3.1/all?fields=name,capital,currencies,flags,population,region,languages",
    );

    if (!res.ok) {
      throw new Error("Error in fetching data...");
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
  }
}

function renderCountries(countries) {
  // guard condition, if fetchcountries doesnt return data or if the data is corrupted

  if (!countries) {
    countriesContainer.textContent = "No data available";
  }
  console.log(countries);

  countriesContainer.innerHTML = "";

  countries.forEach((country) => {
    const wrapper = document.createElement("div");
    wrapper.classList.add("country__card");
    wrapper.addEventListener("click", ()=>{
      openModal(country);
    })

    const countryFlagCont = document.createElement("div");
    let countryFlag = document.createElement("img");
    countryFlag.src = country.flags?.svg;
    countryFlag.alt = country.flags?.alt || "Flag";
    countryFlag.width = 100;

    countryFlagCont.append(countryFlag);

    const name = document.createElement("h3");
    name.textContent = country.name.common;

    

    
    wrapper.append(countryFlagCont, name);
    countriesContainer.append(wrapper);
  });
}

async function init() {
  const data = await fetchCountries();
  allCountries = data;
  renderCountries(data);
}

init();

userQuery.addEventListener("input", (e) => {

  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(() => {
   applyFilters();
  }, 500);
});


// dropdown

const dropdownToggle = document.querySelector(".dropdownToggle");
const dropdownMenu = document.querySelector(".dropdown__menu")

dropdownToggle.addEventListener("click", (e)=>{
  e.stopPropagation();
  const isHidden = dropdownMenu.classList.contains("hidden");
  closeAllDropdowns();

  if(isHidden){
    dropdownMenu.classList.remove("hidden");
  }
})

// sort dropdown

const sortByToggle = document.querySelector(".sortbyToggle");
const sortByMenu = document.querySelector(".sortBy__menu")

sortByToggle.addEventListener("click", (e)=>{
  e.stopPropagation();
  const isHidden = sortByMenu.classList.contains("hidden");
  closeAllDropdowns();

  if(isHidden){
    sortByMenu.classList.remove("hidden");
  }
  
})

let selectedRegion = "";
let currentSort = "";


dropdownMenu.addEventListener("click", (e)=>{
  const region = e.target.dataset.region;

  if(region === undefined) return;

  selectedRegion = region;

  dropdownToggle.textContent = region ? `Region: ${region} 🔽` : "Filter by Region 🔽";

  dropdownMenu.classList.add("hidden");

  applyFilters();
})

sortByMenu.addEventListener("click", (e)=> {
  const sortType = e.target.dataset.sort;

  if(!sortType) return;

  currentSort = sortType;

  applyFilters()
})

function applyFilters(){
  let result = [...allCountries];

  const userInput = userQuery.value.toLowerCase();

  if(userInput){
    result = result.filter(country => country.name.common.toLowerCase().includes(userInput));
  }

  // region filter

  if(selectedRegion){
    result = result.filter(country => country.region === selectedRegion);
  }

  if(currentSort){
    result = result.sort((a, b)=>{
      if(currentSort === "nameAsc"){
        return a.name.common.localeCompare(b.name.common);
      }

      if(currentSort === "nameDesc"){
        return b.name.common.localeCompare(a.name.common);
      }

      if(currentSort === "popAsc"){
        return a.population - b.population;
      }

      if(currentSort === "popDesc"){
        return b.population - a.population;
      }
    })
  }
  renderCountries(result);
}

function closeAllDropdowns(){
  dropdownMenu.classList.add("hidden");
  sortByMenu.classList.add("hidden");
}

const regionDropdown = document.querySelector(".dropdown");

const sortDropdown = document.querySelector(".sort__dropdown");


document.addEventListener("click", function(e){
  if(!regionDropdown.contains(e.target)){
    dropdownMenu.classList.add("hidden");
  }

  if(!sortDropdown.contains(e.target)){
    sortByMenu.classList.add("hidden");
  }
});


// modal 

const modalOverlay = document.querySelector(".modal__overlay");

const modalContent = document.querySelector(".modalContent");

const modalCloseBtn = document.querySelector(".modal__close");

function openModal(country){
  console.log("Modal opening for:", country.name.common);
  modalOverlay.classList.remove("hidden");

  modalContent.innerHTML = "";

  const name = document.createElement("h3");
    name.textContent = country.name.common;
    name.classList.add("country__name")

    const capital = document.createElement("p");
    capital.textContent = `Captial: ${country.capital?.[0] || "N/A"}`;
    capital.classList.add("country__capital")

    const currencyInfo = document.createElement("div");
    currencyInfo.classList.add("currency__info");

    const currency = document.createElement("p");
    currency.classList.add("currency");
    const currencyKeys = country.currencies
      ? Object.keys(country.currencies)
      : [];
    currency.textContent = `Currency: ${currencyKeys[0] || "N/A"}`;

    const firstCurrency = currencyKeys[0];
    const currencyObj = firstCurrency
      ? country.currencies[firstCurrency]
      : null;

    const currencyName = document.createElement("p");
    currencyName.textContent = `Currency Name: ${currencyObj?.name || "N/A"}`;
    currencyName.classList.add("currency__name");

    const currencySymbol = document.createElement("p");
    currencySymbol.textContent = `Currency Symbol: ${currencyObj?.symbol || "N/A"}`;
    currencySymbol.classList.add("currency__symbol");


    currencyInfo.append(currency, currencyName, currencySymbol);

    const metaData = document.createElement("div");
    metaData.classList.add("meta__data");

    const languagesKeys = country.languages
      ? Object.keys(country.languages)
      : [];
    const firstLanguage = languagesKeys[0];
    const languagesObj = country.languages[firstLanguage];
    const language = document.createElement("p");
    language.textContent = `Language: ${languagesObj}`;
    language.classList.add("language");

    const population = document.createElement("p");
    population.textContent = `Population: ${country.population.toLocaleString()}`;
    population.classList.add("population");

    const region = document.createElement("p");
    region.textContent = `Region: ${country.region}`;
    region.classList.add("region");
  metaData.append(language, population, region);

    modalContent.append(name, capital, currencyInfo, metaData);
}

modalCloseBtn.addEventListener("click", closeModal)

function closeModal(){
  modalOverlay.classList.add("hidden");
}

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) {
    closeModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
  }
});