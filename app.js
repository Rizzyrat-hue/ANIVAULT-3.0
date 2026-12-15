
/*
=========================================
ANIME VAULT 3.0
PART 1 - CORE ENGINE
=========================================
*/

const STORAGE_KEY =
"anime-vault-v3";

let anime =
JSON.parse(
 localStorage.getItem(
  STORAGE_KEY
 ) || "[]"
);

let activeFilter = "all";

let draggedId = null;

let currentModalAnime = null;

/*
=========================================
SAVE
=========================================
*/

function save() {

 localStorage.setItem(
  STORAGE_KEY,
  JSON.stringify(anime)
 );

 updateStats();
 renderAchievements();
}

/*
=========================================
ID GENERATOR
=========================================
*/

function createId() {

 return crypto.randomUUID();
}

/*
=========================================
THEME
=========================================
*/

function initializeTheme() {

 const savedTheme =
 localStorage.getItem(
  "anime-theme"
 );

 if(savedTheme === "light"){

  document.body
   .classList
   .add("light");

 }

}

function toggleTheme() {

 document.body.classList.toggle(
  "light"
 );

 localStorage.setItem(
  "anime-theme",

  document.body.classList
   .contains("light")
   ? "light"
   : "dark"
 );
}

/*
=========================================
STATISTICS
=========================================
*/

function updateStats() {

 totalAnime.textContent =
 anime.length;

 avgRating.textContent =
 anime.length
 ? (
   anime.reduce(
    (s,a)=>
    s+(a.rating||0),
    0
   )
   /
   anime.length
  ).toFixed(1)
 : "0";

 favoriteCount.textContent =

 anime.filter(
  a=>a.favorite
 ).length;

 const totalEpisodes =

 anime.reduce(
  (s,a)=>

  s +
  (
    a.totalEpisodes
    || 0
  ),

  0
 );

 episodeCount.textContent =
 totalEpisodes;
}

/*
=========================================
ACHIEVEMENTS
=========================================
*/

function getAchievements() {

 const achievements = [];

 if(anime.length >= 1){

  achievements.push(
   "🎉 First Anime"
  );
 }

 if(anime.length >= 10){

  achievements.push(
   "🔥 10 Anime"
  );
 }

 if(anime.length >= 50){

  achievements.push(
   "⚔️ 50 Anime"
  );
 }

 if(
 anime.filter(
 a=>a.favorite
 ).length >= 10
 ){

  achievements.push(
   "❤️ Collector"
  );
 }

 if(
 anime.filter(
 a=>a.tier==="S"
 ).length >= 5
 ){

  achievements.push(
   "🏆 Tier Master"
  );
 }

 return achievements;
}

function renderAchievements() {

 const container =

 document.getElementById(
 "achievements"
 );

 if(!container) return;

 container.innerHTML="";

 getAchievements()

 .forEach(item=>{

  const div =
  document.createElement(
   "div"
  );

  div.className=
  "achievement";

  div.textContent=
  item;

  container.appendChild(
   div
  );
 });
}

/*
=========================================
RANDOM PICKER
=========================================
*/

function pickRandomAnime() {

 const planning =

 anime.filter(
 a=>
 a.status==="plan"
 );

 if(planning.length===0){

  alert(
   "No anime in Planning."
  );

  return;
 }

 const random =

 planning[
 Math.floor(
  Math.random()*
  planning.length
 )
 ];

 alert(
 `Try watching:\n\n${random.title}`
 );
}

/*
=========================================
FILTERING
=========================================
*/

function getFilteredAnime() {

 const query =

 search.value
 .toLowerCase();

 return anime.filter(item=>{

  const searchMatch =

  item.title
  .toLowerCase()
  .includes(query);

  if(!searchMatch)
   return false;

  if(
   activeFilter==="all"
  ){

   return true;
  }

  if(
   activeFilter===
   "favorites"
  ){

   return item.favorite;
  }

  return (
   item.status===
   activeFilter
  );

 });
}

/*
=========================================
CARD CREATOR
=========================================
*/

function createCard(item){

 const card =
 document.createElement(
  "div"
 );

 card.className=
 "card";

 card.draggable=true;

 card.dataset.id=
 item.id;

 const progress =

 item.totalEpisodes

 ? Math.min(
   100,

   (
    item.episodesWatched
    /
    item.totalEpisodes
   ) * 100
  )

 : 0;

 card.innerHTML =

 `
 <img
 class="cover"
 src="${
 item.image ||
 'https://placehold.co/300x450?text=Anime'
 }">

 <div class="card-content">

  <div class="anime-title">

   ${item.favorite ? '❤️ ' : ''}

   ${item.title}

  </div>

  <div>

   ⭐ ${item.rating || 0}
  </div>

  <div>

   ${
   item.genres
   ? item.genres
     .map(
      g=>
      `<span class="genre">${g}</span>`
     )
     .join('')
   : ''
   }

  </div>

  <div class="progress">

   <div

   class="progress-fill"

   style="
   width:${progress}%
   ">

   </div>

  </div>

 </div>
 `;

 card.addEventListener(
 "dragstart",
 ()=>{

  draggedId =
  item.id;

 });

 card.addEventListener(
 "click",
 ()=>{

  if(
   typeof openAnimeModal
   ===
   "function"
  ){

   openAnimeModal(
    item.id
   );
  }

 });

 return card;
}

/*
=========================================
RENDERING
=========================================
*/

function clearContainers(){

 [
  "favorites",
  "plan",
  "watched",
  "unfinished",

  "S",
  "A",
  "B",
  "C",
  "D"

 ].forEach(id=>{

  const el =

  document
  .getElementById(id);

  if(el){

   el.innerHTML="";
  }

 });

}

function render() {

 clearContainers();

 getFilteredAnime()

 .forEach(item=>{

  const statusCard =
  createCard(item);

  const tierCard =
  createCard(item);

  document

  .getElementById(
   item.status
  )

  ?.appendChild(
   statusCard
  );

  document

  .getElementById(
   item.tier
  )

  ?.appendChild(
   tierCard
  );

  if(item.favorite){

   document

   .getElementById(
    "favorites"
   )

   ?.appendChild(
    createCard(
     item
    )
   );
  }

 });

 updateStats();
}

/*
=========================================
INITIALIZATION
=========================================
*/

document
.getElementById(
 "themeBtn"
)
?.addEventListener(
 "click",
 toggleTheme
);

document
.getElementById(
 "randomAnimeBtn"
)
?.addEventListener(
 "click",
 pickRandomAnime
);

document
.querySelectorAll(
 ".filter-pill"
)
.forEach(button=>{

 button.addEventListener(
 "click",
 ()=>{

 document
 .querySelectorAll(
 ".filter-pill"
 )
 .forEach(b=>

 b.classList.remove(
 "active"
 )

 );

 button.classList.add(
 "active"
 );

 activeFilter =

 button.dataset.filter;

 render();

 });

});

search?.addEventListener(
 "input",
 render
);

initializeTheme();

updateStats();

renderAchievements();

render();

/*
=========================================
ANIME VAULT 3.0
PART 2 - ANILIST INTEGRATION
=========================================
*/

const ANILIST_URL =
"https://graphql.anilist.co";

/*
=========================================
SEARCH ANILIST
=========================================
*/

async function searchAniList(
 searchText
){

 const query = `

 query ($search: String) {

   Media(

    search: $search,

    type: ANIME

   ) {

     id

     title {

       romaji

       english

       native

     }

     description

     episodes

     status

     seasonYear

     genres

     averageScore

     bannerImage

     coverImage {

       large

       extraLarge

     }

     studios {

       nodes {

         name

       }

     }

   }

 }

 `;

 try {

  const response =
  await fetch(
   ANILIST_URL,
   {

    method:"POST",

    headers:{
     "Content-Type":
     "application/json",

     "Accept":
     "application/json"
    },

    body:JSON.stringify({

     query,

     variables:{
      search:searchText
     }

    })

   }
  );

  const data =
  await response.json();

  return data.data.Media;

 }

 catch(error){

  console.error(
   error
  );

  alert(
   "AniList search failed."
  );

  return null;
 }
}

/*
=========================================
HELPERS
=========================================
*/

function cleanDescription(
 html
){

 if(!html)
 return "";

 const temp =
 document.createElement(
 "div"
 );

 temp.innerHTML = html;

 return temp.textContent
 || temp.innerText
 || "";
}

function getPreferredTitle(
 media
){

 return (

 media.title.english ||

 media.title.romaji ||

 media.title.native ||

 "Unknown Anime"

 );
}

/*
=========================================
SEARCH RESULTS
=========================================
*/

function renderSearchResult(
 media
){

 const container =

 document.getElementById(
 "searchResults"
 );

 if(!container)
 return;

 container.innerHTML = "";

 const result =
 document.createElement(
 "div"
 );

 result.className =
 "search-result";

 const studio =

 media.studios.nodes[0]

 ? media.studios
    .nodes[0]
    .name

 : "Unknown";

 result.innerHTML = `

 <img

 src="${
 media.coverImage.large
 }">

 <div
 class="search-content">

  <h3>

   ${
   getPreferredTitle(
    media
   )
   }

  </h3>

  <p>

   ⭐ ${
   media.averageScore
   || "N/A"
   }

  </p>

  <p>

   📺 ${
   media.episodes
   || "Unknown"
   } Episodes

  </p>

  <p>

   🏢 ${studio}

  </p>

  <div>

   ${
   media.genres
   .map(
    genre=>

    `<span class="genre">
      ${genre}
     </span>`

   )
   .join("")
   }

  </div>

  <p>

   ${
   cleanDescription(
    media.description
   ).slice(
    0,
    300
   )
   }

  </p>

  <button
   id="addAniListAnime">

   ➕ Add To Vault

  </button>

 </div>

 `;

 container.appendChild(
 result
 );

 document

 .getElementById(
 "addAniListAnime"
 )

 .addEventListener(
 "click",
 ()=>{

  addAniListAnime(
   media
  );

 });

}

/*
=========================================
ADD TO VAULT
=========================================
*/

function addAniListAnime(
 media
){

 const animeData = {

  id:
  createId(),

  title:
  getPreferredTitle(
   media
  ),

  image:
  media.coverImage.large,

  bannerImage:
  media.bannerImage,

  description:
  cleanDescription(
   media.description
  ),

  genres:
  media.genres || [],

  episodesWatched:0,

  totalEpisodes:
  media.episodes || 0,

  rating:

  media.averageScore

  ? Math.round(
    media.averageScore
    / 10
   )

  : 8,

  rewatches:0,

  notes:"",

  favorite:false,

  tier:"A",

  status:"plan",

  anilistId:
  media.id,

  studio:

  media.studios
  .nodes[0]

  ? media.studios
    .nodes[0]
    .name

  : "Unknown",

  seasonYear:
  media.seasonYear
 };

 anime.push(
  animeData
 );

 save();

 render();

 alert(
 `${animeData.title}
 added to your vault`
 );
}

/*
=========================================
SEARCH BUTTON
=========================================
*/

async function handleAniListSearch(){

 const searchText =

 animeSearch.value
 .trim();

 if(
  !searchText
 ) return;

 searchResults.innerHTML =

 `<div
 class="loading">

 Searching AniList...

 </div>`;

 const media =

 await searchAniList(
  searchText
 );

 if(!media){

  searchResults.innerHTML =

  `<div>

   No results found

  </div>`;

  return;
 }

 renderSearchResult(
  media
 );
}

/*
=========================================
LIVE SEARCH
=========================================
*/

searchAniListBtn

 ?.addEventListener(
 "click",

 handleAniListSearch
 );

animeSearch

 ?.addEventListener(
 "keypress",

 e=>{

 if(
  e.key==="Enter"
 ){

  handleAniListSearch();

 }

 });

/*
=========================================
ANIME VAULT 3.0
PART 3
DETAIL MODAL
FAVORITES
EDIT SYSTEM
=========================================
*/

/*
=========================================
MODAL HELPERS
=========================================
*/

function openModal(){

 animeModal.classList.remove(
  "hidden"
 );

 document.body.style.overflow =
 "hidden";
}

function closeModal(){

 animeModal.classList.add(
  "hidden"
 );

 document.body.style.overflow =
 "auto";
}

/*
=========================================
FAVORITE TOGGLE
=========================================
*/

function toggleFavorite(id){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item) return;

 item.favorite =
 !item.favorite;

 save();
 render();

 openAnimeModal(id);
}

/*
=========================================
DELETE
=========================================
*/

function deleteAnime(id){

 const item =

 anime.find(
  a=>a.id===id
 );

 if(!item) return;

 const confirmDelete =

 confirm(

 `Delete "${item.title}"?`

 );

 if(!confirmDelete)
 return;

 anime = anime.filter(
 a=>a.id!==id
 );

 closeModal();

 save();
 render();
}

/*
=========================================
UPDATE NOTES
=========================================
*/

function saveNotes(id){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item) return;

 const notesField =

 document.getElementById(
 "modalNotes"
 );

 item.notes =
 notesField.value;

 save();

 alert(
 "Notes saved."
 );
}

/*
=========================================
UPDATE PERSONAL RATING
=========================================
*/

function updateRating(id){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item) return;

 const value =

 parseInt(

 document
 .getElementById(
 "modalRating"
 )
 .value

 );

 if(
 isNaN(value)
 ) return;

 item.rating =

 Math.max(
  1,
  Math.min(
   10,
   value
  )
 );

 save();

 render();
}

/*
=========================================
EPISODE PROGRESS
=========================================
*/

function updateProgress(id){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item) return;

 const value =

 parseInt(

 document
 .getElementById(
 "modalProgress"
 )
 .value

 );

 item.episodesWatched =

 Math.max(
  0,
  Math.min(
   item.totalEpisodes,
   value
  )
 );

 save();

 render();
}

/*
=========================================
STATUS CHANGE
=========================================
*/

function updateStatus(
 id,
 status
){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item) return;

 item.status =
 status;

 save();
 render();

 openAnimeModal(id);
}

/*
=========================================
TIER CHANGE
=========================================
*/

function updateTier(
 id,
 tier
){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item) return;

 item.tier =
 tier;

 save();
 render();

 openAnimeModal(id);
}

/*
=========================================
DETAIL MODAL
=========================================
*/

function openAnimeModal(id){

 const item =

 anime.find(
 a=>a.id===id
 );

 if(!item)
 return;

 currentModalAnime =
 id;

 const progress =

 item.totalEpisodes

 ? Math.round(

 (item.episodesWatched
  /
  item.totalEpisodes)

 * 100

 )

 : 0;

 modalBody.innerHTML =

 `

 <div>

 ${

 item.bannerImage

 ?

 `<img
 class="modal-banner"
 src="${item.bannerImage}">
 `

 :

 ""

 }

 <img

 class="modal-cover"

 src="${item.image}">

 <h2>

 ${item.title}

 </h2>

 <div>

 ⭐ Personal:
 ${item.rating}/10

 </div>

 <div>

 🎬 Studio:
 ${item.studio || "Unknown"}

 </div>

 <div>

 📺 Episodes:
 ${item.totalEpisodes}

 </div>

 <div>

 📈 Progress:
 ${progress}%

 </div>

 <div>

 ${

 item.genres

 .map(

 genre=>

 `<span class="genre">
 ${genre}
 </span>`

 )

 .join("")

 }

 </div>

 <p
 class="modal-description">

 ${

 item.description
 ||

 "No description."

 }

 </p>

 <hr>

 <h3>
 Personal Rating
 </h3>

 <input

 id="modalRating"

 type="number"

 min="1"

 max="10"

 value="${item.rating}"

 >

 <button

 onclick="updateRating(
 '${item.id}'
 )">

 Save Rating

 </button>

 <h3>

 Episode Progress

 </h3>

 <input

 id="modalProgress"

 type="number"

 min="0"

 max="${item.totalEpisodes}"

 value="${item.episodesWatched}"

 >

 <button

 onclick="updateProgress(
 '${item.id}'
 )">

 Save Progress

 </button>

 <h3>

 Status

 </h3>

 <div
 class="modal-actions">

 <button

 onclick="updateStatus(
 '${item.id}',
 'plan'
 )">

 📺 Plan

 </button>

 <button

 onclick="updateStatus(
 '${item.id}',
 'watched'
 )">

 ✅ Watched

 </button>

 <button

 onclick="updateStatus(
 '${item.id}',
 'unfinished'
 )">

 ⏸️ Unfinished

 </button>

 </div>

 <h3>

 Tier

 </h3>

 <div
 class="modal-actions">

 <button
 onclick="
 updateTier(
 '${item.id}',
 'S'
 )">

 S

 </button>

 <button
 onclick="
 updateTier(
 '${item.id}',
 'A'
 )">

 A

 </button>

 <button
 onclick="
 updateTier(
 '${item.id}',
 'B'
 )">

 B

 </button>

 <button
 onclick="
 updateTier(
 '${item.id}',
 'C'
 )">

 C

 </button>

 <button
 onclick="
 updateTier(
 '${item.id}',
 'D'
 )">

 D

 </button>

 </div>

 <h3>

 Notes

 </h3>

 <textarea

 id="modalNotes"

 rows="5">

 ${item.notes || ""}

 </textarea>

 <button

 onclick="saveNotes(
 '${item.id}'
 )">

 Save Notes

 </button>

 <hr>

 <div
 class="modal-actions">

 <button

 onclick="toggleFavorite(
 '${item.id}'
 )">

 ${
 item.favorite

 ? "💔 Remove Favorite"

 : "❤️ Favorite"
 }

 </button>

 <button

 onclick="deleteAnime(
 '${item.id}'
 )">

 🗑 Delete

 </button>

 </div>

 </div>

 `;

 openModal();
}

/*
=========================================
MODAL EVENTS
=========================================
*/

closeModal?.addEventListener(
 "click",
 closeModal
);

animeModal?.addEventListener(
 "click",
 e=>{

 if(
  e.target===animeModal
 ){

  closeModal();
 }

});

document.addEventListener(
 "keydown",
 e=>{

 if(
  e.key==="Escape"
 ){

  closeModal();
 }

});

/*
=========================================
ANIME VAULT 3.0
PART 4
DRAG DROP
IMPORT
EXPORT
MOBILE UI
=========================================
*/

/*
=========================================
EXPORT
=========================================
*/

function exportVault() {

 const fileData =

 JSON.stringify(
  anime,
  null,
  2
 );

 const blob =

 new Blob(
  [fileData],
  {
   type:
   "application/json"
  }
 );

 const url =

 URL.createObjectURL(
  blob
 );

 const link =

 document.createElement(
 "a"
 );

 link.href = url;

 link.download =

 "anime-vault-backup.json";

 link.click();

 URL.revokeObjectURL(
  url
 );
}

/*
=========================================
IMPORT
=========================================
*/

function importVault(
 file
){

 const reader =
 new FileReader();

 reader.onload =
 event => {

  try {

   const imported =

   JSON.parse(
    event.target.result
   );

   if(
    Array.isArray(
     imported
    )
   ){

    anime =
    imported;

    save();

    render();

    alert(
    "Backup imported."
    );

   }

  }

  catch(error){

   alert(
   "Invalid backup file."
   );

  }

 };

 reader.readAsText(
 file
 );
}

/*
=========================================
DRAG DROP
=========================================
*/

function setupDragAndDrop(){

 /*
 ----------------
 STATUS BOARDS
 ----------------
 */

 const boards = [

  "plan",
  "watched",
  "unfinished"

 ];

 boards.forEach(id=>{

  const zone =

  document
  .getElementById(id);

  if(!zone)
  return;

  zone.addEventListener(
  "dragover",
  e=>{

   e.preventDefault();

   zone.classList.add(
    "drop-hover"
   );

  });

  zone.addEventListener(
  "dragleave",
  ()=>{

   zone.classList.remove(
    "drop-hover"
   );

  });

  zone.addEventListener(
  "drop",
  e=>{

   e.preventDefault();

   zone.classList.remove(
    "drop-hover"
   );

   const item =

   anime.find(
   a=>
   a.id===draggedId
   );

   if(!item)
   return;

   item.status = id;

   save();

   render();

  });

 });

 /*
 ----------------
 TIER BOARDS
 ----------------
 */

 const tiers = [

 "S",
 "A",
 "B",
 "C",
 "D"

 ];

 tiers.forEach(id=>{

  const zone =

  document
  .getElementById(id);

  if(!zone)
  return;

  zone.addEventListener(
  "dragover",
  e=>{

   e.preventDefault();

   zone.classList.add(
    "drop-hover"
   );

  });

  zone.addEventListener(
  "dragleave",
  ()=>{

   zone.classList.remove(
    "drop-hover"
   );

  });

  zone.addEventListener(
  "drop",
  e=>{

   e.preventDefault();

   zone.classList.remove(
    "drop-hover"
   );

   const item =

   anime.find(
   a=>
   a.id===draggedId
   );

   if(!item)
   return;

   item.tier = id;

   save();

   render();

  });

 });

}

/*
=========================================
MOBILE NAVIGATION
=========================================
*/

function initializeMobileNav(){

 const buttons =

 document.querySelectorAll(
 ".mobile-nav button"
 );

 buttons.forEach(button=>{

  button.addEventListener(
  "click",
  ()=>{

   const tab =

   button.dataset.tab;

   switch(tab){

    case "home":

    window.scrollTo({

     top:0,

     behavior:
     "smooth"

    });

    break;

    case "favorites":

    document

    .getElementById(
    "favorites"
    )

    ?.scrollIntoView({

     behavior:
     "smooth"

    });

    break;

    case "tiers":

    document

    .querySelector(
    ".tier-container"
    )

    ?.scrollIntoView({

     behavior:
     "smooth"

    });

    break;

    case "stats":

    document

    .querySelector(
    ".stats"
    )

    ?.scrollIntoView({

      behavior:
      "smooth"

    });

    break;

    case "settings":

    document

    .querySelector(
    ".quick-actions"
    )

    ?.scrollIntoView({

      behavior:
      "smooth"

    });

    break;
   }

  });

 });

}

/*
=========================================
FLOATING BUTTON
=========================================
*/

function initializeFab(){

 fabButton
 ?.addEventListener(
 "click",
 ()=>{

  document

  .querySelector(
  ".panel"
  )

  ?.scrollIntoView({

   behavior:
   "smooth"

  });

 });

}

/*
=========================================
IMPORT BUTTON
=========================================
*/

importFile
?.addEventListener(
"change",

e=>{

 const file =

 e.target.files[0];

 if(!file)
 return;

 importVault(
 file
 );

});

/*
=========================================
EXPORT BUTTON
=========================================
*/

exportBtn
?.addEventListener(
"click",
exportVault
);

/*
=========================================
DRAGGING STYLE
=========================================
*/

document.addEventListener(
 "dragstart",

 e=>{

 const card =

 e.target.closest(
 ".card"
 );

 if(!card)
 return;

 card.classList.add(
 "dragging"
 );

 });

document.addEventListener(
 "dragend",

 e=>{

 const card =

 e.target.closest(
 ".card"
 );

 if(!card)
 return;

 card.classList.remove(
 "dragging"
 );

 });

/*
=========================================
STARTUP
=========================================
*/

setupDragAndDrop();

initializeMobileNav();

initializeFab();

/*
=========================================
ANIME VAULT 3.0
PART 5
ANALYTICS
INSIGHTS
DASHBOARD
=========================================
*/

/*
=========================================
WATCH TIME
=========================================
*/

function calculateHoursWatched() {

 let minutes = 0;

 anime.forEach(item => {

  const watched =

  item.episodesWatched ||
  item.totalEpisodes ||
  0;

  minutes += watched * 24;

 });

 return Math.round(
  minutes / 60
 );
}

/*
=========================================
COMPLETION RATE
=========================================
*/

function getCompletionRate() {

 if(!anime.length)
 return 0;

 const watched =

 anime.filter(
 a =>
 a.status === "watched"
 ).length;

 return Math.round(

 (watched /
  anime.length)

 * 100

 );
}

/*
=========================================
MOST WATCHED GENRE
=========================================
*/

function getTopGenre() {

 const counts = {};

 anime.forEach(item => {

  if(!item.genres)
  return;

  item.genres.forEach(
  genre => {

   counts[genre] =

   (counts[genre] || 0)

   + 1;

  });

 });

 let winner = "None";
 let max = 0;

 Object.entries(counts)

 .forEach(
 ([genre,count]) => {

 if(count > max){

  winner = genre;

  max = count;

 }

 });

 return winner;
}

/*
=========================================
RATING BY GENRE
=========================================
*/

function getGenreAverages(){

 const data = {};

 anime.forEach(item=>{

  if(
   !item.genres
  ) return;

  item.genres.forEach(
  genre=>{

   if(
    !data[genre]
   ){

    data[genre] = {

     total:0,
     count:0

    };
   }

   data[genre].total +=
   item.rating || 0;

   data[genre].count++;

  });

 });

 return Object.entries(data)

 .map(

 ([genre,obj]) => ({

 genre,

 average:

 (
 obj.total /
 obj.count

 ).toFixed(1)

 })

 )

 .sort(
 (a,b)=>

 b.average -
 a.average

 );

}

/*
=========================================
FAVORITE GENRE
=========================================
*/

function getFavoriteGenre(){

 const counts = {};

 anime

 .filter(
 a=>a.favorite
 )

 .forEach(item=>{

  item.genres?.forEach(
  genre=>{

   counts[genre] =

   (counts[genre] || 0)

   + 1;

  });

 });

 let winner =

 "None";

 let highest = 0;

 Object.entries(counts)

 .forEach(
 ([genre,count])=>{

 if(
  count >
  highest
 ){

  highest =
  count;

  winner =
  genre;
 }

 });

 return winner;
}

/*
=========================================
BEST ANIME
=========================================
*/

function getBestAnime(){

 if(!anime.length)
 return null;

 return anime

 .slice()

 .sort(
 (a,b)=>

 (b.rating || 0)

 -

 (a.rating || 0)

 )[0];

}

/*
=========================================
ANALYTICS PANEL
=========================================
*/

function renderAnalytics(){

 let panel =

 document.getElementById(
 "analyticsPanel"
 );

 if(!panel){

  panel =
  document.createElement(
   "section"
  );

  panel.id =
  "analyticsPanel";

  panel.className =
  "panel";

  document.body.appendChild(
   panel
  );
 }

 const best =

 getBestAnime();

 panel.innerHTML =

 `

 <h2>

 📊 Vault Insights

 </h2>

 <div
 class="analytics-grid">

  <div
   class="achievement">

   <h3>

    ⏱ Hours Watched

   </h3>

   <div>

   ${
   calculateHoursWatched()
   }

   hrs

   </div>

  </div>

  <div
   class="achievement">

   <h3>

   ✅ Completion

   </h3>

   <div>

   ${
   getCompletionRate()
   }

   %

   </div>

  </div>

  <div
   class="achievement">

   <h3>

   🎬 Top Genre

   </h3>

   <div>

   ${
   getTopGenre()
   }

   </div>

  </div>

  <div
   class="achievement">

   <h3>

   ❤️ Favorite Genre

   </h3>

   <div>

   ${
   getFavoriteGenre()
   }

   </div>

  </div>

  <div
   class="achievement">

   <h3>

   🏆 Best Anime

   </h3>

   <div>

   ${
   best
   ?

   best.title

   :

   "None"

   }

   </div>

  </div>

 </div>

 <h3>

 Genre Ratings

 </h3>

 <div>

 ${
 getGenreAverages()

 .map(

 genre=>

 `<div>

 ${genre.genre}

 ⭐ ${genre.average}

 </div>`

 )

 .join("")

 }

 </div>

 `;
}

/*
=========================================
COLLECTION INSIGHTS
=========================================
*/

function logVaultInsights(){

 console.log(

 "Anime:",
 anime.length

 );

 console.log(

 "Hours Watched:",
 calculateHoursWatched()

 );

 console.log(

 "Completion:",
 getCompletionRate()

 );

 console.log(

 "Top Genre:",
 getTopGenre()

 );

 console.log(

 "Favorite Genre:",
 getFavoriteGenre()

 );

}

/*
=========================================
SEASONAL FOUNDATION
=========================================
*/

function getCurrentSeason(){

 const month =

 new Date()
 .getMonth();

 if(
 month <= 2
 ) return "Winter";

 if(
 month <= 5
 ) return "Spring";

 if(
 month <= 8
 ) return "Summer";

 return "Fall";
}

/*
=========================================
SEASON HEADER
=========================================
*/

function renderSeasonBadge(){

 const badgeId =
 "seasonBadge";

 let badge =

 document.getElementById(
 badgeId
 );

 if(!badge){

  badge =
  document.createElement(
   "div"
  );

  badge.id =
  badgeId;

  badge.className =
  "panel";

  const hero =

  document.querySelector(
   ".hero"
  );

  hero?.after(
   badge
  );
 }

 badge.innerHTML =

 `
 🌸

 Current Anime Season:

 <strong>

 ${getCurrentSeason()}

 </strong>

 `;
}

/*
=========================================
HOOK INTO EXISTING SYSTEM
=========================================
*/

const originalRender = render;

render = function(){

 originalRender();

 renderAnalytics();

 renderSeasonBadge();

 logVaultInsights();
};

/*
=========================================
FIRST RUN
=========================================
*/

renderAnalytics();

renderSeasonBadge();
