// 1. Replace with your own Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDjxfyVZEmQYCvaKPZ0X56aY0Lxnze153s",
  authDomain: "treechristmas.firebaseapp.com",
  databaseURL: "https://treechristmas-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "treechristmas",
  storageBucket: "treechristmas.firebasestorage.app",
  messagingSenderId: "555122676342",
  appId: "1:555122676342:web:b96c7d86d7d1152ddd8557"
};

// Initialize Firebase Realtime Database
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const giftsRef = db.ref("gifts");

// 2. Grab DOM elements
const tree = document.getElementById("tree");
const countEl = document.getElementById("count");
const hintEl = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");

const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

let selectedCoords = null;

// 3. Toggle "placing mode" when clicking "leave me a gift!" or "cancel :["
function setPlacingMode(isPlacing) {
    if (isPlacing) {
        tree.classList.add("placing");
        hintEl.hidden = false;
        hangButton.hidden = true;
        cancelButton.hidden = false;
    } else {
        tree.classList.remove("placing");
        hintEl.hidden = true;
        hangButton.hidden = false;
        cancelButton.hidden = true;
        selectedCoords = null;
    }
}

hangButton.addEventListener("click", () => setPlacingMode(true));
cancelButton.addEventListener("click", () => setPlacingMode(false));

// 4. Tap anywhere on #tree while in placing mode to pick coordinates
tree.addEventListener("click", (e) => {
    if (!tree.classList.contains("placing")) return;

    const rect = tree.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

    selectedCoords = {
        x: Math.round(xPercent * 100) / 100,
        y: Math.round(yPercent * 100) / 100
    };

    writeBox.showModal();
});

// 5. Cancel inside the write dialog
formCancel.addEventListener("click", () => {
    writeBox.close();
    form.reset();
    setPlacingMode(false);
});

// 6. Save gift to Firebase when the form is submitted
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!selectedCoords) return;

    const chosenGift = form.querySelector('input[name="gift"]:checked').value;
    const senderName = nameInput.value.trim();
    const messageText = messageInput.value.trim();

    if (!senderName || !messageText) return;

    try {
        await giftsRef.push({
            gift: chosenGift,
            name: senderName,
            message: messageText,
            x: selectedCoords.x,
            y: selectedCoords.y,
            createdAt: firebase.database.ServerValue.TIMESTAMP
        });

        writeBox.close();
        form.reset();
        setPlacingMode(false);
    } catch (error) {
        console.error("Error saving gift:", error);
        alert("Could not save gift. Check your Firebase Realtime Database rules!");
    }
});

// 7. Listen for all gifts in real time and render them on #tree
giftsRef.on("value", (snapshot) => {
    tree.innerHTML = "";
    const data = snapshot.val();

    if (!data) {
        countEl.textContent = "0 messages!";
        return;
    }

    const entries = Object.values(data);
    countEl.textContent = `${entries.length} ${entries.length === 1 ? "message!" : "messages!"}`;

    entries.forEach((item) => {
        const img = document.createElement("img");
        img.src = item.gift;
        img.alt = `Gift from ${item.name}`;
        img.className = "gift";
        img.style.left = `${item.x}%`;
        img.style.top = `${item.y}%`;

        // Open the read dialog when clicking a hung gift
        img.addEventListener("click", () => {
            readGift.src = item.gift;
            readMessage.textContent = item.message;
            readName.textContent = `— ${item.name}`;
            readBox.showModal();
        });

        tree.appendChild(img);
    });
});

// 8. Close the read dialog
closeButton.addEventListener("click", () => {
    readBox.close();
});
