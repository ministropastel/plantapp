document.addEventListener('DOMContentLoaded', () => {

    // --- Variables de Estado Global ---
    let myPlants = [];
    let currentPlantId = null;

    // --- Selectores DOM ---
    const setupScreen = document.getElementById('setup-screen');
    const mainApp = document.getElementById('main-app');
    const plantSelector = document.getElementById('plant-selector');
    const contentViews = document.querySelectorAll('.content-view');
    const navButtons = document.querySelectorAll('.nav-btn');
    const notificationContainer = document.getElementById('notification-container');

    // Botones
    const addFirstPlantBtn = document.getElementById('add-first-plant-btn');
    const addPlantBtn = document.getElementById('add-plant-btn');
    const deletePlantBtn = document.getElementById('delete-plant-btn');
    const assessAIButton = document.getElementById('assess-ai-btn');
    const recoverPlantBtn = document.getElementById('recover-plant-btn');
    
    // Perfil
    const goToProfileBtn = document.getElementById('go-to-profile-btn');
    const backToSettingsBtn = document.getElementById('back-to-settings-btn');

    // Dashboard Data
    const dataSoilMoisture = document.getElementById('data-soil-moisture');
    const dataWaterLevel = document.getElementById('data-water-level');
    const dataLight = document.getElementById('data-light');
    const dataAmbientTemp = document.getElementById('data-ambient-temp');
    const dataSoilTemp = document.getElementById('data-soil-temp');
    const dataEC = document.getElementById('data-ec');
    const generalStatus = document.getElementById('general-status');
    const statusEmoji = document.getElementById('status-emoji');
    const careInfo = document.getElementById('care-info');

    // Modal
    const aiModal = document.getElementById('ai-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const aiLoading = document.getElementById('ai-loading');
    const aiResult = document.getElementById('ai-result');

    // Base de Datos Simulada
    const SIMULATED_PLANT_DB = [
        { name: "Monstera Deliciosa", care: "Luz indirecta. Dejar secar tierra.", thresholds: { moisture: { min: 30, max: 60 }, light: { min: 1000, max: 10000 }, ambientTemp: { min: 18, max: 27 }, soilTemp: { min: 18, max: 24 }, ec: { min: 800, max: 1200 } } },
        { name: "Helecho de Boston", care: "Alta humedad. Suelo húmedo.", thresholds: { moisture: { min: 50, max: 80 }, light: { min: 500, max: 5000 }, ambientTemp: { min: 16, max: 24 }, soilTemp: { min: 16, max: 22 }, ec: { min: 500, max: 1000 } } },
        { name: "Suculenta", care: "Mucho sol. Poca agua.", thresholds: { moisture: { min: 10, max: 30 }, light: { min: 15000, max: 40000 }, ambientTemp: { min: 15, max: 30 }, soilTemp: { min: 15, max: 28 }, ec: { min: 300, max: 800 } } },
        { name: "Cuna de Moisés", care: "Sombra parcial. Mucha agua.", thresholds: { moisture: { min: 45, max: 75 }, light: { min: 500, max: 8000 }, ambientTemp: { min: 18, max: 26 }, soilTemp: { min: 18, max: 24 }, ec: { min: 700, max: 1300 } } }
    ];

    // ===================================================================
    // LÓGICA PRINCIPAL
    // ===================================================================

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
            updateProfilePage();
        }
        setupEventListeners();
    };

    const setupEventListeners = () => {
        // Usamos un loop para asegurar que los eventos no se dupliquen
        navButtons.forEach(btn => {
            btn.removeEventListener('click', handleNavigation); // Limpieza preventiva
            btn.addEventListener('click', handleNavigation);
        });

        if(addFirstPlantBtn) addFirstPlantBtn.onclick = addNewPlant; // Asignación directa para evitar duplicados
        if(addPlantBtn) addPlantBtn.onclick = addNewPlant;
        
        if(deletePlantBtn) deletePlantBtn.onclick = deleteCurrentPlant;
        if(plantSelector) plantSelector.onchange = handlePlantChange;
        
        if(assessAIButton) assessAIButton.onclick = runAIDiagnosis;
        if(closeModalBtn) closeModalBtn.onclick = () => aiModal.classList.add('hidden');
        
        if(goToProfileBtn) goToProfileBtn.onclick = () => {
            document.querySelectorAll('.content-view').forEach(v => v.classList.add('hidden'));
            document.getElementById('profile-view').classList.remove('hidden');
        };
        
        if(backToSettingsBtn) backToSettingsBtn.onclick = () => {
            document.querySelectorAll('.content-view').forEach(v => v.classList.add('hidden'));
            document.getElementById('settings-view').classList.remove('hidden');
        };
        
        if(recoverPlantBtn) recoverPlantBtn.onclick = recoverPlant;
    };

    /**
     * Identifica planta y establece valores iniciales (CORREGIDO)
     */
    const addNewPlant = async () => {
        // Intentar pedir permiso de forma segura (sin bloquear la app)
        try {
            if ("Notification" in window && Notification.permission !== "granted") {
                // No usamos 'await' aquí para que no bloquee la ejecución si el usuario tarda en responder
                Notification.requestPermission(); 
            }
        } catch (e) {
            console.log("Error al pedir notificaciones (ignorable):", e);
        }

        alert("Simulación: Detectando planta con IA...");
        
        // Simular retardo de proceso
        await new Promise(r => setTimeout(r, 1000));

        // Selección Aleatoria Segura
        if (SIMULATED_PLANT_DB.length === 0) {
            alert("Error: Base de datos vacía"); 
            return;
        }

        const randomIndex = Math.floor(Math.random() * SIMULATED_PLANT_DB.length);
        const randomPlant = SIMULATED_PLANT_DB[randomIndex];

        const t = randomPlant.thresholds;
        const initialSensors = {
            soilMoisture: Math.floor((t.moisture.min + t.moisture.max) / 2),
            waterLevel: 100,
            light: Math.floor((t.light.min + t.light.max) / 2),
            ambientTemp: ((t.ambientTemp.min + t.ambientTemp.max) / 2).toFixed(1),
            soilTemp: ((t.soilTemp.min + t.soilTemp.max) / 2).toFixed(1),
            ec: Math.floor((t.ec.min + t.ec.max) / 2)
        };

        const newPlant = {
            ...randomPlant,
            id: `plant_${Date.now()}`,
            currentData: initialSensors,
            lastNotificationTime: 0 
        };

        myPlants.push(newPlant);
        currentPlantId = newPlant.id;
        savePlants();
        
        updatePlantSelector();
        renderCurrentPlantData();
        updateProfilePage();

        // Cambio de pantalla
        setupScreen.classList.add('hidden');
        mainApp.classList.remove('hidden');
    };

    // --- (El resto de funciones sigue igual, pero las incluyo para asegurar integridad) ---

    const updateSensorData = (plant) => {
        let data = plant.currentData;

        // Decadencia simulada
        data.soilMoisture -= (Math.random() * 2.5 + 1); 
        data.waterLevel -= (Math.random() * 2.0 + 0.5);
        data.ec -= (Math.random() * 15 + 5);
        data.light += (Math.floor(Math.random() * 1000) - 500);
        let tempChange = (Math.random() * 1) - 0.5;
        data.ambientTemp = (parseFloat(data.ambientTemp) + tempChange).toFixed(1);
        data.soilTemp = (parseFloat(data.soilTemp) + (tempChange * 0.5)).toFixed(1);

        if(data.soilMoisture < 0) data.soilMoisture = 0;
        if(data.waterLevel < 0) data.waterLevel = 0;
        if(data.ec < 0) data.ec = 0;
        if(data.light < 0) data.light = 0;

        plant.currentData = data;
        savePlants();
        
        return data;
    };

    const checkHealthAndNotify = (plant, data) => {
        const t = plant.thresholds;
        let issues = [];

        if (data.soilMoisture < t.moisture.min) issues.push(`¡Sedienta! Humedad al ${Math.floor(data.soilMoisture)}%`);
        if (data.waterLevel < 20) issues.push(`Tanque casi vacío (${Math.floor(data.waterLevel)}%)`);
        if (data.ec < t.ec.min) issues.push(`Necesita abono`);

        if (issues.length > 0) {
            generalStatus.textContent = "Atención requerida";
            generalStatus.style.color = "var(--danger)";
            statusEmoji.textContent = "🥀";
            
            if (document.getElementById('notification-container').children.length === 0) {
                showToast(`⚠️ ${plant.name}: ${issues[0]}`, 'warning');
            }

            const now = Date.now();
            const timeSinceLast = now - (plant.lastNotificationTime || 0);
            
            if (timeSinceLast > 60000) { 
                sendSystemNotification("¡Alerta de Planta! 🚨", `${plant.name}: ${issues[0]}. Toca para abrir la app.`);
                plant.lastNotificationTime = now;
                savePlants();
            }

        } else {
            generalStatus.textContent = "Saludable";
            generalStatus.style.color = "var(--dark-green)";
            statusEmoji.textContent = "😊";
        }
    };

    const showToast = (message, type = 'danger') => {
        const notif = document.createElement('div');
        notif.className = `toast ${type}`;
        notif.innerHTML = `<span class="material-symbols-outlined">warning</span><span>${message}</span>`;
        notificationContainer.appendChild(notif);
        setTimeout(() => {
            notif.style.opacity = '0';
            setTimeout(() => notif.remove(), 500);
        }, 4000);
    };

    const sendSystemNotification = (title, body) => {
        try {
            if ("Notification" in window && Notification.permission === "granted") {
                const notification = new Notification(title, {
                    body: body,
                    icon: 'https://cdn-icons-png.flaticon.com/512/628/628283.png'
                });
                notification.onclick = function() { window.focus(); this.close(); };
            }
        } catch (e) {
            console.error("Error al enviar notificación nativa:", e);
        }
    };

    const recoverPlant = () => {
        const plant = getCurrentPlant();
        if(!plant) return;
        const t = plant.thresholds;
        
        plant.currentData.soilMoisture = Math.floor((t.moisture.min + t.moisture.max) / 2);
        plant.currentData.waterLevel = 100;
        plant.currentData.ec = Math.floor((t.ec.min + t.ec.max) / 2);
        plant.currentData.ambientTemp = ((t.ambientTemp.min + t.ambientTemp.max) / 2).toFixed(1);
        plant.lastNotificationTime = 0; 

        savePlants();
        renderCurrentPlantData();
        showToast(`✅ ${plant.name} ha sido atendida.`, 'success');
        document.querySelectorAll('.nav-btn')[0].click();
    };

    const renderCurrentPlantData = () => {
        const plant = getCurrentPlant();
        if (!plant) return;
        const data = updateSensorData(plant);
        checkHealthAndNotify(plant, data);

        dataSoilMoisture.textContent = `${Math.floor(data.soilMoisture)}%`;
        dataWaterLevel.textContent = `${Math.floor(data.waterLevel)}%`;
        dataLight.textContent = `${Math.floor(data.light)} lux`;
        dataAmbientTemp.textContent = `${data.ambientTemp}°C`;
        dataSoilTemp.textContent = `${data.soilTemp}°C`;
        dataEC.textContent = `${Math.floor(data.ec)} µS/cm`;
        careInfo.textContent = plant.care;
    };

    const updateProfilePage = () => {
        const plant = getCurrentPlant();
        if (!plant) return;
        const t = plant.thresholds;
        document.getElementById('profile-plant-name').textContent = plant.name;
        document.getElementById('profile-plant-care').textContent = plant.care;
        document.getElementById('profile-moisture').textContent = `${t.moisture.min} - ${t.moisture.max}%`;
        document.getElementById('profile-light').textContent = `${t.light.min} - ${t.light.max} lux`;
        document.getElementById('profile-ambient-temp').textContent = `${t.ambientTemp.min} - ${t.ambientTemp.max}°C`;
        document.getElementById('profile-soil-temp').textContent = `${t.soilTemp.min} - ${t.soilTemp.max}°C`;
        document.getElementById('profile-ec').textContent = `${t.ec.min} - ${t.ec.max} µS/cm`;
    };

    const runAIDiagnosis = async () => {
        const plant = getCurrentPlant();
        aiModal.classList.remove('hidden');
        aiResult.classList.add('hidden');
        aiLoading.classList.remove('hidden');
        await new Promise(r => setTimeout(r, 2000));
        
        const data = plant.currentData;
        const t = plant.thresholds;
        let problema = "La planta se ve saludable.";
        let recomendaciones = "Sigue así.";
        
        if(data.soilMoisture < t.moisture.min) {
            problema = "Deshidratación severa detectada.";
            recomendaciones = "Riega inmediatamente hasta que el sustrato esté húmedo.";
        } else if (data.ec < t.ec.min) {
            problema = "Deficiencia de nutrientes.";
            recomendaciones = "Aplica fertilizante líquido en el próximo riego.";
        }

        document.getElementById('diag-problema').textContent = problema;
        document.getElementById('diag-recomendaciones').textContent = recomendaciones;
        document.getElementById('diag-generales').textContent = "Revisa las gráficas periódicamente.";
        aiLoading.classList.add('hidden');
        aiResult.classList.remove('hidden');
    };

    const handleNavigation = (e) => {
        const targetView = e.currentTarget.dataset.view;
        contentViews.forEach(view => view.classList.add('hidden'));
        document.getElementById(targetView).classList.remove('hidden');
        navButtons.forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
    };

    const handlePlantChange = (e) => {
        currentPlantId = e.target.value;
        renderCurrentPlantData();
        updateProfilePage();
    };

    const savePlants = () => localStorage.setItem('myPlants', JSON.stringify(myPlants));
    const loadPlants = () => {
        const s = localStorage.getItem('myPlants');
        myPlants = s ? JSON.parse(s) : [];
    };
    const getCurrentPlant = () => myPlants.find(p => p.id === currentPlantId);
    const deleteCurrentPlant = () => {
        if(confirm("¿Eliminar planta?")) {
            myPlants = myPlants.filter(p => p.id !== currentPlantId);
            savePlants();
            myPlants.length === 0 ? (currentPlantId = null, initialize()) : (currentPlantId = myPlants[0].id, updatePlantSelector(), renderCurrentPlantData());
        }
    };
    const updatePlantSelector = () => {
        plantSelector.innerHTML = '';
        myPlants.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = `🪴 ${p.name}`;
            if(p.id === currentPlantId) opt.selected = true;
            plantSelector.appendChild(opt);
        });
    };

    initialize();
    setInterval(() => { if (myPlants.length > 0) renderCurrentPlantData(); }, 5000);
});