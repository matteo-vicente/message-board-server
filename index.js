var express = require('express'); //import de la bibliothèque Express
var app = express(); //instanciation d'une application Express

// Variable d'état globale
var compteur = 0;

// Structure de données pour stocker les messages
var allMsgs = [
  { msg: "Hello World",          pseudo: "Alice", date: "2024-01-10T10:00:00" },
  { msg: "foobar",               pseudo: "Bob",   date: "2024-01-11T14:30:00" },
  { msg: "CentraleSupelec Forever", pseudo: "Charlie", date: "2024-01-12T09:00:00" }
];

// Pour s'assurer que l'on peut faire des appels AJAX au serveur
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Ici faut faire faire quelque chose à notre app...
// On va mettre les "routes"  == les requêtes HTTP acceptéés par notre application.

app.get("/", function(req, res) {
  res.send("Hello")
})

app.get('/test/*', function(req, res) {
  // req.url contient par ex "/test/blihblah"
  // On extrait ce qui vient après "/test/"
  let contenu = req.url.substr("/test/".length);

  res.json({ msg: contenu });
});

// Récupérer la valeur du compteur
app.get('/cpt/query', function(req, res) {
  res.json({ valeur: compteur });
});

// Incrémenter le compteur
app.get('/cpt/inc', function(req, res) {
  // Si un paramètre ?v=XXX est passé
  if (req.query.v !== undefined) {
    let v = req.query.v;

    // Vérifier que c'est bien un entier
    if (v.match(/^-?[0-9]+$/)) {
      compteur += parseInt(v);
      res.json({ code: 0 });
    } else {
      res.json({ code: -1 });
    }

  } else {
    // Pas de paramètre → on incrémente de 1
    compteur += 1;
    res.json({ code: 0 });
  }
});

// --- Récupérer un message par son numéro ---
app.get('/msg/get/*', function(req, res) {
  let index = parseInt(req.url.substr("/msg/get/".length));

  if (isNaN(index) || index < 0 || index >= allMsgs.length) {
    res.json({ code: 0 });
  } else {
    res.json({ code: 1, msg: allMsgs[index] });
  }
});

// --- Récupérer TOUS les messages ---
app.get('/msg/getAll', function(req, res) {
  res.json(allMsgs);
});

// --- Nombre de messages ---
app.get('/msg/nber', function(req, res) {
  res.json({ nber: allMsgs.length });
});

// --- Poster un message ---
app.get('/msg/post/*', function(req, res) {
  let contenu = req.url.substr("/msg/post/".length);
  contenu = unescape(contenu); // Décode les %20, etc.

  // On extrait pseudo et message si format "pseudo:message"
  // Sinon pseudo = "Anonyme"
  let nouveauMsg = {
    msg:    contenu,
    pseudo: "Anonyme",
    date:   new Date().toISOString()
  };

  allMsgs.push(nouveauMsg);
  res.json({ code: 0, index: allMsgs.length - 1 });
});

// --- Supprimer un message ---
app.get('/msg/del/*', function(req, res) {
  let index = parseInt(req.url.substr("/msg/del/".length));

  if (isNaN(index) || index < 0 || index >= allMsgs.length) {
    res.json({ code: -1 });
  } else {
    allMsgs.splice(index, 1);
    res.json({ code: 0 });
  }
});


app.listen(8080); //commence à accepter les requêtes
console.log("App listening on port 8080...");

