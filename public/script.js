        const uploadForm = document.getElementById('upload-form');
        const pdfFile = document.getElementById('pdf-file');
        const convertButton = document.getElementById('convert-button');
        const resetButton = document.getElementById('reset-button');
        const feedbackMessage = document.getElementById('feedback-message');
        const errorMessage = document.getElementById('error-message');
        const audioPlayerContainer = document.getElementById('audio-player-container');
        const audioPlayer = document.getElementById('audio-player');
        const loadingSpinner = document.querySelector('.loading-spinner');

        // New elements for custom file input
        const fileInputWrapper = document.getElementById('file-input-wrapper');
        const fileInputLabel = document.getElementById('file-input-label');
        const selectedFileNameSpan = document.getElementById('selected-file-name');

        // Event listener for file selection
        pdfFile.addEventListener('change', () => {
            if (pdfFile.files.length > 0) {
                selectedFileNameSpan.textContent = pdfFile.files[0].name;
                selectedFileNameSpan.classList.remove('hidden');
                fileInputLabel.textContent = 'Change PDF file'; // Update label text
            } else {
                selectedFileNameSpan.textContent = '';
                selectedFileNameSpan.classList.add('hidden');
                fileInputLabel.innerHTML = 'Drag & Drop your PDF here or <span>Browse</span>'; // Reset label
            }
        });

        // Drag and Drop functionality
        fileInputWrapper.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileInputWrapper.classList.add('drag-over');
        });

        fileInputWrapper.addEventListener('dragleave', () => {
            fileInputWrapper.classList.remove('drag-over');
        });

        fileInputWrapper.addEventListener('drop', (e) => {
            e.preventDefault();
            fileInputWrapper.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                pdfFile.files = files; // Assign dropped files to input
                pdfFile.dispatchEvent(new Event('change')); // Trigger change event
            }
        });


        uploadForm.addEventListener('submit', async (event) => {
            event.preventDefault(); // Prevent default form submission

            const file = pdfFile.files[0];

            // 1. File Type Validation
            if (!file) {
                displayError('Please select a PDF file.');
                return;
            }
            if (file.type !== 'application/pdf') {
                displayError('Invalid file type. Please upload a PDF file.');
                return;
            }

            // 2. Loading State
            convertButton.disabled = true;
            loadingSpinner.style.display = 'inline-block';
            displayFeedback('Uploading and converting...');
            clearError(); // Clear previous errors
            audioPlayerContainer.style.display = 'none'; // Hide audio player while processing

            const formData = new FormData();
            formData.append('file', file);

            try {
                const response = await fetch('/convert', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(errorText || 'Conversion failed on server.');
                }

                const audioBlob = await response.blob();
                const audioUrl = URL.createObjectURL(audioBlob);

                audioPlayer.src = audioUrl;
                audioPlayerContainer.style.display = 'block'; // Show audio player
                displayFeedback('Conversion complete! You can now listen to the audio.');
                resetButton.style.display = 'block'; // Show reset button
            } catch (error) {
                // 3. Error Handling
                console.error('Error:', error);
                displayError(`Error: ${error.message}`);
                audioPlayerContainer.style.display = 'none'; // Hide audio player on error
            } finally {
                convertButton.disabled = false;
                loadingSpinner.style.display = 'none';
            }
        });

        // 5. Reset Functionality
        resetButton.addEventListener('click', () => {
            pdfFile.value = ''; // Clear selected file
            audioPlayer.src = ''; // Clear audio source
            audioPlayerContainer.style.display = 'none'; // Hide audio player
            feedbackMessage.textContent = ''; // Clear feedback
            feedbackMessage.style.display = 'none'; // Hide feedback element
            errorMessage.textContent = ''; // Clear error
            errorMessage.style.display = 'none'; // Hide error element
            resetButton.style.display = 'none'; // Hide reset button
            convertButton.disabled = false; // Ensure convert button is enabled
            selectedFileNameSpan.textContent = ''; // Clear file name display
            selectedFileNameSpan.classList.add('hidden');
            fileInputLabel.innerHTML = 'Drag & Drop your PDF here or <span>Browse</span>'; // Reset label
        });

        function displayFeedback(message) {
            feedbackMessage.textContent = message;
            feedbackMessage.style.display = 'block'; // Show feedback element
            errorMessage.textContent = ''; // Clear error if feedback is shown
            errorMessage.style.display = 'none'; // Hide error element
        }

        function displayError(message) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block'; // Show error element
            feedbackMessage.textContent = ''; // Clear feedback if there's an error
            feedbackMessage.style.display = 'none'; // Hide feedback element
        }

        function clearError() {
            errorMessage.textContent = '';
            errorMessage.style.display = 'none'; // Hide error element
        }