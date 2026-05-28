
// ELEMENTS


const generateBtn    = document.getElementById('generateBtn');
const imageInput     = document.getElementById('imageInput');
const promptInput    = document.getElementById('promptText');
const imagePreview   = document.getElementById('imagePreview');
const imageHistory   = document.getElementById('imageHistory');
const promptHistory  = document.getElementById('promptHistory');


const API_BASE = "http://127.0.0.1:8000";



function setLoading(isLoading) {
    isLoading
        ? generateBtn.classList.add('is-loading')
        : generateBtn.classList.remove('is-loading');
}

function clearHistory() {
    imageHistory.innerHTML = "";
    promptHistory.innerHTML = "";
}

async function resetSession() {
    await fetch(`${API_BASE}/reset`, { method: "POST" });
}


generateBtn.addEventListener('click', async () => {
    const file        = imageInput.files[0];
    const promptValue = promptInput.value;
    
    
    if (!file && !imagePreview.src) {
        alert("Please select an image first!");
        return;
    }
        
    setLoading(true);

    const formData = new FormData();
    formData.append("user_prompt", promptValue)

    if (imageInput.files[0]){
        formData.append("image", file);
    }
    else {
        const blob = await fetch(imagePreview.src).then(res => res.blob());
        formData.append("image", blob , "history_item.png")
    }
    

    try {
        const response = await fetch(`${API_BASE}/generate`, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        imageHistory.insertAdjacentHTML('beforeend', `
            <li class="history-item" data-prompt="${promptValue}">
                <img src="data:image/png;base64,${data.output_base64}">
                <span class="item-prompt">${promptValue}</span>
        </li>

        `);

    } catch (error) {
        console.error("Generation failed:", error);
    } finally {
        setLoading(false);
    }
});


// Image history //

imageHistory.addEventListener('click', (event) => {
    
    const container = event.target.closest('.history-item')
    if (!container) {return;}
    
    const savedPrompt = container.getAttribute('data-prompt')
    const savedImage = container.querySelector('img').src

    imagePreview.src = savedImage;
    promptInput.value = savedPrompt;
    imagePreview.style.display = "block";
    imageInput.value = ""
})

// NEW IMAGE UPLOAD / RESET


imageInput.addEventListener('change', async () => {
    const file = imageInput.files[0];
    if (!file) return;

    imagePreview.src = URL.createObjectURL(file);
    imagePreview.style.display = "block";

    await resetSession();
    clearHistory();
});

// PRESETS

const presets = document.querySelector('.presets');

presets.addEventListener('click', (event) => {
    const btn = event.target.closest('.preset-btn');
    if (!btn) return;

    promptInput.value = btn.getAttribute('data-prompt');
});

