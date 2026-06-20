/* ==========================================================================
   EcoSphere Core Controller (Vanilla ES6 State & Calculations)
   ========================================================================== */

// --- Global Actions Database ---
const ACTIONS_DB = [
    // Energy
    { id: 'switch-led', title: 'Switch to LED lightbulbs', category: 'energy', savings: 150, difficulty: 'easy', impact: 'low' },
    { id: 'smart-thermostat', title: 'Install a smart thermostat', category: 'energy', savings: 320, difficulty: 'medium', impact: 'medium' },
    { id: 'solar-panels', title: 'Install rooftop solar panels', category: 'energy', savings: 1800, difficulty: 'hard', impact: 'high' },
    { id: 'cold-wash', title: 'Wash clothes in cold water', category: 'energy', savings: 80, difficulty: 'easy', impact: 'low' },
    
    // Transport
    { id: 'carpool', title: 'Carpool to work (2 days/week)', category: 'transport', savings: 600, difficulty: 'medium', impact: 'medium' },
    { id: 'public-transit', title: 'Use public transit instead of driving (3 days/week)', category: 'transport', savings: 1200, difficulty: 'medium', impact: 'high' },
    { id: 'maintenance', title: 'Keep tires inflated & regular car service', category: 'transport', savings: 120, difficulty: 'easy', impact: 'low' },
    { id: 'bike-commute', title: 'Commute by bicycle for trips under 5km', category: 'transport', savings: 450, difficulty: 'easy', impact: 'medium' },
    
    // Diet
    { id: 'meatless-monday', title: 'Adopt Meatless Mondays', category: 'diet', savings: 250, difficulty: 'easy', impact: 'low' },
    { id: 'plant-based-diet', title: 'Transition to a fully plant-based diet', category: 'diet', savings: 900, difficulty: 'hard', impact: 'high' },
    { id: 'reduce-waste', title: 'Reduce food waste by planning meals', category: 'diet', savings: 150, difficulty: 'easy', impact: 'low' },
    { id: 'local-produce', title: 'Source 80% of vegetables locally', category: 'diet', savings: 180, difficulty: 'medium', impact: 'medium' },
    
    // Waste
    { id: 'composting', title: 'Compost organic food scraps', category: 'waste', savings: 140, difficulty: 'easy', impact: 'low' },
    { id: 'zero-single-use', title: 'Eliminate single-use plastics completely', category: 'waste', savings: 100, difficulty: 'easy', impact: 'low' },
    { id: 'recycle-glass-metal', title: 'Recycle 100% of glass, plastics, and metals', category: 'waste', savings: 120, difficulty: 'easy', impact: 'low' },
    { id: 'second-hand', title: 'Buy clothing & furniture second-hand', category: 'waste', savings: 300, difficulty: 'medium', impact: 'medium' }
];

// --- Climate Quiz Database ---
const QUIZ_DB = [
    {
        question: "What are direct greenhouse gas emissions controlled or owned by an individual or organization called?",
        options: ["Scope 1 Emissions", "Scope 2 Emissions", "Scope 3 Emissions", "Carbon Offsets"],
        correct: 0,
        explanation: "Scope 1 emissions are direct greenhouse emissions from sources you own or control directly, like fuel burned in your car engine or natural gas in your heating furnace."
    },
    {
        question: "Which of the following household changes typically yields the highest annual carbon savings?",
        options: ["Recycling all plastics and glass", "Transitioning from natural gas to high-efficiency electric heat pumps", "Unplugging household electronics on standby", "Using reusable grocery shopping bags"],
        correct: 1,
        explanation: "Home heating is the largest energy user in standard houses. Transitioning to electric heat pumps saves thousands of kilograms of greenhouse gases annually compared to burning fossil fuels."
    },
    {
        question: "What is 'Carbon Offsetting'?",
        options: ["Halting emissions globally with immediate effect", "Financing a project that reduces or removes greenhouse gases elsewhere to balance your own emissions", "Storing electric charge in home power batteries", "Trading carbon emissions on speculative stock exchanges"],
        correct: 2,
        explanation: "Carbon offsetting allows you to compensate for your unavoidable footprint by funding carbon capture, forestry, or renewable projects that decrease global carbon dioxide levels."
    },
    {
        question: "Which food group generates the highest environmental greenhouse emissions per kilogram on average?",
        options: ["Poultry (Chicken)", "Rice and grains", "Beef and Lamb", "Cheese and general dairy products"],
        correct: 2,
        explanation: "Beef and lamb production requires massive pasture lands and creates heavy methane emissions from ruminant digestion, making them the most carbon-intensive food items on Earth."
    },
    {
        question: "What global target was locked in by the Paris Agreement to limit climate change risks?",
        options: ["Keep warming well below 2.0°C, aiming for 1.5°C", "Cut total global power usage in half by 2030", "Ban all combustion engines globally by 2025", "Establish a global carbon tax of $500 per tonne"],
        correct: 0,
        explanation: "The Paris Agreement is an international treaty aimed at limiting global warming to well under 2.0°C, and ideally capping it at 1.5°C, to prevent crossing catastrophic environmental tipping points."
    }
];

// --- Configuration Code Vault for GCP Tab ---
const GCP_CONFIG_VAULT = {
    dockerfile: `# Use standard lightweight Nginx Alpine image
FROM nginx:alpine

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static assets to the standard Nginx serving directory
COPY . /usr/share/nginx/html

# Expose port 8080 (Google Cloud Run default port is 8080)
EXPOSE 8080

# Start nginx with global daemon off
CMD ["nginx", "-g", "daemon off;"]`,
    
    nginx: `server {
    listen 8080;
    server_name localhost;

    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression for static text assets
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Caching headers for static assets
    location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        root /usr/share/nginx/html;
        expires 1y;
        add_header Cache-Control "public, no-transform";
    }

    error_page 500 502 503 504 /50x.html;
    location = /50x.html {
        root /usr/share/nginx/html;
    }
}`,

    'app-yaml': `runtime: python39

handlers:
  # Route static files directly
  - url: /(.*\\.(js|css|png|jpg|jpeg|gif|ico|svg|json))$
    static_files: \\1
    upload: (.*\\.(js|css|png|jpg|jpeg|gif|ico|svg|json))$
    secure: always

  # Catch all other paths and serve index.html (supports client side routing)
  - url: /.*
    static_files: index.html
    upload: index.html
    secure: always`,

    cloudbuild: `steps:
  # Step 1: Build the docker image
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/ecosphere-app', '.']

  # Step 2: Push the image to Container Registry
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/ecosphere-app']

  # Step 3: Deploy the image to Google Cloud Run
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'ecosphere-app'
      - '--image'
      - 'gcr.io/$PROJECT_ID/ecosphere-app'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'

images:
  - 'gcr.io/$PROJECT_ID/ecosphere-app'`
};

// --- Application State ---
let STATE = {
    // Current live calculations (stored in kg CO2e / year)
    emissions: {
        transport: 1800,
        energy: 1500,
        diet: 800,
        waste: 400
    },
    activeActions: [], // list of action IDs currently adopted
    customActions: [],  // list of custom action objects { id, title, savings, category }
    targetReductionPct: 20, // percentage target (10 - 90)
    history: [], // historical logs saved
    quiz: {
        currentIdx: 0,
        score: 0,
        active: false
    }
};

// --- Chart Instances ---
let categoryChartInstance = null;
let historyChartInstance = null;

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
    loadStateFromStorage();
    initNavigation();
    initCalculatorInputs();
    initActionPlanner();
    initQuiz();
    initGcpViewer();
    
    // Perform initial calculations and update UI
    calculateLiveFootprint();
    updateDashboardUI();
    renderCharts();
});

// --- State Storage Helpers ---
function saveStateToStorage() {
    localStorage.setItem('ecosphere_state', JSON.stringify({
        emissions: STATE.emissions,
        activeActions: STATE.activeActions,
        customActions: STATE.customActions,
        targetReductionPct: STATE.targetReductionPct,
        history: STATE.history
    }));
}

function loadStateFromStorage() {
    const raw = localStorage.getItem('ecosphere_state');
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (parsed.emissions) STATE.emissions = parsed.emissions;
            if (parsed.activeActions) STATE.activeActions = parsed.activeActions;
            if (parsed.customActions) STATE.customActions = parsed.customActions;
            if (parsed.targetReductionPct) STATE.targetReductionPct = Number(parsed.targetReductionPct);
            if (parsed.history) STATE.history = parsed.history;
        } catch (e) {
            console.error("Error loading cached state from localStorage", e);
        }
    } else {
        // Seed default initial logs to show a demonstration trend
        STATE.history = [
            { date: '2026-03-15', total: 6.4, transport: 2.8, energy: 2.1, diet: 1.1, waste: 0.4, savings: 0.0 },
            { date: '2026-04-20', total: 5.6, transport: 2.4, energy: 1.8, diet: 1.0, waste: 0.4, savings: 0.3 },
            { date: '2026-05-18', total: 4.8, transport: 2.0, energy: 1.6, diet: 0.8, waste: 0.4, savings: 0.6 }
        ];
        saveStateToStorage();
    }
}

// --- Navigation Controller ---
function initNavigation() {
    const nav = document.getElementById('main-nav');
    const links = nav.querySelectorAll('.nav-link');
    const panels = document.querySelectorAll('.tab-panel');

    links.forEach(link => {
        link.addEventListener('click', () => {
            const tabName = link.getAttribute('data-tab');
            
            // Toggle active link
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Toggle active panel
            panels.forEach(p => {
                p.classList.remove('active');
                if (p.getAttribute('id') === tabName) {
                    p.classList.add('active');
                }
            });

            // Specific tab initializations
            if (tabName === 'dashboard') {
                updateDashboardUI();
                renderCharts();
            } else if (tabName === 'actions') {
                renderActionCards();
                updateActionPlannerSummary();
            }
        });
    });
}

// --- Carbon Calculations Engine ---
function calculateLiveFootprint() {
    // 1. TRANSPORTATION
    const carDistance = Number(document.getElementById('car-distance').value);
    const carFuel = document.getElementById('car-fuel').value;
    const transitHours = Number(document.getElementById('transit-hours').value);
    const flightsShort = Number(document.getElementById('flights-short').value) || 0;
    const flightsLong = Number(document.getElementById('flights-long').value) || 0;

    let carEmissionFactor = 0; // kg CO2e per km
    if (carFuel === 'petrol') carEmissionFactor = 0.18;
    else if (carFuel === 'diesel') carEmissionFactor = 0.16;
    else if (carFuel === 'hybrid') carEmissionFactor = 0.10;
    else if (carFuel === 'electric') carEmissionFactor = 0.05;

    const carTotal = carDistance * carEmissionFactor;
    const transitTotal = transitHours * 52 * 1.2; // roughly 1.2kg per hour on public rail/bus
    const flightTotal = (flightsShort * 150) + (flightsLong * 800); // flat EPA average estimates per passenger
    STATE.emissions.transport = carTotal + transitTotal + flightTotal;

    // 2. HOME ENERGY
    const elecKwh = Number(document.getElementById('elec-kwh').value);
    const renewablePct = Number(document.getElementById('renewable-pct').value);
    const heatingFuel = document.getElementById('heating-fuel').value;
    const gasUsage = Number(document.getElementById('gas-usage').value);

    // Grid emission factor averages 0.39 kg CO2/kWh, reduced by renewable percentage
    const gridFactor = 0.39 * (1 - (renewablePct / 100));
    const electricityTotal = (elecKwh * 12) * gridFactor;

    let gasTotal = 0;
    if (heatingFuel === 'gas') {
        gasTotal = (gasUsage * 12) * 1.9; // 1.9 kg CO2e per m3
    } else if (heatingFuel === 'oil') {
        gasTotal = 2500; // Flat average high emission penalty
    } else if (heatingFuel === 'wood') {
        gasTotal = 400; // Low carbon emission penalty (renewable wood cycle)
    }

    STATE.emissions.energy = electricityTotal + gasTotal;

    // 3. DIET & FOOD
    const dietType = document.getElementById('diet-type').value;
    const localFood = document.getElementById('local-food').value;

    let dietBase = 1700; // kg CO2e/year average
    if (dietType === 'heavy-meat') dietBase = 2500;
    else if (dietType === 'low-meat') dietBase = 1200;
    else if (dietType === 'vegetarian') dietBase = 1000;
    else if (dietType === 'vegan') dietBase = 700;

    let localDiscount = 1;
    if (localFood === 'some') localDiscount = 0.95; // 5% savings
    else if (localFood === 'mostly') localDiscount = 0.90; // 10% savings

    STATE.emissions.diet = dietBase * localDiscount;

    // 4. CONSUMPTION & WASTE
    const paper = document.getElementById('recycle-paper').checked;
    const plastic = document.getElementById('recycle-plastic').checked;
    const metal = document.getElementById('recycle-metal').checked;
    const compost = document.getElementById('recycle-compost').checked;
    const shopping = document.getElementById('shopping-frequency').value;

    let wasteBase = 450; // default annual consumption waste impact
    if (shopping === 'high') wasteBase += 200;
    else if (shopping === 'minimalist') wasteBase -= 150;

    let recyclingOffset = 0;
    if (paper) recyclingOffset += 40;
    if (plastic) recyclingOffset += 50;
    if (metal) recyclingOffset += 60;
    if (compost) recyclingOffset += 50;

    STATE.emissions.waste = Math.max(80, wasteBase - recyclingOffset);

    // Update Sidebar values in calculator
    updateCalculatorSidebarUI();
}

function updateCalculatorSidebarUI() {
    const transportVal = STATE.emissions.transport / 1000; // tonnes
    const energyVal = STATE.emissions.energy / 1000;
    const dietVal = STATE.emissions.diet / 1000;
    const wasteVal = STATE.emissions.waste / 1000;
    const totalVal = transportVal + energyVal + dietVal + wasteVal;

    document.getElementById('breakdown-transport').textContent = transportVal.toFixed(2) + ' t';
    document.getElementById('breakdown-energy').textContent = energyVal.toFixed(2) + ' t';
    document.getElementById('breakdown-diet').textContent = dietVal.toFixed(2) + ' t';
    document.getElementById('breakdown-waste').textContent = wasteVal.toFixed(2) + ' t';

    document.getElementById('calc-live-total').textContent = totalVal.toFixed(2);
    
    // Scale live bar max is 10 tonnes
    const pct = Math.min(100, (totalVal / 10) * 100);
    const liveBar = document.getElementById('calc-live-bar');
    liveBar.style.width = pct + '%';
    
    // Adjust bar color depending on footprint size
    if (totalVal < 3.0) {
        liveBar.style.background = 'linear-gradient(90deg, #34d399 0%, #10b981 100%)';
    } else if (totalVal <= 6.0) {
        liveBar.style.background = 'linear-gradient(90deg, #34d399 0%, #fb923c 100%)';
    } else {
        liveBar.style.background = 'linear-gradient(90deg, #fb923c 0%, #f87171 100%)';
    }
}

function initCalculatorInputs() {
    // Map slider text updates
    const sliders = [
        { id: 'car-distance', valId: 'val-car-distance', suffix: ' km' },
        { id: 'transit-hours', valId: 'val-transit-hours', suffix: ' hrs/week' },
        { id: 'elec-kwh', valId: 'val-elec-kwh', suffix: ' kWh' },
        { id: 'renewable-pct', valId: 'val-renewable-pct', suffix: '% renewable' },
        { id: 'gas-usage', valId: 'val-gas-usage', suffix: ' m³' }
    ];

    sliders.forEach(s => {
        const sliderInput = document.getElementById(s.id);
        const labelSpan = document.getElementById(s.valId);
        
        const updateText = () => {
            let val = Number(sliderInput.value).toLocaleString();
            labelSpan.textContent = val + s.suffix;
        };

        sliderInput.addEventListener('input', () => {
            updateText();
            calculateLiveFootprint();
        });
        
        updateText(); // initial run
    });

    // Event listener for standard selectors and checkboxes
    const inputControls = [
        'car-fuel', 'flights-short', 'flights-long', 'heating-fuel',
        'diet-type', 'local-food', 'recycle-paper', 'recycle-plastic',
        'recycle-metal', 'recycle-compost', 'shopping-frequency'
    ];

    inputControls.forEach(ctrlId => {
        document.getElementById(ctrlId).addEventListener('change', () => {
            calculateLiveFootprint();
        });
    });

    // Save calculator output to global state
    document.getElementById('btn-save-calc-to-dash').addEventListener('click', () => {
        calculateLiveFootprint();
        saveStateToStorage();
        updateDashboardUI();
        
        // Dynamic switch to Dashboard
        const dashLink = document.querySelector('[data-tab="dashboard"]');
        if (dashLink) dashLink.click();
        
        // Scroll to top of app
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// --- Dashboard View Updates ---
function updateDashboardUI() {
    // Calculate total footprint
    const transportT = STATE.emissions.transport / 1000;
    const energyT = STATE.emissions.energy / 1000;
    const dietT = STATE.emissions.diet / 1000;
    const wasteT = STATE.emissions.waste / 1000;
    const footprintTotal = transportT + energyT + dietT + wasteT;

    // Calculate savings
    const activeSavingsKg = getActiveSavingsKg();
    const activeSavingsT = activeSavingsKg / 1000;
    
    // Net footprint is total minus savings
    const netFootprint = Math.max(0, footprintTotal - activeSavingsT);

    document.getElementById('total-footprint-val').textContent = netFootprint.toFixed(2);
    document.getElementById('total-savings-val').textContent = activeSavingsT.toFixed(2);

    // Target Calculation
    const targetPct = STATE.targetReductionPct;
    const targetFootprint = footprintTotal * (1 - (targetPct / 100));
    document.getElementById('target-footprint-val').textContent = targetFootprint.toFixed(2);
    document.getElementById('target-pct-slider').value = targetPct;
    document.getElementById('target-pct-label').textContent = targetPct + '% target reduction';

    // Savings performance status
    const achievedReductionPct = footprintTotal > 0 ? (activeSavingsT / footprintTotal) * 100 : 0;
    document.getElementById('savings-percent').textContent = achievedReductionPct.toFixed(0) + '% reduction achieved';

    // Trees calculation: Average mature tree offsets ~22kg CO2 per year.
    // Offset equivalence is (net footprint in kg) / 22
    const netFootprintKg = netFootprint * 1000;
    const treesNeeded = Math.ceil(netFootprintKg / 22);
    document.getElementById('offset-trees-val').textContent = treesNeeded.toLocaleString();

    // User Badge Grade / Rank
    let badgeEmoji = '🌱';
    let badgeName = 'Seedling';
    
    if (netFootprint < 2.0) {
        badgeEmoji = '🌲';
        badgeName = 'Carbon Guardian';
    } else if (netFootprint < 3.5) {
        badgeEmoji = '🌿';
        badgeName = 'Eco-Warrior';
    } else if (netFootprint <= 5.0) {
        badgeEmoji = '🌱';
        badgeName = 'Green Sprouts';
    } else {
        badgeEmoji = '🍂';
        badgeName = 'High Emitter';
    }
    
    // Special rank for perfect quiz score
    const completedQuizPerfect = localStorage.getItem('ecosphere_quiz_perfect') === 'true';
    if (completedQuizPerfect && netFootprint < 3.5) {
        badgeEmoji = '🎓';
        badgeName = 'Green Scholar';
    }

    document.getElementById('user-badge-icon').textContent = badgeEmoji;
    document.getElementById('user-badge-name').textContent = badgeName;

    // National average comparison label (Avg footprint is 4.8 tonnes globally)
    const vsAvg = ((netFootprint - 4.8) / 4.8) * 100;
    const avgLabelSpan = document.getElementById('footprint-vs-avg');
    if (vsAvg < 0) {
        avgLabelSpan.textContent = Math.abs(vsAvg).toFixed(0) + '% below global average';
        avgLabelSpan.className = 'stat-trend savings-color';
    } else {
        avgLabelSpan.textContent = vsAvg.toFixed(0) + '% above global average';
        avgLabelSpan.className = 'stat-trend';
    }

    // Load Timeline logs history
    renderHistoryLogsTable();
    
    // Setup target slider listener
    const targetSlider = document.getElementById('target-pct-slider');
    targetSlider.addEventListener('input', () => {
        STATE.targetReductionPct = Number(targetSlider.value);
        document.getElementById('target-pct-label').textContent = STATE.targetReductionPct + '% target reduction';
        
        const freshTarget = footprintTotal * (1 - (STATE.targetReductionPct / 100));
        document.getElementById('target-footprint-val').textContent = freshTarget.toFixed(2);
        
        saveStateToStorage();
        if (historyChartInstance) {
            // Update line in the trend chart dynamically
            updateHistoryChartTargetLine(footprintTotal * (1 - (STATE.targetReductionPct / 100)));
        }
    });

    // Save current calculations to history log button
    const btnLog = document.getElementById('btn-log-current');
    // Clear old listener and bind new
    btnLog.replaceWith(btnLog.cloneNode(true));
    document.getElementById('btn-log-current').addEventListener('click', () => {
        logCurrentStateToTimeline();
    });

    // Clear logs button
    const btnClear = document.getElementById('btn-clear-history');
    btnClear.replaceWith(btnClear.cloneNode(true));
    document.getElementById('btn-clear-history').addEventListener('click', () => {
        if (confirm("Are you sure you want to delete all historical carbon logs? This cannot be undone.")) {
            STATE.history = [];
            saveStateToStorage();
            updateDashboardUI();
            renderCharts();
        }
    });

    // Generate personalized insights feed based on emissions
    generatePersonalizedInsights(footprintTotal, transportT, energyT, dietT, wasteT);
}

// --- Timeline Logs System ---
function logCurrentStateToTimeline() {
    const dateString = new Date().toISOString().split('T')[0];
    
    // Check if we already logged today. If so, replace it, otherwise push new.
    const transportT = STATE.emissions.transport / 1000;
    const energyT = STATE.emissions.energy / 1000;
    const dietT = STATE.emissions.diet / 1000;
    const wasteT = STATE.emissions.waste / 1000;
    const totalT = transportT + energyT + dietT + wasteT;
    const savingsT = getActiveSavingsKg() / 1000;
    const netT = Math.max(0, totalT - savingsT);

    const logEntry = {
        date: dateString,
        total: Number(netT.toFixed(2)),
        transport: Number(transportT.toFixed(2)),
        energy: Number(energyT.toFixed(2)),
        diet: Number(dietT.toFixed(2)),
        waste: Number(wasteT.toFixed(2)),
        savings: Number(savingsT.toFixed(2))
    };

    const duplicateIndex = STATE.history.findIndex(h => h.date === dateString);
    if (duplicateIndex !== -1) {
        STATE.history[duplicateIndex] = logEntry;
    } else {
        STATE.history.push(logEntry);
    }
    
    // Sort chronological
    STATE.history.sort((a,b) => new Date(a.date) - new Date(b.date));
    
    saveStateToStorage();
    updateDashboardUI();
    renderCharts();
    alert("Emissions logged to timeline successfully!");
}

function renderHistoryLogsTable() {
    const tbody = document.getElementById('history-table-body');
    tbody.innerHTML = '';

    if (STATE.history.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center">No logs saved yet. Modify values in the calculator and log your current state!</td></tr>`;
        return;
    }

    // Build rows reversed so newest are on top
    const reversedHistory = [...STATE.history].reverse();
    reversedHistory.forEach(entry => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${entry.date}</strong></td>
            <td><span class="range-val">${entry.total.toFixed(2)} t</span></td>
            <td>${entry.transport.toFixed(2)} t</td>
            <td>${entry.energy.toFixed(2)} t</td>
            <td>${entry.diet.toFixed(2)} t</td>
            <td>${entry.waste.toFixed(2)} t</td>
            <td class="savings-color">+${entry.savings.toFixed(2)} t saved</td>
        `;
        tbody.appendChild(row);
    });
}

// --- Action Planner Logic ---
function getActiveSavingsKg() {
    let sum = 0;
    
    // 1. Regular database actions checked
    STATE.activeActions.forEach(actionId => {
        const dbAction = ACTIONS_DB.find(a => a.id === actionId);
        if (dbAction) sum += dbAction.savings;
    });

    // 2. Custom actions added
    STATE.customActions.forEach(custom => {
        sum += custom.savings;
    });

    return sum;
}

function initActionPlanner() {
    // Custom action form handler
    const form = document.getElementById('custom-action-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('custom-title').value.trim();
        const savings = Number(document.getElementById('custom-savings').value);
        const category = document.getElementById('custom-category').value;

        if (!title || isNaN(savings) || savings <= 0) return;

        const newCustom = {
            id: 'custom-' + Date.now(),
            title: title,
            savings: savings,
            category: category,
            custom: true // flag
        };

        STATE.customActions.push(newCustom);
        saveStateToStorage();
        
        // Reset form inputs
        document.getElementById('custom-title').value = '';
        document.getElementById('custom-savings').value = '';
        
        // Re-render and update UI
        renderActionCards();
        updateActionPlannerSummary();
    });

    // Action filter menu binds
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            renderActionCards(filterValue);
        });
    });
}

function renderActionCards(filter = 'all') {
    const grid = document.getElementById('action-cards-grid');
    grid.innerHTML = '';

    // Merge databases: core items + custom ones
    const allActions = [
        ...ACTIONS_DB.map(a => ({ ...a, custom: false })),
        ...STATE.customActions.map(c => ({ ...c, custom: true }))
    ];

    // Apply category filters
    const filtered = allActions.filter(act => {
        if (filter === 'all') return true;
        return act.category === filter;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="insight-item-placeholder text-center">No actions found in this category. Create a custom action below!</div>`;
        return;
    }

    filtered.forEach(action => {
        const isChecked = action.custom || STATE.activeActions.includes(action.id);
        const card = document.createElement('div');
        card.className = `action-card ${isChecked ? 'active-border' : ''}`;
        
        // Render cards
        card.innerHTML = `
            <div class="action-card-left">
                <input type="checkbox" class="action-checkbox" data-id="${action.id}" ${isChecked ? 'checked' : ''} ${action.custom ? 'disabled' : ''}>
                <div class="action-card-details">
                    <h4>${action.title}</h4>
                    <div class="action-meta-tags">
                        <span class="meta-tag" style="background: rgba(255,255,255,0.04); border: 1px solid var(--border-glass)">
                            ${action.category.toUpperCase()}
                        </span>
                        ${!action.custom ? `
                            <span class="meta-tag difficulty-${action.difficulty}">${action.difficulty}</span>
                            <span class="meta-tag impact-${action.impact}">${action.impact} impact</span>
                        ` : '<span class="meta-tag difficulty-easy">User Custom</span>'}
                    </div>
                </div>
            </div>
            
            <div class="action-card-right">
                <div class="action-savings-badge">
                    <div class="action-savings-val">-${action.savings}</div>
                    <div class="action-savings-lbl">kg CO₂e/yr</div>
                </div>
                ${action.custom ? `<button class="btn btn-danger btn-sm delete-custom-btn" data-id="${action.id}" style="margin-left: 10px;">🗑️</button>` : ''}
            </div>
        `;

        grid.appendChild(card);
    });

    // Checkbox interaction listener
    const checkboxes = grid.querySelectorAll('.action-checkbox');
    checkboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            const actionId = cb.getAttribute('data-id');
            if (cb.checked) {
                if (!STATE.activeActions.includes(actionId)) {
                    STATE.activeActions.push(actionId);
                }
            } else {
                STATE.activeActions = STATE.activeActions.filter(id => id !== actionId);
            }
            saveStateToStorage();
            updateActionPlannerSummary();
        });
    });

    // Custom action delete buttons
    const deleteButtons = grid.querySelectorAll('.delete-custom-btn');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const customId = btn.getAttribute('data-id');
            STATE.customActions = STATE.customActions.filter(c => c.id !== customId);
            saveStateToStorage();
            
            // Re-render
            const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
            renderActionCards(activeFilter);
            updateActionPlannerSummary();
        });
    });
}

function updateActionPlannerSummary() {
    const totalSavedKg = getActiveSavingsKg();
    
    // Scale visual savings based on 2 tonnes target
    const targetCap = 2000;
    const progressPct = Math.min(100, (totalSavedKg / targetCap) * 100);

    document.getElementById('planner-savings-num').textContent = totalSavedKg.toLocaleString();
    document.getElementById('planner-savings-progress').style.width = progressPct + '%';

    // Badge tracker triggers
    const badgeText = document.getElementById('badge-savings-status');
    if (totalSavedKg >= 1500) {
        badgeText.textContent = "🏆 Gold Badge Unlocked! Super Climate Saver.";
        badgeText.style.color = '#fcd34d'; // gold
    } else if (totalSavedKg >= 800) {
        badgeText.textContent = "🥈 Silver Badge Unlocked! Climate Defender.";
        badgeText.style.color = '#e2e8f0'; // silver
    } else if (totalSavedKg >= 300) {
        badgeText.textContent = "🥉 Bronze Badge Unlocked! Active Eco-Citizen.";
        badgeText.style.color = '#f97316'; // bronze
    } else {
        badgeText.textContent = `Save ${300 - totalSavedKg}kg more to unlock Bronze Badge!`;
        badgeText.style.color = 'var(--text-secondary)';
    }

    // Achievements checklist badges (Watt Watcher, Zero Hero)
    updateAchievementsBadges();
}

function updateAchievementsBadges() {
    // Count active actions by category
    const counts = { energy: 0, transport: 0, diet: 0, waste: 0 };
    
    STATE.activeActions.forEach(actionId => {
        const act = ACTIONS_DB.find(a => a.id === actionId);
        if (act) counts[act.category]++;
    });

    STATE.customActions.forEach(custom => {
        counts[custom.category]++;
    });

    // Helper to toggle class
    const updateBadgeCard = (cardId, hasUnlocked) => {
        const card = document.getElementById(cardId);
        if (hasUnlocked) {
            card.classList.remove('locked');
            card.classList.add('unlocked');
        } else {
            card.classList.remove('unlocked');
            card.classList.add('locked');
        }
    };

    updateBadgeCard('badge-energy', counts.energy >= 2);
    updateBadgeCard('badge-transit', counts.transport >= 2);
    updateBadgeCard('badge-food', counts.diet >= 2);
    updateBadgeCard('badge-waste', counts.waste >= 2);
}

// --- Personalized Insights Feed Generator ---
function generatePersonalizedInsights(footprintTotal, transportT, energyT, dietT, wasteT) {
    const listFeed = document.getElementById('insights-list-feed');
    listFeed.innerHTML = '';

    const insights = [];

    // Check transport
    const transportPct = footprintTotal > 0 ? (transportT / footprintTotal) * 100 : 0;
    if (transportPct > 40 && transportT > 1.5) {
        insights.push({
            type: 'critical',
            icon: '🚗',
            title: 'High Transportation Core Footprint',
            desc: `Transportation accounts for ${transportPct.toFixed(0)}% of your footprint. Commuting and air travel are your heaviest emission source. Adopting transit-pool plans, cycle short trips, or swapping engines will drastically reduce your stats.`
        });
    }

    // Check energy
    const energyPct = footprintTotal > 0 ? (energyT / footprintTotal) * 100 : 0;
    if (energyPct > 35 && energyT > 1.2) {
        insights.push({
            type: 'warning',
            icon: '⚡',
            title: 'Energy Conservation Target',
            desc: `Your home power profile is high. Try adjusting natural gas furnace levels, swapping standard light fixtures to LEDs, or subscribing to grid clean-power overrides.`
        });
    }

    // Check diet
    const dietType = document.getElementById('diet-type').value;
    if (dietType === 'heavy-meat') {
        insights.push({
            type: 'warning',
            icon: '🍔',
            title: 'Diet-based Methane Factor',
            desc: 'Consuming red meats daily spikes your environmental carbon impact. Transitioning to a Flexitarian diet or implementing Meatless Mondays will instantly shave 250kg-500kg CO₂ annually.'
        });
    }

    // Check waste
    const paper = document.getElementById('recycle-paper').checked;
    const plastic = document.getElementById('recycle-plastic').checked;
    const metal = document.getElementById('recycle-metal').checked;
    const compost = document.getElementById('recycle-compost').checked;
    if (!paper || !plastic || !metal || !compost) {
        insights.push({
            type: 'info',
            icon: '♻️',
            title: 'Recycling and Composting Potential',
            desc: 'Recycling packaging and composting organic waste diverts dump methane emissions. Check active recycling checkboxes to decrease your general footprint.'
        });
    }

    // Default insight if none are triggered
    if (insights.length === 0) {
        insights.push({
            type: 'info',
            icon: '🌟',
            title: 'Excellent Ecological Profile!',
            desc: 'Your emissions are low and balanced. Continue using public transit, active planning, and solar offsets to maintain Net-Zero targets.'
        });
    }

    // Render insights list
    insights.forEach(ins => {
        const div = document.createElement('div');
        div.className = `insight-item ${ins.type}`;
        div.innerHTML = `
            <span class="insight-icon">${ins.icon}</span>
            <div class="insight-content">
                <h4>${ins.title}</h4>
                <p>${ins.desc}</p>
            </div>
        `;
        listFeed.appendChild(div);
    });
}

// --- Climate Quiz Logic ---
function initQuiz() {
    document.getElementById('btn-start-quiz').addEventListener('click', () => {
        STATE.quiz.currentIdx = 0;
        STATE.quiz.score = 0;
        STATE.quiz.active = true;
        
        document.getElementById('quiz-intro-screen').classList.add('d-none');
        document.getElementById('quiz-score-screen').classList.add('d-none');
        document.getElementById('quiz-question-screen').classList.remove('d-none');
        
        loadQuizQuestion();
    });

    document.getElementById('btn-next-question').addEventListener('click', () => {
        STATE.quiz.currentIdx++;
        if (STATE.quiz.currentIdx < QUIZ_DB.length) {
            loadQuizQuestion();
        } else {
            showQuizResults();
        }
    });

    document.getElementById('btn-restart-quiz').addEventListener('click', () => {
        document.getElementById('btn-start-quiz').click();
    });
}

function loadQuizQuestion() {
    const q = QUIZ_DB[STATE.quiz.currentIdx];
    
    // Update progress bar
    const pct = ((STATE.quiz.currentIdx) / QUIZ_DB.length) * 100;
    document.getElementById('quiz-progress').style.width = pct + '%';
    
    document.getElementById('quiz-question-num').textContent = `Question ${STATE.quiz.currentIdx + 1} of ${QUIZ_DB.length}`;
    document.getElementById('quiz-live-score').textContent = `Score: ${STATE.quiz.score}/${STATE.quiz.currentIdx}`;
    document.getElementById('quiz-question-text').textContent = q.question;
    
    const container = document.getElementById('quiz-options-container');
    container.innerHTML = '';
    
    document.getElementById('quiz-feedback-panel').classList.add('d-none');
    
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => handleQuizAnswer(idx, btn));
        container.appendChild(btn);
    });
}

function handleQuizAnswer(selectedIdx, clickedBtn) {
    const q = QUIZ_DB[STATE.quiz.currentIdx];
    const buttons = document.querySelectorAll('.quiz-option-btn');
    
    // Disable all options
    buttons.forEach(btn => btn.disabled = true);
    
    const feedbackPanel = document.getElementById('quiz-feedback-panel');
    const feedbackTitle = document.getElementById('quiz-feedback-title');
    const feedbackDesc = document.getElementById('quiz-feedback-desc');
    
    feedbackPanel.classList.remove('d-none');
    
    if (selectedIdx === q.correct) {
        clickedBtn.classList.add('correct');
        feedbackTitle.textContent = "Correct!";
        feedbackTitle.className = "feedback-indicator correct-color";
        STATE.quiz.score++;
    } else {
        clickedBtn.classList.add('wrong');
        // highlight correct one
        buttons[q.correct].classList.add('correct');
        feedbackTitle.textContent = "Incorrect";
        feedbackTitle.className = "feedback-indicator wrong-color";
    }
    
    feedbackDesc.textContent = q.explanation;
    
    // Update question progress bar to full if this was last question
    if (STATE.quiz.currentIdx === QUIZ_DB.length - 1) {
        document.getElementById('quiz-progress').style.width = '100%';
    }
}

function showQuizResults() {
    document.getElementById('quiz-question-screen').classList.add('d-none');
    document.getElementById('quiz-score-screen').classList.remove('d-none');
    
    document.getElementById('quiz-final-score').textContent = STATE.quiz.score;
    
    const emoji = document.getElementById('quiz-result-emoji');
    const msg = document.getElementById('quiz-result-message');
    
    if (STATE.quiz.score === QUIZ_DB.length) {
        emoji.textContent = '🏆';
        msg.textContent = "Perfect score! You've unlocked the special 'Green Scholar' eco-rank badge. You have a deep understanding of climate issues!";
        localStorage.setItem('ecosphere_quiz_perfect', 'true');
        // Update user badge directly
        updateDashboardUI();
    } else if (STATE.quiz.score >= 3) {
        emoji.textContent = '🌟';
        msg.textContent = "Great job! You have solid knowledge of emissions structures and mitigation techniques.";
    } else {
        emoji.textContent = '📖';
        msg.textContent = "Good try. Re-read the explanations to expand your understanding of footprint math and offset methodologies.";
    }
}

// --- GCP Configuration Code Viewer ---
function initGcpViewer() {
    const codeBlock = document.getElementById('gcp-code-block');
    const titleLabel = document.getElementById('gcp-file-title');
    const buttons = document.querySelectorAll('.config-picker-btn');

    const updateView = (fileKey, btn) => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        titleLabel.textContent = btn.textContent;
        codeBlock.textContent = GCP_CONFIG_VAULT[fileKey];
    };

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-file');
            updateView(key, btn);
        });
    });

    // Default to load Dockerfile
    if (buttons.length > 0) {
        updateView('dockerfile', buttons[0]);
    }
}

// --- Chart.js Rendering Methods ---
function renderCharts() {
    const transportT = STATE.emissions.transport / 1000;
    const energyT = STATE.emissions.energy / 1000;
    const dietT = STATE.emissions.diet / 1000;
    const wasteT = STATE.emissions.waste / 1000;

    // Render Pie Chart
    const pieCtx = document.getElementById('categoryChart').getContext('2d');
    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }

    categoryChartInstance = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: ['Transport', 'Energy', 'Diet & Food', 'Waste & Cons.'],
            datasets: [{
                data: [
                    Number(transportT.toFixed(2)), 
                    Number(energyT.toFixed(2)), 
                    Number(dietT.toFixed(2)), 
                    Number(wasteT.toFixed(2))
                ],
                backgroundColor: ['#38bdf8', '#fb923c', '#34d399', '#94a3b8'],
                borderWidth: 1,
                borderColor: '#1e2d4b'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
                }
            },
            cutout: '60%'
        }
    });

    // Render Timeline Line Chart
    const lineCtx = document.getElementById('historyChart').getContext('2d');
    if (historyChartInstance) {
        historyChartInstance.destroy();
    }

    // Default labels/data if no logs exist
    let labels = ['No Logs'];
    let actualData = [0];
    let targetData = [0];

    if (STATE.history.length > 0) {
        labels = STATE.history.map(h => h.date);
        actualData = STATE.history.map(h => h.total);
        
        // Target is standard target level defined currently
        const activeTarget = (transportT + energyT + dietT + wasteT) * (1 - (STATE.targetReductionPct / 100));
        targetData = STATE.history.map(() => Number(activeTarget.toFixed(2)));
    }

    historyChartInstance = new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Actual Footprint (t CO₂e)',
                    data: actualData,
                    borderColor: '#34d399',
                    backgroundColor: 'rgba(52, 211, 153, 0.1)',
                    fill: true,
                    tension: 0.3,
                    borderWidth: 2
                },
                {
                    label: 'Reduction Target Level',
                    data: targetData,
                    borderColor: '#f87171',
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0,
                    borderWidth: 1.5
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    ticks: { color: '#94a3b8', font: { size: 10 } }
                },
                y: {
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    ticks: { color: '#94a3b8', font: { size: 10 } },
                    title: { display: true, text: 'Tonnes CO₂e / Year', color: '#94a3b8' }
                }
            }
        }
    });
}

function updateHistoryChartTargetLine(targetVal) {
    if (historyChartInstance && STATE.history.length > 0) {
        const targetDatasetIdx = 1;
        historyChartInstance.data.datasets[targetDatasetIdx].data = STATE.history.map(() => Number(targetVal.toFixed(2)));
        historyChartInstance.update('none'); // silent update
    }
}
