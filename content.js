// Capture article when extension sends message
chrome.runtime.onMessage.addListener((msg) => {

if(msg.action === "captureArticle"){

let text = document.body.innerText

let words = text.split(/\s+/).length

let readingTime = Math.ceil(words / 200)

let article = {

title: document.title,
url: location.href,
readingTime: readingTime,
tags: [],
notes: "",
savedAt: Date.now(),
content: text,
sourceScrollY: window.scrollY,
sourceScrollPercent: getScrollPercent(),
bookmarkProgress: null,
lastReadAt: null

}

saveArticle(article)

}

})

function saveArticle(article){

chrome.storage.local.get(["readingList"], (data)=>{

let list = data.readingList || []

let existingIndex = list.findIndex((item) => item.url === article.url)
let message = "Article saved!"

if (existingIndex >= 0) {
let existing = list[existingIndex]
let updated = {
...article,
bookmarkProgress: existing.bookmarkProgress ?? article.sourceScrollPercent ?? null,
lastReadAt: existing.lastReadAt ?? null
}
list.splice(existingIndex, 1)
list.unshift(updated)
message = "Article updated!"
} else {
list.unshift(article)
}

chrome.storage.local.set({readingList:list})

alert(message)

})

}

function getScrollPercent() {
let maxScroll = document.documentElement.scrollHeight - window.innerHeight
if (maxScroll <= 0) {
return 0
}
return Math.min(1, Math.max(0, window.scrollY / maxScroll))
}


// Highlight + Notes Feature
document.addEventListener("mouseup",()=>{

let selection = window.getSelection().toString()

if(selection.length > 5){

let note = prompt("Add note for this highlight")

chrome.storage.local.get(["highlights"],(data)=>{

let highlights = data.highlights || []

highlights.push({

text:selection,
note:note,
url:location.href

})

chrome.storage.local.set({highlights})

})

}

})
