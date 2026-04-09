"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // ================= DONNÉES & ÉTAT =================
  const VILLES = ["NDJAMENA", "SARH", "KOUMRA", "DOBA", "MOUNDOU", "KELO", "BONGOR", "GUELENDENG", "MONGO"];
  
  const DEFAULT_TARIFS = [
    { depart: 'NDJAMENA', arrivee: 'SARH', prix: 30000, duree: '8h', distance: '650 km' },
    { depart: 'NDJAMENA', arrivee: 'KOUMRA', prix: 29000, duree: '7h30', distance: '600 km' },
    { depart: 'NDJAMENA', arrivee: 'DOBA', prix: 27000, duree: '6h30', distance: '520 km' },
    { depart: 'NDJAMENA', arrivee: 'MOUNDOU', prix: 25000, duree: '6h', distance: '480 km' },
    { depart: 'NDJAMENA', arrivee: 'KELO', prix: 20000, duree: '5h', distance: '400 km' },
    { depart: 'NDJAMENA', arrivee: 'BONGOR', prix: 17000, duree: '4h', distance: '320 km' },
    { depart: 'NDJAMENA', arrivee: 'GUELENDENG', prix: 10500, duree: '3h', distance: '240 km' }
  ];

  // Gestionnaire de stockage local
  const Store = {
    getTarifs() {
      const stored = localStorage.getItem('express_tarifs_elite');
      return stored ? JSON.parse(stored) : [...DEFAULT_TARIFS];
    },
    saveTarifs(tarifs) {
      localStorage.setItem('express_tarifs_elite', JSON.stringify(tarifs));
    },
    getReservations() {
      return JSON.parse(localStorage.getItem('express_reservations') || '[]');
    },
    addReservation(res) {
      const reservations = this.getReservations();
      reservations.push(res);
      localStorage.setItem('express_reservations', JSON.stringify(reservations));
    }
  };

  let tarifsActuels = Store.getTarifs();

  // ================= INTERFACE UTILISATEUR =================
  
  // 1. Initialiser le Loader et les dates
  const initUI = () => {
    setTimeout(() => {
      const loader = document.getElementById('pageLoader');
      loader.classList.add('loader-hidden');
      setTimeout(() => loader.remove(), 500); // Nettoyage du DOM
    }, 600);

    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('dateInput');
    dateInput.setAttribute('min', today);
    dateInput.value = today;
  };

  // 2. Remplir les Selects dynamiquement
  const populateSelects = () => {
    const depSelect = document.getElementById('departSelect');
    const arrSelect = document.getElementById('arriveeSelect');
    
    VILLES.forEach(ville => {
      depSelect.add(new Option(ville, ville));
      arrSelect.add(new Option(ville, ville));
    });
    depSelect.value = 'NDJAMENA';
  };

  // 3. Rendu du Tableau des Tarifs et des Statistiques
  const renderTarifs = () => {
    const tbody = document.getElementById('tarifBody');
    const statsDiv = document.getElementById('statsContainer');
    
    tbody.innerHTML = tarifsActuels.map(t => `
      <tr data-arrivee="${t.arrivee}">
        <td><strong>${t.depart} <i class="fas fa-arrow-right" style="color:var(--accent); font-size:0.8em; margin:0 5px;"></i> ${t.arrivee}</strong></td>
        <td>${t.distance}</td>
        <td>${t.duree}</td>
        <td><span class="price-badge" title="Double-cliquez pour modifier">${t.prix.toLocaleString('fr-FR')} FCFA</span></td>
        <td><button class="btn-sm btn-reserver" data-arrivee="${t.arrivee}"><i class="fas fa-ticket-alt"></i> Réserver</button></td>
      </tr>
    `).join('');

    // Calcul des statistiques
    const prixArray = tarifsActuels.map(t => t.prix);
    if(prixArray.length > 0) {
      const min = Math.min(...prixArray);
      const max = Math.max(...prixArray);
      const avg = Math.round(prixArray.reduce((a,b) => a+b, 0) / prixArray.length);
      
      statsDiv.innerHTML = `
        <div class="stat-tile"><i class="fas fa-arrow-down"></i><h3>${min.toLocaleString('fr-FR')} F</h3><p>Prix Minimum</p></div>
        <div class="stat-tile"><i class="fas fa-arrow-up"></i><h3>${max.toLocaleString('fr-FR')} F</h3><p>Prix Maximum</p></div>
        <div class="stat-tile"><i class="fas fa-bullseye"></i><h3>${avg.toLocaleString('fr-FR')} F</h3><p>Prix Moyen</p></div>
        <div class="stat-tile"><i class="fas fa-map-signs"></i><h3>${tarifsActuels.length}</h3><p>Lignes Actives</p></div>
      `;
    }
  };

  // 4. Rendu des Agences
  const renderAgences = () => {
    const grid = document.getElementById('agencesGrid');
    grid.innerHTML = VILLES.map(ville => `
      <div class="agence-card" data-ville="${ville}">
        <div class="agence-img"><i class="fas fa-building"></i></div>
        <div class="agence-info">
          <h3 style="color:var(--primary); margin-bottom:5px;">${ville}</h3>
          <p style="color:var(--text-muted); font-size:0.9rem;">
            <i class="fas fa-map-marker-alt"></i> ${ville === 'NDJAMENA' ? 'Agence Centrale' : 'Agence Régionale'}
          </p>
        </div>
      </div>
    `).join('');
  };

  // 5. Système de Notification (Toast)
  const showToast = (message, isSuccess = true) => {
    const icon = isSuccess ? 'fa-check-circle' : 'fa-exclamation-circle';
    const color = isSuccess ? 'var(--gold)' : '#ef4444';
    
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.style.borderLeftColor = color;
    toast.innerHTML = `<i class="fas ${icon}" style="margin-right:10px; color:${color};"></i> ${message}`;
    
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideInUp 0.4s reverse forwards';
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  };

  // ================= ÉVÉNEMENTS =================

  // Gestion du Header au Scroll
  window.addEventListener('scroll', () => {
    const header = document.getElementById('mainHeader');
    header.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Menu Mobile Toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  mobileBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const icon = mobileBtn.querySelector('i');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-times');
  });

  // Soumission du Formulaire de Recherche
  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const dep = document.getElementById('departSelect').value;
    const arr = document.getElementById('arriveeSelect').value;
    const date = document.getElementById('dateInput').value;
    const places = document.getElementById('placesInput').value;
    const feedback = document.getElementById('searchFeedback');

    if (dep === arr) {
      showToast("Le départ et l'arrivée doivent être différents.", false);
      return;
    }

    const trajet = tarifsActuels.find(t => t.depart === dep && t.arrivee === arr);
    
    if (trajet) {
      const prixTotal = trajet.prix * places;
      feedback.innerHTML = `
        <div style="background:#e8f5e9; color:#1b5e20; padding:15px; border-radius:12px; margin-top:15px; border:1px solid #c8e6c9;">
          <strong><i class="fas fa-check-circle"></i> Trajet disponible !</strong><br>
          Tarif unitaire : ${trajet.prix.toLocaleString()} FCFA <br>
          Total (${places} place/s) : <strong>${prixTotal.toLocaleString()} FCFA</strong>
        </div>
      `;
      
      Store.addReservation({ id: Date.now(), depart: dep, arrivee: arr, date, places, prixTotal });
      showToast(`Réservation confirmée pour ${arr} !`);
    } else {
      feedback.innerHTML = `
        <div style="background:#ffebee; color:#b71c1c; padding:15px; border-radius:12px; margin-top:15px; border:1px solid #ffcdd2;">
          <i class="fas fa-info-circle"></i> Aucun trajet direct trouvé pour cet itinéraire.
        </div>
      `;
    }
  });

  // Délégation d'événements (Clics sur Tableaux et Agences)
  document.addEventListener('click', (e) => {
    // Bouton "Réserver" dans le tableau
    if (e.target.closest('.btn-reserver')) {
      const btn = e.target.closest('.btn-reserver');
      document.getElementById('departSelect').value = 'NDJAMENA';
      document.getElementById('arriveeSelect').value = btn.dataset.arrivee;
      window.scrollTo({ top: document.getElementById('reservation').offsetTop - 100, behavior: 'smooth' });
      showToast(`Itinéraire vers ${btn.dataset.arrivee} sélectionné.`);
    }

    // Clic sur une carte Agence
    if (e.target.closest('.agence-card')) {
      const ville = e.target.closest('.agence-card').dataset.ville;
      document.getElementById('departSelect').value = 'NDJAMENA';
      document.getElementById('arriveeSelect').value = ville;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Agence de ${ville} sélectionnée pour le trajet.`);
    }
  });

  // Édition des tarifs (Double-clic sur une ligne)
  document.getElementById('tarifBody').addEventListener('dblclick', (e) => {
    const row = e.target.closest('tr');
    if (!row) return;

    const arrivee = row.dataset.arrivee;
    const trajet = tarifsActuels.find(t => t.arrivee === arrivee);

    if (trajet) {
      const nouveauPrix = prompt(`[Mode Admin] Modifier le prix pour N'Djamena -> ${arrivee} (FCFA) :`, trajet.prix);
      if (nouveauPrix !== null && !isNaN(nouveauPrix) && nouveauPrix.trim() !== '') {
        trajet.prix = parseInt(nouveauPrix, 10);
        Store.saveTarifs(tarifsActuels);
        renderTarifs();
        showToast(`Tarif mis à jour : ${trajet.prix.toLocaleString()} FCFA`);
      }
    }
  });

  // Réinitialisation des tarifs
  document.getElementById('resetTarifsBtn').addEventListener('click', () => {
    if(confirm("Voulez-vous vraiment restaurer les tarifs par défaut ?")) {
      tarifsActuels = [...DEFAULT_TARIFS];
      Store.saveTarifs(tarifsActuels);
      renderTarifs();
      showToast("Les tarifs ont été réinitialisés.");
    }
  });

  // Boutons de simulation de compte
  document.getElementById('clientBtn').addEventListener('click', (e) => {
    e.preventDefault();
    const count = Store.getReservations().length;
    showToast(`Espace Client : Vous avez ${count} réservation(s) en historique.`);
  });

  document.getElementById('adminBtn').addEventListener('click', (e) => {
    e.preventDefault();
    showToast("Mode Administrateur actif. Double-cliquez sur les prix pour les modifier.");
  });

  // ================= DÉMARRAGE =================
  initUI();
  populateSelects();
  renderTarifs();
  renderAgences();
});
