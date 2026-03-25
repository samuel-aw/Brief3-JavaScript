// Clé localStorage
const CLE_STORAGE = 'courses';



const inputNom        = document.getElementById('inputNom');
const inputCategorie  = document.getElementById('inputCategorie');
const inputQuantite   = document.getElementById('inputQuantite');
const inputUnite      = document.getElementById('inputUnite');
const editId          = document.getElementById('editId');
const btnSauvegarder  = document.getElementById('btnSauvegarder');
const btnAnnuler      = document.getElementById('btnAnnuler');
const titreFormulaire = document.getElementById('titre-formulaire');
const messageErreur   = document.getElementById('messageErreur');

const inputRecherche   = document.getElementById('recherche');
const filtreCategorie  = document.getElementById('filtreCategorie');
const filtreStatut     = document.getElementById('filtreStatut');
const btnReset         = document.getElementById('btnReset');
const btnViderListe    = document.getElementById('btnViderListe');

const tbody           = document.getElementById('corps-tableau');
const messageVide     = document.getElementById('messageVide');
const compteurEl      = document.getElementById('compteur');
const compteurAchetes = document.getElementById('compteurAchetes');


// LocalStorage : lecture / écriture

/*Charge la liste depuis localStorage (retourne [] si vide)*/
function chargerProduits() {
    const donnees = localStorage.getItem(CLE_STORAGE);
    return donnees ? JSON.parse(donnees) : [];
}

/*Sauvegarde la liste dans localStorage*/
function sauvegarderProduits(liste) {
    localStorage.setItem(CLE_STORAGE, JSON.stringify(liste));
}


// Affichage

/*Applique les filtres actifs et affiche les produits qui correspondent*/
function afficherProduits() {
    const liste        = chargerProduits();
    const motCle       = inputRecherche.value.trim().toLowerCase();
    const catFiltre    = filtreCategorie.value;
    const statutFiltre = filtreStatut.value;   // "", "true" ou "false"

    // filter : on garde uniquement les produits qui passent tous les filtres
    const filtres = liste.filter(p => {
        const correspondNom      = p.nom.toLowerCase().includes(motCle);
        const correspondCat      = catFiltre === '' || p.categorie === catFiltre;
        const correspondStatut   = statutFiltre === '' || String(p.achete) === statutFiltre;
        return correspondNom && correspondCat && correspondStatut;
    });

    // Affichage vide
    if (filtres.length === 0) {
        tbody.innerHTML = '';
        messageVide.classList.remove('hidden');
    } else {
        messageVide.classList.add('hidden');

        // map : on transforme chaque produit en ligne HTML
        tbody.innerHTML = filtres.map(p => `
      <tr class="${p.achete ? 'achete' : ''}">
        <td>
          <input type="checkbox" ${p.achete ? 'checked' : ''}
            onchange="toggleAchete(${p.id})" />
        </td>
        <td>${p.nom}</td>
        <td>${p.categorie}</td>
        <td>${p.quantite} ${p.unite}</td>
        <td>
          <button onclick="preparerModification(${p.id})">Modifier</button>
          <button onclick="supprimerProduit(${p.id})">Supprimer</button>
        </td>
      </tr>
    `).join('');
    }

    // Mise à jour du résumé (reduce pour compter les produits achetés)
    const totalAffiche = filtres.length;
    const totalAchetes = filtres.reduce((acc, p) => acc + (p.achete ? 1 : 0), 0);
    compteurEl.textContent      = `${totalAffiche} produit(s) affiché(s)`;
    compteurAchetes.textContent = `${totalAchetes} / ${totalAffiche} acheté(s)`;
}


// Validation du formulaire

/*Vérifie que les champs obligatoires sont remplis.
 *Retourne true si tout est valide et false sinon.*/
function validerFormulaire() {
    const nom      = inputNom.value.trim();
    const categorie = inputCategorie.value;
    const quantite  = parseInt(inputQuantite.value);

    if (!nom) {
        afficherErreur('Le nom du produit est obligatoire.');
        return false;
    }
    if (!categorie) {
        afficherErreur('Veuillez choisir une catégorie.');
        return false;
    }
    if (isNaN(quantite) || quantite < 1) {
        afficherErreur('La quantité doit être un nombre supérieur à 0.');
        return false;
    }

    cacherErreur();
    return true;
}

function afficherErreur(message) {
    messageErreur.textContent = message;
    messageErreur.classList.remove('hidden');
}

function cacherErreur() {
    messageErreur.textContent = '';
    messageErreur.classList.add('hidden');
}


// Ajout d'un produit

btnSauvegarder.addEventListener('click', () => {
    if (!validerFormulaire()) return;

    const liste = chargerProduits();
    const idEnCours = editId.value;

    if (idEnCours) {
        // Mode modification
        const index = liste.findIndex(p => p.id === parseInt(idEnCours));
        if (index !== -1) {
            liste[index].nom       = inputNom.value.trim();
            liste[index].categorie = inputCategorie.value;
            liste[index].quantite  = parseInt(inputQuantite.value);
            liste[index].unite     = inputUnite.value.trim() || 'pièce(s)';
        }
        reinitialiserFormulaire();
    } else {
        // Mode ajout
        const nouveauProduit = {
            id:        Date.now(),           // identifiant unique basé sur le timestamp
            nom:       inputNom.value.trim(),
            categorie: inputCategorie.value,
            quantite:  parseInt(inputQuantite.value),
            unite:     inputUnite.value.trim() || 'pièce(s)',
            achete:    false
        };
        liste.push(nouveauProduit);
        reinitialiserFormulaire();
    }

    sauvegarderProduits(liste);
    afficherProduits();
});


// Suppression d'un produit

/*Supprime le produit dont l'id est passé en paramètre*/
function supprimerProduit(id) {
    if (!confirm('Supprimer ce produit ?')) return;
    const liste = chargerProduits().filter(p => p.id !== id);
    sauvegarderProduits(liste);
    afficherProduits();
}


// Modification d'un produit

/** Pré-remplit le formulaire avec les données du produit à modifier */
function preparerModification(id) {
    const liste   = chargerProduits();
    const produit = liste.find(p => p.id === id);
    if (!produit) return;

    // Passer en mode "modification"
    editId.value = produit.id;
    inputNom.value = produit.nom;
    inputCategorie.value  = produit.categorie;
    inputQuantite.value = produit.quantite;
    inputUnite.value  = produit.unite;
    titreFormulaire.textContent = 'Modifier le produit';
    btnSauvegarder.textContent  = 'Enregistrer';
    btnAnnuler.classList.remove('hidden');

    // Faire défiler la page vers le formulaire
    document.getElementById('section-formulaire').scrollIntoView({ behavior: 'smooth' });
}

/*Annule la modification en cours et réinitialise le formulaire*/
btnAnnuler.addEventListener('click', reinitialiserFormulaire);

function reinitialiserFormulaire() {
    editId.value = '';
    inputNom.value = '';
    inputCategorie.value = '';
    inputQuantite.value = 1;
    inputUnite.value = '';
    titreFormulaire.textContent = 'Ajouter un produit';
    btnSauvegarder.textContent  = 'Ajouter';
    btnAnnuler.classList.add('hidden');
    cacherErreur();
}


// Marquer comme acheté

/*Inverse l'état "acheté" du produit correspondant*/
function toggleAchete(id) {
    const liste = chargerProduits();
    const produit = liste.find(p => p.id === id);
    if (produit) {
        produit.achete = !produit.achete;
        sauvegarderProduits(liste);
        afficherProduits();
    }
}


// Filtres

inputRecherche.addEventListener('keyup', afficherProduits);
filtreCategorie.addEventListener('change', afficherProduits);
filtreStatut.addEventListener('change', afficherProduits);

/** Remet tous les filtres à zéro */
btnReset.addEventListener('click', () => {
    inputRecherche.value  = '';
    filtreCategorie.value = '';
    filtreStatut.value    = '';
    afficherProduits();
});


// Vider toute la liste

btnViderListe.addEventListener('click', () => {
    if (!confirm('Vider toute la liste ? Cette action est irréversible.')) return;
    sauvegarderProduits([]);
    afficherProduits();
});


// Initialisation
afficherProduits();