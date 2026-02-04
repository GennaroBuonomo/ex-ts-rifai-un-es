// Definisco cosa ci aspettiamo dall'API
type Recipe = {
  readonly id: number;
  name: string;
  userId: number; // Questo ID ci serve per trovare lo chef
};

type Chef = {
  readonly id: number;
  firstName: string;
  lastName: string;
  birthDate: string;
};

// Il "Validatore" (Type Guard): per garantire i dati se sono corretti
function isChef(dati: unknown): dati is Chef {
  // Verifico che sia un oggetto e non sia nullo
  if (typeof dati !== 'object' || dati === null) return false;
  // Creo un riferimento "sicuro" per TypeScript
  const chef = dati as Record<string, unknown>;
 // Controlliamo che esistano i campi fondamentali
  return (
    "id" in chef && typeof chef.id === 'number' &&
    "firstName" in chef && typeof chef.firstName === 'string' &&
    "birthDate" in chef && typeof chef.birthDate === 'string'
  );
}

// 3. Funzione principale
async function getChefBirthday(idRicetta: number): Promise<string | null> {
  try {
    // FASE 1: Recupero la ricetta
    const response = await fetch(`https://dummyjson.com/recipes/${idRicetta}`);
    if (!response.ok){
      throw new Error("Ricetta non trovata");
    }
    // Sappiamo che è una ricetta, quindi usiamo il cast "as Ricetta"
    const recipeData = (await response.json()) as Recipe;
    // FASE 2: Uso il 'userId' della ricetta per cercare lo chef nell'endpoint degli utenti
    const chefResponse = await fetch(`https://dummyjson.com/users/${recipeData.userId}`);
    if (!chefResponse.ok) {
      throw new Error("Chef non trovato");
    }

    const chefDati: unknown = await chefResponse.json();
    // FASE 3: Validazione di sicurezza con il Type Guard
    if (!isChef(chefDati)) {
      throw new Error('Formato dati dello chef non valido');
    }
    // FASE 4: Restituisco solo quello che mi serve
    return chefDati.birthDate;

  } catch (error) {
    // Gestione degli errori (rete, ID sbagliati, dati corrotti)
    if (error instanceof Error) {
      console.error('Errore:', error.message);
    }
    return null;
  }
}
// 4. Esecuzione del test
getChefBirthday(1).then(data => console.log("Compleanno:", data));