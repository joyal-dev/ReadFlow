const params = new URLSearchParams(location.search)

let index = Number(params.get("index"))
let reader = document.getElementById("reader")
let saveBookmarkBtn = document.getElementById("saveBookmarkBtn")
let clearBookmarkBtn = document.getElementById("clearBookmarkBtn")
let bookmarkStatus = document.getElementById("bookmarkStatus")

let readingList = []
let currentArticle = null
let saveTimer = null

if (Number.isNaN(index)) {
reader.innerText = "Unable to open article. Invalid article index."
setStatus("", true)
} else {
loadArticle(index)
}

saveBookmarkBtn.onclick = () => saveProgress(true)
clearBookmarkBtn.onclick = clearProgress

window.addEventListener("scroll", () => {
if (!currentArticle) {
return
}

if (saveTimer) {
clearTimeout(saveTimer)
}

saveTimer = setTimeout(() => saveProgress(false), 400)
})

window.addEventListener("beforeunload", () => {
saveProgress(false)
})

function loadArticle(articleIndex) {
chrome.storage.local.get(["readingList"], (data) => {
readingList = data.readingList || []
currentArticle = readingList[articleIndex]

if (!currentArticle) {
reader.innerText = "Article not found. It may have been deleted."
setStatus("", true)
return
}

reader.innerText = currentArticle.content || "No saved content available for this article."
document.title = currentArticle.title || "Reader"

let restoreProgress = getRestoreProgress(currentArticle)
requestAnimationFrame(() => {
scrollToProgress(restoreProgress)
updateStatusFromProgress(restoreProgress)
})
})
}

function saveProgress(isManual) {
if (!currentArticle || !readingList[index]) {
return
}

let progress = getScrollProgress()
let updatedArticle = {
...readingList[index],
bookmarkProgress: progress,
lastReadAt: Date.now()
}

readingList[index] = updatedArticle
currentArticle = updatedArticle

chrome.storage.local.set({ readingList }, () => {
if (isManual) {
setStatus(`Bookmark saved at ${Math.round(progress * 100)}%.`)
} else {
updateStatusFromProgress(progress)
}
})
}

function clearProgress() {
if (!currentArticle || !readingList[index]) {
return
}

let updatedArticle = {
...readingList[index],
bookmarkProgress: 0,
lastReadAt: Date.now()
}

readingList[index] = updatedArticle
currentArticle = updatedArticle

chrome.storage.local.set({ readingList }, () => {
setStatus("Bookmark cleared.")
})
}

function getRestoreProgress(article) {
if (typeof article.bookmarkProgress === "number") {
return clamp(article.bookmarkProgress)
}
if (typeof article.sourceScrollPercent === "number") {
return clamp(article.sourceScrollPercent)
}
return 0
}

function getScrollProgress() {
let maxScroll = document.documentElement.scrollHeight - window.innerHeight
if (maxScroll <= 0) {
return 0
}
return clamp(window.scrollY / maxScroll)
}

function scrollToProgress(progress) {
let maxScroll = document.documentElement.scrollHeight - window.innerHeight
if (maxScroll <= 0) {
return
}
window.scrollTo({ top: maxScroll * clamp(progress), behavior: "auto" })
}

function updateStatusFromProgress(progress) {
let percent = Math.round(clamp(progress) * 100)
if (percent <= 0) {
setStatus("Start reading to create a bookmark.")
return
}
setStatus(`Resume point: ${percent}%.`)
}

function setStatus(text, hideButtons) {
bookmarkStatus.innerText = text
if (hideButtons) {
saveBookmarkBtn.style.display = "none"
clearBookmarkBtn.style.display = "none"
}
}

function clamp(value) {
return Math.min(1, Math.max(0, value))
}
