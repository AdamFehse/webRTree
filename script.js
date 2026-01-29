import { WebR } from 'https://webr.r-wasm.org/latest/webr.mjs';
import { processBatchFCSFiles } from './fileProcessor.js';

// Global variable to store webR instance
let webR;

async function initializeWebR() {
    const output = document.getElementById('output');
    output.innerHTML = 'Initializing webR<br>';

    try {
        // Initialize webR if not already initialized
        if (!webR) {
            webR = new WebR();
            await webR.init();
        }

        // Enable webR package installation
        // with webr::shim_install()
        output.innerHTML += 'Enable webR package installation <br>';
        await webR.evalR(`
            webr::shim_install()
        `);

        // Install required packages
        output.innerHTML += '<strong>Installing required packages:</strong><br>';

        // Install cytometree
        try {
            output.innerHTML += 'Installing cytometree... ';
            await webR.evalR(`
                webr::install("cytometree")
            `);
            output.innerHTML += 'Installed<br>';
        } catch (error) {
            output.innerHTML += `Failed: ${error.message.substring(0, 150)}<br><br>`;
        }

        // Install IFC
        try {
            output.innerHTML += 'Installing IFC...';
            await webR.evalR(`
                webr::install("IFC")
            `);
            output.innerHTML += 'Installed<br>';
        } catch (error) {
            output.innerHTML += `Failed (uppercase): ${error.message.substring(0, 100)}<br>`;
        }
        /*   
        // Check what functions are available in IFC
        try {
            output.innerHTML += '<strong>Checking available IFC functions:</strong><br>';
            const ifcFunctions = await webR.evalR(`
                if ("IFC" %in% rownames(installed.packages())) {
                    library(IFC)
                    ifc_funcs <- ls("package:IFC")
                    paste(ifc_funcs, collapse=", ")
                } else {
                    "IFC package not installed"
                }
            `);
            const ifcFuncsStr = await ifcFunctions.toString();
            output.innerHTML += ifcFuncsStr + '<br><br>';
        } catch (error) {
            output.innerHTML += `Could not list functions: ${error.message.substring(0, 100)}<br><br>`;
        }

        // Install MCLUST
        try {
            output.innerHTML += 'Installing mclust...';
            await webR.evalR(`
                webr::install("mclust")
            `);
            output.innerHTML += 'Installed<br>';
        } catch (error) {
            output.innerHTML += `Failed (uppercase): ${error.message.substring(0, 100)}<br>`;
        }
        */
    } catch (error) {
        output.innerHTML += `Error initializing webR: ${error.message}<br>`;
        console.error(error);
        throw error;
    }
}

// Handle file selection to enable/disable the process button
document.getElementById('fileInput').addEventListener('change', function(event) {
    const files = event.target.files;
    const processButton = document.getElementById('processFile');
    processButton.disabled = files.length === 0;
});

// Handle file upload and processing
document.getElementById('processFile').addEventListener('click', async () => {
    const fileInput = document.getElementById('fileInput');
    const files = fileInput.files;
    const output = document.getElementById('output');

    if (files.length === 0) {
        output.innerHTML = 'Please select file(s) first.<br>';
        return;
    }

    // Clear previous output
    output.innerHTML = '';
    
    const fcsFiles = Array.from(files).filter(file => file.name);

    await processBatchFCSFiles(webR, fcsFiles);

});

// Initialize webR on page load
window.addEventListener('load', async () => {
    const output = document.getElementById('output');
    output.innerHTML = 'Initializing webR environment...<br>';

    try {
        await initializeWebR();
        output.innerHTML += 'webR initialized successfully!<br>';
    } catch (error) {
        output.innerHTML = `Failed to initialize webR: ${error.message}<br>`;
    }
});
