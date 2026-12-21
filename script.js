const firebaseConfig = {
  apiKey: "AIzaSyB2wM_SB1m6jG6HG0a0sK9KlVmp5b9WLBY",
  authDomain: "tree-wishes.firebaseapp.com",
  databaseURL: "https://tree-wishes-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tree-wishes",
  storageBucket: "tree-wishes.firebasestorage.app",
  messagingSenderId: "951746225993",
  appId: "1:951746225993:web:5405fa0f25914a23225c98"
};


const wishProgress = document.getElementById("wishProgress");
const wishAmount = document.getElementById("wishAmount");
const wishRemaining = document.getElementById("wishRemaining");
 
firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");

const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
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
 
 
let tapX = 0;
let tapY = 0;
const gifts = new Map();
let placing = false;
 
 
const lights = [
    [14,0], [17,0], [15,1], [16,1], [15,2], [16,2], [14,3], [17,3],
    [11,6], [14,6], [17,6], [21,7], [14,8], [19,8], [10,9],
    [18,10], [16,12], [19,14], [14,15], [17,17], [21,17], [10,18],
    [11,20], [15,20], [19,20], [25,20], [7,22], [28,22], [17,23]
];
for (const [x, y] of lights) {
    const light = document.createElement("span");
    light.className = y < 4 ? "light star" : "light";
    light.style.left = x / 32 * 100 + "%";
    light.style.top = y / 32 * 100 + "%";
    tree.appendChild(light);
}

function blinkLights() {
    tree.classList.remove("blinking");
    void tree.offsetWidth;
    tree.classList.add("blinking");
}

function updateMeter() {
    const wishes = gifts.size;
    const goal = wishProgress.max;

    wishProgress.value = wishes;
    wishAmount.textContent = `${wishes} / ${goal}`;

    if (wishes >= goal) {
        wishRemaining.textContent = "WE DID IT!! :D";
    } else if (goal - wishes === 1) {
        wishRemaining.textContent = "1 more wish to go!";
    } else {
        wishRemaining.textContent =
            `${goal - wishes} more wishes to go!`;
    }
}

function updateBrightness() {
    const giftCount = gifts.size;

    count.textContent = "gifts: " + giftCount;

    const glow = giftCount / (giftCount + 12);

    tree.style.setProperty("--brightness", 1 + glow);
    tree.style.setProperty("--halo", (9 + 24 * glow) + "px");

    updateMeter();
}

updateMeter();

function showGift(key, gift) {
    if (!gift || typeof gift.message !== "string" || !gift.message.trim()) return;
    const choice = Array.from(form.elements.gift).find(input => input.value === gift.picture);
    const image = (choice || form.elements.gift[0]).nextElementSibling.cloneNode();
    image.classList.add("gift");
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            image.click();
        }
    });
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
 
    image.addEventListener("click", function () {
        readGift.src = image.src;
        readGift.className = choice ? choice.nextElementSibling.className : "";
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
    });
 
    tree.appendChild(image);
 
    gifts.set(key, image);
    updateBrightness();
}
 
 
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.key, snapshot.val());
});

notebook.on("child_removed", function (snapshot) {
    gifts.get(snapshot.key)?.remove();
    gifts.delete(snapshot.key);
    updateBrightness();
});
 
 
hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
 
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
 
cancelButton.addEventListener("click", stopPlacing);
 
 
tree.addEventListener("click", function (event) {
    if (!placing) return;
 
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
 
    stopPlacing();
    errorText.textContent = "";
    writeBox.showModal();
});
 
 
const errorText = document.getElementById("error");
form.addEventListener("input", () => { errorText.textContent = ""; });
const submit = form.querySelector("button[type=submit]");

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    if (!name || !message) {
        errorText.textContent = "Please enter your name and a message.";
        return;
    }
    errorText.textContent = "";
    submit.disabled = true;
    submit.textContent = "saving...";
    try {
        await notebook.push({ name, message, picture: form.elements.gift.value, x: tapX, y: tapY });
        messageInput.value = "";
        writeBox.close();
        blinkLights();
    } catch {
        errorText.textContent = "Couldn't save your gift. Try again.";
    } finally {
        submit.disabled = false;
        submit.textContent = "hang gift on tree :D";
    }
});
formCancel.addEventListener("click", function () {
    writeBox.close();
});
 
closeButton.addEventListener("click", function () {
    readBox.close();
});


console.log("Welcome to my Tree Wish Project, done using the 2026 Hack Club Christmas Advent Tutorial! You can find the tutorial here: https://hackclub.com/advent/2026/day-7/ and the source code for this project here:")
