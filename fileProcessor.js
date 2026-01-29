// File processing module for webR cytometree application

// Function to process multiple FCS files in batch
export async function processBatchFCSFiles(webR, files) {
    const output = document.getElementById('output');

    try {
        // Initialize batch processing variables in R
        await webR.evalR(`
            library(IFC)
            batch_data_list <- list()
        `);

        // Process each file one by one
        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            output.innerHTML += `Processing file ${i + 1}/${files.length}: ${file.name}<br>`;

            // Read the file as ArrayBuffer
            const arrayBuffer = await file.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            // Write the file to webR's virtual filesystem
            await webR.FS.writeFile(file.name, uint8Array);

            // Process the FCS file and add to the batch list
            await webR.evalR(`
                result <- readFCS("${file.name}", display_progress = TRUE)
                batch_data_list[["${file.name.replace(/\./g, '_')}"]] <- result
            `);

            output.innerHTML += `File(s) ${file.name} processed<br>`;
        }

        // Store batch data for later access
        await webR.evalR(`
            BATCH_IFC_DATA <<- batch_data_list
        `);

        output.innerHTML += `Batch processing completed! ${files.length} file(s) parsed.<br>`;

    } catch (error) {
        output.innerHTML += `Error in batch processing: ${error.message}<br>`;
        console.error(error);
    }
}
