// Connexion à la base Supabase « english-passport » (propre à cette appli ; l'ancienne appli garde english-quest) qui synchronise la progression entre le PC et l'iPhone.
// La clé « publishable » est publique par conception : les règles RLS de la table protègent les données.
window.EQ_CONFIG = {
  supabaseUrl: "https://qpfdhoxwxmrbapexouxj.supabase.co",
  supabaseKey: "sb_publishable_Ekv-xN2u2zoOBGH93zq4Ng_W9ZVnIZs",
};
