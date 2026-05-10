document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('analyze-form');
    const fileInput = document.getElementById('image-upload');
    const fileNameDisplay = document.getElementById('file-name-display');
    const uploadArea = document.getElementById('upload-label');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.querySelector('.btn-text');
    const loader = document.querySelector('.loader');
    const resultsSection = document.getElementById('results-section');

    // Result fields
    const resEnv = document.getElementById('res-environment');
    const resContext = document.getElementById('res-context');
    const resSentiment = document.getElementById('res-sentiment');
    const resAction = document.getElementById('res-action');

    // Handle file selection display
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            fileNameDisplay.textContent = e.target.files[0].name;
            uploadArea.style.borderColor = 'var(--success-color)';
        } else {
            fileNameDisplay.textContent = 'Click or drag image here (Camera/File)';
            uploadArea.style.borderColor = 'var(--panel-border)';
        }
    });

    // Drag and drop support
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.remove('dragover');
        }, false);
    });

    uploadArea.addEventListener('drop', (e) => {
        let dt = e.dataTransfer;
        let files = dt.files;
        
        if (files.length > 0) {
            fileInput.files = files;
            fileNameDisplay.textContent = files[0].name;
            uploadArea.style.borderColor = 'var(--success-color)';
        }
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        
        // Show loading state
        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
        resultsSection.classList.add('hidden');

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Populate results
                resEnv.textContent = data.data.inferred_environment;
                resContext.textContent = data.data.received_text;
                resSentiment.textContent = data.data.sentiment;
                resAction.textContent = data.data.suggested_action;
                
                // Show results
                resultsSection.classList.remove('hidden');
            } else {
                alert(`Error: ${data.error || 'Something went wrong'}`);
            }
        } catch (error) {
            console.error('Error during analysis:', error);
            alert('Failed to connect to the server. Is it running?');
        } finally {
            // Restore button state
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            loader.classList.add('hidden');
        }
    });
});
