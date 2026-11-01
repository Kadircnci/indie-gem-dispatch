export function matchesGame(game,filters={}){
 const query=(filters.search||'').trim().toLowerCase();
 return (!query||game.title.toLowerCase().includes(query))&&['genre','platform','style'].every(key=>!filters[key]||(game[key]||[]).includes(filters[key]))&&(!filters.access||game.access===filters.access)&&(!filters.status||game.status===filters.status);
}
