# Vent des lacs

Prévisions de vent pour huit points des lacs de Lacanau et de Carcans-Hourtin, pensées pour le téléphone.

- `index.html` : toute l'appli. Les spots sont dans la liste `SPOTS`.
- `scripts/alertes.mjs` : lit la vigilance Météo-France de la Gironde (flux MeteoAlarm).
- `.github/workflows/site.yml` : toutes les 30 min environ, met à jour les alertes et publie le site.

## Mise en route (une fois)

1. Settings > Pages > Build and deployment > Source : « GitHub Actions ».
2. Actions > « Alertes et mise en ligne » > Run workflow.

## Bon à savoir

- Le vent, la météo et les vacances sont lus en direct à l'ouverture de la page.
- GitHub met en pause les tâches planifiées après 60 jours sans modification du dépôt. L'appli affiche alors
  « Alertes météo non vérifiées ». Pour relancer : onglet Actions > Enable workflow.

Données : Météo-France via Open-Meteo (CC BY 4.0) et MeteoAlarm, Éducation nationale, OpenStreetMap / Overture Maps (ODbL).
