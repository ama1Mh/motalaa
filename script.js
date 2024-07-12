document.getElementById('convert-btn').addEventListener('click', () => {
    const fileInput = document.getElementById('pdf-upload');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please upload a PDF file.');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    fetch('/convert', {
        method: 'POST',
        body: formData,
    })
    .then(response => response.blob())
    .then(blob => {
        const audioUrl = URL.createObjectURL(blob);
        const audioContainer = document.getElementById('audio-container');
        audioContainer.innerHTML = `<audio controls src="${audioUrl}"></audio>`;
    })
    .catch(error => {
        console.error('Error converting PDF to audio:', error);
    });
});
