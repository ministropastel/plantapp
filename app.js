// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {

    // --- Variables de Estado Global ---
    let myPlants = []; // Array para almacenar todas las plantas del usuario
    let currentPlantId = null; // ID de la planta seleccionada actualmente

    // --- Selectores del DOM (elementos principales) ---
    const setupScreen = document.getElementById('setup-screen');
    const mainApp = document.getElementById('main-app');
    const mainContent = document.getElementById('main-content');
    const plantSelector = document.getElementById('plant-selector');

    // --- Vistas de Contenido ---
    const contentViews = document.querySelectorAll('.content-view');

    // --- Botones de Navegación ---
    const navButtons = document.querySelectorAll('.nav-btn');

    // --- Botones de Acción ---
    const addFirstPlantBtn = document.getElementById('add-first-plant-btn');
    const addPlantBtn = document.getElementById('add-plant-btn');
    const deletePlantBtn = document.getElementById('delete-plant-btn');
    const assessAIButton = document.getElementById('assess-ai-btn');

    // --- Modal de IA ---
    const aiModal = document.getElementById('ai-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const aiLoading = document.getElementById('ai-loading');
    const aiResult = document.getElementById('ai-result');

    // --- Selectores de Datos del Dashboard ---
    const dataSoilMoisture = document.getElementById('data-soil-moisture');
    const dataWaterLevel = document.getElementById('data-water-level');
    const dataLight = document.getElementById('data-light');
    const dataAmbientTemp = document.getElementById('data-ambient-temp');
    const dataSoilTemp = document.getElementById('data-soil-temp');
    const dataEC = document.getElementById('data-ec');
    const generalStatus = document.getElementById('general-status');
    const statusEmoji = document.getElementById('status-emoji');

    // --- Selectores de Estado de la Planta ---
    const careInfo = document.getElementById('care-info');


    // ===================================================================
    // LÓGICA DE SIMULACIÓN (API FALSA Y SENSORES)
    // ===================================================================

    /**
     * BASE DE DATOS DE 8 PLANTAS REALES PARA SIMULACIÓN
     */
    const SIMULATED_PLANT_DB = [
        {
            name: "Monstera Deliciosa",
            care: "Le gusta la luz indirecta brillante y que su tierra se seque entre riegos. Evita el sol directo.",
            thresholds: { moisture: { min: 30, max: 60 }, light: { min: 1000, max: 10000 }, ambientTemp: { min: 18, max: 27 }, soilTemp: { min: 18, max: 24 }, ec: { min: 800, max: 1200 } }
        },
        {
            name: "Helecho de Boston",
            care: "Requiere alta humedad y luz indirecta media. Mantén el suelo constantemente húmedo, pero no empapado.",
            thresholds: { moisture: { min: 50, max: 80 }, light: { min: 500, max: 5000 }, ambientTemp: { min: 16, max: 24 }, soilTemp: { min: 16, max: 22 }, ec: { min: 500, max: 1000 } }
        },
        {
            name: "Suculenta (Echeveria)",
            care: "Necesita mucha luz (sol directo) y muy poca agua. Deja que la tierra se seque completamente entre riegos.",
            thresholds: { moisture: { min: 10, max: 30 }, light: { min: 15000, max: 40000 }, ambientTemp: { min: 15, max: 30 }, soilTemp: { min: 15, max: 28 }, ec: { min: 300, max: 800 } }
        },
        {
            name: "Ficus Lyrata",
            care: "Luz brillante e indirecta. Riego moderado, dejando secar la capa superior del sustrato. Es sensible a los cambios.",
            thresholds: { moisture: { min: 35, max: 65 }, light: { min: 8000, max: 20000 }, ambientTemp: { min: 18, max: 28 }, soilTemp: { min: 18, max: 26 }, ec: { min: 1000, max: 1500 } }
        },
        {
            name: "Orquídea (Phalaenopsis)",
            care: "Luz indirecta brillante. Regar a fondo y dejar que el sustrato (corteza) se seque casi por completo. Alta humedad ambiental.",
            thresholds: { moisture: { min: 20, max: 50 }, light: { min: 10000, max: 15000 }, ambientTemp: { min: 20, max: 30 }, soilTemp: { min: 20, max: 28 }, ec: { min: 200, max: 600 } }
        },
        {
            name: "Pothos (Epipremnum)",
            care: "Muy tolerante. Le va bien en luz baja a media indirecta. Dejar secar la tierra entre riegos.",
            thresholds: { moisture: { min: 25, max: 55 }, light: { min: 1000, max: 10000 }, ambientTemp: { min: 15, max: 30 }, soilTemp: { min: 15, max: 28 }, ec: { min: 600, max: 1100 } }
        },
        {
            name: "Cuna de Moisés",
            care: "Prefiere luz indirecta media y suelo constantemente húmedo. Te avisa 'dramáticamente' cuando tiene sed.",
            thresholds: { moisture: { min: 45, max: 75 }, light: { min: 500, max: 8000 }, ambientTemp: { min: 18, max: 26 }, soilTemp: { min: 18, max: 24 }, ec: { min: 700, max: 1300 } }
        },
        {
            name: "Cactus (Mammillaria)",
            care: "Mucho sol directo y riego muy escaso. Dejar secar la tierra por completo durante semanas entre riegos.",
            thresholds: { moisture: { min: 5, max: 25 }, light: { min: 20000, max: 50000 }, ambientTemp: { min: 18, max: 35 }, soilTemp: { min: 18, max: 30 }, ec: { min: 200, max: 700 } }
        }
    ];

    /**
     * SIMULACIÓN: Identifica una planta (simula la foto)
     * ¡AHORA SELECCIONA UNA PLANTA AL AZAR DE LA BASE DE DATOS!
     */
    const simulatePlantIdentification = () => {
        console.log("Simulando detección de planta con IA... seleccionando al azar.");
        return new Promise(resolve => {
            setTimeout(() => {
                // Selecciona un índice aleatorio de la base de datos
                const randomIndex = Math.floor(Math.random() * SIMULATED_PLANT_DB.length);
                const randomPlant = SIMULATED_PLANT_DB[randomIndex];

                // Crea una copia del objeto de la planta con un ID único
                const plantData = {
                    ...randomPlant, // Copia name, care, y thresholds
                    id: `plant_${Date.now()}` // Asigna un ID único
                };

                console.log("Planta identificada:", plantData.name);
                resolve(plantData);
            }, 1500); // Simula el tiempo de respuesta
        });
    };

    /**
     * SIMULACIÓN: Diagnóstico de la planta con IA
     * Genera el JSON {problema, recomendaciones, recomendaciones_generales}
     */
    const simulateAIDiagnosis = (plant) => {
        console.log(`Simulando diagnóstico para ${plant.name}...`);
        return new Promise(resolve => {
            setTimeout(() => {
                // Simulación de un problema
                const diagnosis = {
                    problema: "Posible exceso de riego y falta de luz.",
                    recomendaciones: `Reducir la frecuencia de riego. Dejar que los primeros 5cm de tierra se sequen. Mover la ${plant.name} a un lugar con más luz indirecta.`,
                    recomendaciones_generales: "Asegúrate de que la maceta tenga buen drenaje. Considera fertilizar una vez al mes."
                };
                console.log("Diagnóstico generado:", diagnosis);
                resolve(diagnosis);
            }, 2000);
        });
    };

    /**
     * SIMULACIÓN: Genera datos de sensores aleatorios
     */
    const simulateSensorData = (plant) => {
        const { thresholds } = plant;
        // Genera datos aleatorios "razonables" alrededor de los umbrales
        const data = {
            soilMoisture: Math.floor(Math.random() * (thresholds.moisture.max + 20) + (thresholds.moisture.min - 10)),
            waterLevel: Math.floor(Math.random() * 100),
            light: Math.floor(Math.random() * (thresholds.light.max + 2000) + (thresholds.light.min - 500)),
            ambientTemp: (Math.random() * (thresholds.ambientTemp.max + 5) + (thresholds.ambientTemp.min - 5)).toFixed(1),
            soilTemp: (Math.random() * (thresholds.soilTemp.max + 3) + (thresholds.soilTemp.min - 3)).toFixed(1),
            ec: Math.floor(Math.random() * (thresholds.ec.max + 300) + (thresholds.ec.min - 300)),
        };

        // Asegurarse que los datos no sean negativos
        data.soilMoisture = Math.max(0, data.soilMoisture);
        data.light = Math.max(0, data.light);
        data.ec = Math.max(0, data.ec);
        
        return data;
    };

    // ===================================================================
    // LÓGICA DE LA APLICACIÓN (Sin cambios desde la simulación anterior)
    // ===================================================================

    /**
     * Inicialización de la App
     */
    const initialize = () => {
        loadPlants();
        if (myPlants.length === 0) {
            setupScreen.classList.remove('hidden');
            mainApp.classList.add('hidden');
        } else {
            setupScreen.classList.add('hidden');
            mainApp.classList.remove('hidden');
            currentPlantId = myPlants[0].id;
            updatePlantSelector();
            renderCurrentPlantData();
        }

        navButtons.forEach(button => {
            button.addEventListener('click', handleNavigation);
        });

        addFirstPlantBtn.addEventListener('click', addNewPlant);
        addPlantBtn.addEventListener('click', addNewPlant);
        deletePlantBtn.addEventListener('click', deleteCurrentPlant);
        plantSelector.addEventListener('change', handlePlantChange);
        
        assessAIButton.addEventListener('click', runAIDiagnosis);
        closeModalBtn.addEventListener('click', () => aiModal.classList.add('hidden'));
    };

    /**
     * Maneja el clic en la navegación inferior
     */
    const handleNavigation = (e) => {
        const targetView = e.currentTarget.dataset.view;
        contentViews.forEach(view => view.classList.add('hidden'));
        document.getElementById(targetView).classList.remove('hidden');
        navButtons.forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
    };

    /**
     * Añade una nueva planta (simulado)
     */
    const addNewPlant = async () => {
        alert("Simulación: Detectando planta con IA...");
        
        const newPlant = await simulatePlantIdentification();
        
        myPlants.push(newPlant);
        currentPlantId = newPlant.id;
        
        savePlants();
        updatePlantSelector();
        renderCurrentPlantData();

        setupScreen.classList.add('hidden');
        mainApp.classList.remove('hidden');
    };

    /**
     * Elimina la planta actualmente seleccionada
     */
    const deleteCurrentPlant = () => {
        if (!confirm(`¿Estás seguro de que quieres eliminar "${getCurrentPlant().name}"?`)) {
            return;
        }

        myPlants = myPlants.filter(plant => plant.id !== currentPlantId);
        savePlants();

        if (myPlants.length === 0) {
            currentPlantId = null;
            initialize();
        } else {
            currentPlantId = myPlants[0].id;
            updatePlantSelector();
            renderCurrentPlantData();
        }
    };

    /**
     * Renderiza los datos de la planta actual en toda la UI
     */
    const renderCurrentPlantData = () => {
        const plant = getCurrentPlant();
        if (!plant) return;

        const sensorData = simulateSensorData(plant);

        dataSoilMoisture.textContent = `${sensorData.soilMoisture}%`;
        dataWaterLevel.textContent = `${sensorData.waterLevel}%`;
        dataLight.textContent = `${sensorData.light} lux`;
        dataAmbientTemp.textContent = `${sensorData.ambientTemp}°C`;
        dataSoilTemp.textContent = `${sensorData.soilTemp}°C`;
        dataEC.textContent = `${sensorData.ec} µS/cm`;

        if (sensorData.soilMoisture < plant.thresholds.moisture.min) {
            generalStatus.textContent = "¡Necesito agua!";
            statusEmoji.textContent = "🥵";
        } else if (sensorData.soilMoisture > plant.thresholds.moisture.max) {
            generalStatus.textContent = "Demasiada agua";
            statusEmoji.textContent = "🤢";
        } else {
            generalStatus.textContent = "Humedad perfecta";
            statusEmoji.textContent = "😊";
        }

        careInfo.textContent = plant.care;
    };

    /**
     * Ejecuta el diagnóstico de IA (Simulado)
     */
    const runAIDiagnosis = async () => {
        const plant = getCurrentPlant();
        
        aiModal.classList.remove('hidden');
        aiResult.classList.add('hidden');
        aiLoading.classList.remove('hidden');

        const diagnosis = await simulateAIDiagnosis(plant);
        
        document.getElementById('diag-problema').textContent = diagnosis.problema;
        document.getElementById('diag-recomendaciones').textContent = diagnosis.recomendaciones;
        document.getElementById('diag-generales').textContent = diagnosis.recomendaciones_generales;
        
        aiLoading.classList.add('hidden');
        aiResult.classList.remove('hidden');
    };

    // ===================================================================
    // FUNCIONES DE UTILIDAD (Manejo de Estado y LocalStorage)
    // ===================================================================

    const savePlants = () => {
        localStorage.setItem('myPlants', JSON.stringify(myPlants));
    };

    const loadPlants = () => {
        const plantsFromStorage = localStorage.getItem('myPlants');
        myPlants = plantsFromStorage ? JSON.parse(plantsFromStorage) : [];
    };

    const getCurrentPlant = () => {
        return myPlants.find(plant => plant.id === currentPlantId);
    };

    const updatePlantSelector = () => {
        plantSelector.innerHTML = '';
        myPlants.forEach(plant => {
            const option = document.createElement('option');
            option.value = plant.id;
            option.textContent = `🪴 ${plant.name}`;
            if (plant.id === currentPlantId) {
                option.selected = true;
            }
            plantSelector.appendChild(option);
        });
    };

    const handlePlantChange = (e) => {
        currentPlantId = e.target.value;
        renderCurrentPlantData();
    };


    // --- Iniciar la aplicación ---
    initialize();

    // Iniciar un intervalo para refrescar los datos simulados
    setInterval(() => {
        if (myPlants.length > 0) {
            renderCurrentPlantData();
        }
    }, 5000); // Refresca cada 5 segundos
});