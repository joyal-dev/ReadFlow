const container = document.getElementById("articles")
const searchInput = document.getElementById("search")

document.getElementById("saveBtn").onclick = async () => {

let [tab] = await chrome.tabs.query({active:true,currentWindow:true})

chrome.tabs.sendMessage(tab.id,{action:"captureArticle"})

}

function loadArticles(){

chrome.storage.local.get(["readingList"], (data)=>{

let list = data.readingList || []
let query = searchInput.value.trim().toLowerCase()
let filtered = list.filter((article) => {
if (!query) {
return true
}
let title = (article.title || "").toLowerCase()
let url = (article.url || "").toLowerCase()
return title.includes(query) || url.includes(query)
})

container.innerHTML=""

if (!filtered.length) {
let empty = document.createElement("div")
empty.className = "article"
empty.innerHTML = `
<h4>No matching articles</h4>
<p>Try another search or save a new page.</p>
`
container.appendChild(empty)
return
}

filtered.forEach((article)=>{
let index = list.indexOf(article)

let div = document.createElement("div")

div.className="article"
let progress = typeof article.bookmarkProgress === "number"
? article.bookmarkProgress
: (typeof article.sourceScrollPercent === "number" ? article.sourceScrollPercent : 0)
let percent = Math.round(Math.max(0, Math.min(1, progress)) * 100)
let progressLine = percent > 0 ? `<p>${percent}% bookmarked</p>` : ""
let readLabel = percent > 0 ? "Continue" : "Read"

div.innerHTML = `
<h4>${article.title}</h4>
<p>${article.readingTime} min read</p>
${progressLine}

<button data-index="${index}" class="readBtn">${readLabel}</button>
<button data-index="${index}" class="deleteBtn">Delete</button>
`

container.appendChild(div)

})

attachEvents()

})

}

function attachEvents(){

document.querySelectorAll(".readBtn").forEach(btn=>{

btn.onclick = () => {

let index = btn.dataset.index

chrome.tabs.create({url:`reader.html?index=${encodeURIComponent(index)}`})

}

})

document.querySelectorAll(".deleteBtn").forEach(btn=>{

btn.onclick = ()=>{

let index = btn.dataset.index

chrome.storage.local.get(["readingList"],(data)=>{

let list = data.readingList

list.splice(index,1)

chrome.storage.local.set({readingList:list},loadArticles)

})

}

})

}

loadArticles()
searchInput.addEventListener("input", loadArticles)
