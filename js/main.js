
var sidebar = document.getElementById("sidebar");
var sidebarToggleBtn = document.getElementById("sidebar-toggle");
var sidebarOverlay = document.getElementById("sidebar-overlay");
var navLinks = document.querySelectorAll(".nav-link");
var sections = document.querySelectorAll(".app-section");

function showSection(sectionId) {
  sections.forEach((section) => {
    section.classList.toggle("hidden", section.id !== sectionId);
  });

  navLinks.forEach((link) => {
    var isActive = link.dataset.section === sectionId;
    link.classList.toggle("bg-blue-500/10", isActive);
    link.classList.toggle("text-blue-400", isActive);
    link.classList.toggle("text-slate-300", !isActive);
  });
}

function openSidebar() {
  sidebar.classList.add("sidebar-open");
  sidebarOverlay.classList.remove("hidden");
}

function closeSidebar() {
  sidebar.classList.remove("sidebar-open");
  sidebarOverlay.classList.add("hidden");
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    var sectionId = link.dataset.section;
    showSection(sectionId);
    closeSidebar();
  });
});

sidebarToggleBtn.addEventListener("click", openSidebar);
sidebarOverlay.addEventListener("click", closeSidebar);

showSection("today-in-space");


//NASA APOD API
 
const NASA_API_KEY = "b6FKXhCc4TRwY64f2yiBDRfyHIcuSGcLGZUTJOgS";

const todayDate = new Date().toISOString().split("T")[0];
const apodDateInput = document.getElementById("apod-date-input");
apodDateInput.max = todayDate;
apodDateInput.value = todayDate;

async function fetchAPOD(date = "") {
  const url = `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}${date ? "&date=" + date : ""}`;
   //loading
  document.getElementById("apod-loading").classList.remove("hidden");
  document.getElementById("apod-image").style.display = "none";

  try {
    const response = await fetch(url);
    const data = await response.json();

    // loading stop
    document.getElementById("apod-loading").classList.add("hidden");

    updateAPODUI(data);
  } catch (error) {
    console.error("  NASA API Error:", error);
    document.getElementById("apod-loading").classList.add("hidden");
  }
}

function updateAPODUI(data) {
  const image = document.getElementById("apod-image");
  if (data.media_type === "image") {
    image.src = data.url;
    image.style.display = "block";
  } else {
    image.style.display = "none";
  }

  
  document.getElementById("apod-title").textContent = data.title;
  document.getElementById("apod-explanation").textContent = data.explanation;
  document.getElementById("apod-date").textContent = "Astronomy Picture of the Day - " + data.date;
  document.getElementById("apod-date-detail").innerHTML = '<i class="far fa-calendar mr-2"></i>' + data.date;
  document.getElementById("apod-date-info").textContent = data.date;
  document.getElementById("apod-media-type").textContent = data.media_type === "image" ? "Image" : "Video";
  document.getElementById("apod-copyright").textContent = data.copyright ? "© " + data.copyright : "© NASA";

  apodDateInput.value = data.date;
}

// Load button
document.getElementById("load-date-btn").addEventListener("click", function () {
  const selectedDate = apodDateInput.value;
  if (selectedDate) fetchAPOD(selectedDate);
});

// Today button
document.getElementById("today-apod-btn").addEventListener("click", function () {
  apodDateInput.value = todayDate;
  fetchAPOD();
});


// SpaceDevs API 

async function fetchLaunches() {
  const url = "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10&format=json";

  try {
    const response = await fetch(url);
    const data = await response.json();
    updateLaunchesUI(data.results);
  } catch (error) {
    console.error("SpaceDevs API error:", error);
  }
}

function updateLaunchesUI(launches) {
  document.getElementById("launches-count").textContent = launches.length + " Launches";
  document.getElementById("launches-count-mobile").textContent = launches.length;

  
  const featured = launches[0];
  const launchDate = new Date(featured.net);
  const daysUntil = Math.ceil((launchDate - new Date()) / (1000 * 60 * 60 * 24));

  document.getElementById("featured-launch").innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                ${featured.status?.abbrev || "TBD"}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${featured.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${featured.launch_service_provider?.name || "Unknown"}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${featured.rocket?.configuration?.name || "Unknown"}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${daysUntil > 0 ? daysUntil : 0}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4">
              <div class="bg-slate-800/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1">Launch Date</p>
                <p class="font-semibold">${launchDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
              </div>
              <div class="bg-slate-800/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1">Launch Site</p>
                <p class="font-semibold">${featured.pad?.location?.name || "Unknown"}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="relative rounded-2xl overflow-hidden">
          <div class="flex items-center justify-center h-full min-h-[300px] bg-slate-800">
            ${featured.image?.image_url
              ? `<img src="${featured.image.image_url}" class="w-full h-full object-cover" alt="${featured.name}" />`
              : `<i class="fas fa-rocket text-9xl text-slate-700/50"></i>`
            }
          </div>
          <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
        </div>
      </div>
    </div>
  `;

  const launchesGrid = document.getElementById("launches-grid");
  launchesGrid.innerHTML = "";

  launches.slice(1).forEach((launch) => {
    const date = new Date(launch.net);
    const statusColor = getStatusColor(launch.status?.abbrev);

    launchesGrid.innerHTML += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
          ${launch.image?.image_url
            ? `<img src="${launch.image.image_url}" class="w-full h-full object-cover" alt="${launch.name}" />`
            : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
          }
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 ${statusColor} text-white rounded-full text-xs font-semibold">
              ${launch.status?.abbrev || "TBD"}
            </span>
          </div>
        </div>
        <div class="p-5">
          <div class="mb-3">
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${launch.launch_service_provider?.name || "Unknown"}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })} UTC</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">${launch.rocket?.configuration?.name || "Unknown"}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">${launch.pad?.name || "Unknown"}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

function getStatusColor(status) {
  if (status === "Go") return "bg-green-500/90";
  if (status === "TBC") return "bg-yellow-500/90";
  if (status === "TBD") return "bg-blue-500/90";
  return "bg-slate-500/90";
}


// Solar System API 

async function fetchPlanets() {
  const url = "https://api.le-systeme-solaire.net/rest/bodies/?filter[]=isPlanet,eq,true&data=englishName,meanRadius,semimajorAxis,moons,mass,gravity,sideralOrbit";

  try {
    const response = await fetch(url);
    const data = await response.json();

    const planets = data.bodies.sort((a, b) => a.semimajorAxis - b.semimajorAxis);
    updatePlanetsUI(planets);
  } catch (error) {
    console.error("Planets API Error:", error);
  }
}

function updatePlanetsUI(planets) {
  const tbody = document.getElementById("planet-comparison-tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  planets.forEach((planet) => {
    const distanceAU = planet.semimajorAxis ? (planet.semimajorAxis / 149597870.7).toFixed(2) : "N/A";
    const diameter = planet.meanRadius ? (planet.meanRadius * 2).toLocaleString() : "N/A";
    const moons = planet.moons ? planet.moons.length : 0;
    const { type, color, textColor } = getPlanetType(planet.englishName);
    const planetColor = getPlanetColor(planet.englishName);

    tbody.innerHTML += `
      <tr class="hover:bg-slate-800/30 transition-colors">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
          <div class="flex items-center space-x-2 md:space-x-3">
            <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${planetColor}"></div>
            <span class="font-semibold text-sm md:text-base whitespace-nowrap">${planet.englishName}</span>
          </div>
        </td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${distanceAU}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${diameter}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${planet.gravity ? planet.gravity.toFixed(1) : "N/A"}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${planet.sideralOrbit ? planet.sideralOrbit.toFixed(1) + " days" : "N/A"}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moons}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
          <span class="px-2 py-1 rounded text-xs ${color} ${textColor}">${type}</span>
        </td>
      </tr>
    `;
  });
}

function getPlanetType(name) {
  if (["Jupiter", "Saturn"].includes(name))
    return { type: "Gas Giant", color: "bg-purple-500/50", textColor: "text-purple-200" };
  if (["Uranus", "Neptune"].includes(name))
    return { type: "Ice Giant", color: "bg-cyan-500/50", textColor: "text-cyan-200" };
  return { type: "Rocky", color: "bg-orange-500/50", textColor: "text-orange-200" };
}

function getPlanetColor(name) {
  const colors = {
    Mercury: "#eab308",
    Venus: "#f97316",
    Earth: "#3b82f6",
    Mars: "#ef4444",
    Jupiter: "#fb923c",
    Saturn: "#facc15",
    Uranus: "#06b6d4",
    Neptune: "#2563eb",
  };
  return colors[name] || "#94a3b8";
}


fetchAPOD();
fetchLaunches();
fetchPlanets();
fetchAsteroids();


async function fetchAsteroids() {
  const today = new Date().toISOString().split("T")[0];
  const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${NASA_API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    const todayData = data.near_earth_objects[today] || [];

    const total = todayData.length;
    const hazardous = todayData.filter(a => a.is_potentially_hazardous_asteroid).length;
    const safe = total - hazardous;

    let closestKm = Infinity;
    todayData.forEach(a => {
      const dist = parseFloat(a.close_approach_data[0]?.miss_distance?.kilometers || Infinity);
      if (dist < closestKm) closestKm = dist;
    });

    document.getElementById("neo-total").textContent = total;
    document.getElementById("neo-hazardous").textContent = hazardous;
    document.getElementById("neo-safe").textContent = safe;
    document.getElementById("neo-closest").textContent = closestKm === Infinity ? "N/A" : Math.round(closestKm).toLocaleString();

    document.getElementById("neo-loading").classList.add("hidden");
    document.getElementById("neo-grid").classList.remove("hidden");

    updateAsteroidsUI(todayData);
  } catch (error) {
    console.error("Asteroids API Error:", error);
    document.getElementById("neo-loading").innerHTML = '<p class="text-red-400">Failed to load data.</p>';
  }
}

function updateAsteroidsUI(asteroids) {
  const grid = document.getElementById("neo-grid");
  grid.innerHTML = "";

  asteroids.sort((a, b) => {
    return parseFloat(a.close_approach_data[0]?.miss_distance?.kilometers || 0)
         - parseFloat(b.close_approach_data[0]?.miss_distance?.kilometers || 0);
  });

  asteroids.forEach(asteroid => {
    const approach = asteroid.close_approach_data[0];
    const distKm = approach ? Math.round(parseFloat(approach.miss_distance.kilometers)).toLocaleString() : "N/A";
    const speed = approach ? Math.round(parseFloat(approach.relative_velocity.kilometers_per_hour)).toLocaleString() : "N/A";
    const isHazardous = asteroid.is_potentially_hazardous_asteroid;
    const minDiam = asteroid.estimated_diameter.meters.estimated_diameter_min;
    const maxDiam = asteroid.estimated_diameter.meters.estimated_diameter_max;
    const avgDiam = Math.round((minDiam + maxDiam) / 2);

    const borderClass = isHazardous ? "border-red-500/40 hover:border-red-500/70" : "border-slate-700 hover:border-green-500/40";
    const badgeClass = isHazardous ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400";
    const badgeText = isHazardous ? "⚠️ Hazardous" : "✅ Safe";
    const icon = isHazardous ? "☄️" : "🪨";

    grid.innerHTML += `
      <div class="bg-slate-800/50 border ${borderClass} rounded-2xl p-5 transition-all">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h4 class="font-bold text-base mb-2">${asteroid.name.replace(/[()]/g, "")}</h4>
            <span class="text-xs px-2 py-1 rounded-full ${badgeClass}">${badgeText}</span>
          </div>
          <span class="text-4xl">${icon}</span>
        </div>
        <div class="space-y-3 text-sm mt-4">
          <div class="flex justify-between">
            <span class="text-slate-400"><i class="fas fa-ruler mr-2"></i>Diameter</span>
            <span class="font-medium">~${avgDiam} m</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-400"><i class="fas fa-location-arrow mr-2"></i>Miss Distance</span>
            <span class="font-medium">${distKm} km</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-400"><i class="fas fa-tachometer-alt mr-2"></i>Speed</span>
            <span class="font-medium">${speed} km/h</span>
          </div>
        </div>
      </div>
    `;
  });
}